import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { BookingStatus, ListingStatus, PaymentStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';

const DAY_MS = 24 * 60 * 60 * 1000;
const ACTIVE_BOOKING_STATUSES: BookingStatus[] = [BookingStatus.ACCEPTED, BookingStatus.CHECKED_IN];

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  private parseDateOnly(value: string, field: string): Date {
    const match = /^(\\d{4})-(\\d{2})-(\\d{2})$/.exec(value);
    if (!match) throw new BadRequestException(`${field} must use YYYY-MM-DD format`);
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const date = new Date(Date.UTC(year, month - 1, day));
    if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
      throw new BadRequestException(`${field} must be a valid calendar date`);
    }
    return date;
  }

  async request(guestId: string, input: CreateBookingDto) {
    const checkIn = this.parseDateOnly(input.checkIn, 'checkIn');
    const checkOut = this.parseDateOnly(input.checkOut, 'checkOut');
    const nights = (checkOut.getTime() - checkIn.getTime()) / DAY_MS;
    if (nights < 1) {
      throw new BadRequestException('Check-out must be at least one day after check-in');
    }
    const todayUtc = new Date().toISOString().slice(0, 10);
    if (input.checkIn < todayUtc) {
      throw new BadRequestException('Check-in must be today or a future date');
    }

    return this.prisma.$transaction(async (tx) => {
      const listing = await tx.listing.findFirst({
        where: { id: input.listingId, status: ListingStatus.VERIFIED },
        select: { id: true, hostId: true, nightlyPrice: true, currency: true, maxGuests: true },
      });
      if (!listing) throw new NotFoundException('This accommodation is not available');
      if (listing.hostId === guestId) throw new BadRequestException('You cannot book your own accommodation');
      if (input.guests > listing.maxGuests) throw new BadRequestException('Guest count exceeds this accommodation capacity');

      await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${listing.id}))`;
      const overlap = await tx.booking.findFirst({
        where: {
          listingId: listing.id,
          status: { in: ACTIVE_BOOKING_STATUSES },
          checkIn: { lt: checkOut },
          checkOut: { gt: checkIn },
        },
        select: { id: true },
      });
      if (overlap) throw new ConflictException('The accommodation is already booked for these dates');

      const baseAmount = listing.nightlyPrice.mul(nights);
      const guestFee = baseAmount.mul(new Prisma.Decimal('0.10'));
      return tx.booking.create({
        data: {
          guestId,
          listingId: listing.id,
          checkIn,
          checkOut,
          guests: input.guests,
          baseAmount,
          guestFee,
          totalAmount: baseAmount.add(guestFee),
          currency: listing.currency,
          status: BookingStatus.REQUESTED,
          paymentStatus: PaymentStatus.PENDING,
          responseDueAt: new Date(Date.now() + 48 * 60 * 60 * 1000),
        },
        select: {
          id: true, listingId: true, checkIn: true, checkOut: true, guests: true,
          baseAmount: true, guestFee: true, totalAmount: true, currency: true,
          status: true, paymentStatus: true, responseDueAt: true, createdAt: true,
        },
      });
    });
  }

  findForGuest(guestId: string) {
    return this.prisma.booking.findMany({
      where: { guestId },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true, checkIn: true, checkOut: true, guests: true, totalAmount: true,
        currency: true, status: true, paymentStatus: true, createdAt: true,
        listing: { select: { id: true, title: true, city: true, countryCode: true } },
      },
    });
  }

  async respond(hostId: string, bookingId: string, accept: boolean) {
    try {
      const result = await this.prisma.$transaction(async (tx) => {
        const booking = await tx.booking.findUnique({
          where: { id: bookingId },
          include: { listing: { select: { hostId: true } } },
        });
        if (!booking) throw new NotFoundException('Booking request not found');
        if (booking.listing.hostId !== hostId) throw new ForbiddenException('You cannot manage this booking');

        // Serialize decisions for this property to prevent overlapping requests being accepted together.
        await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${booking.listingId}))`;

        const current = await tx.booking.findUnique({ where: { id: bookingId } });
        if (!current || current.status !== BookingStatus.REQUESTED) {
          throw new ConflictException('This request has already been handled');
        }
        const now = new Date();
        if (current.responseDueAt <= now) {
          await tx.booking.update({ where: { id: current.id }, data: { status: BookingStatus.EXPIRED } });
          return null;
        }

        if (accept) {
          const overlap = await tx.booking.findFirst({
            where: {
              id: { not: current.id },
              listingId: current.listingId,
              status: { in: ACTIVE_BOOKING_STATUSES },
              checkIn: { lt: current.checkOut },
              checkOut: { gt: current.checkIn },
            },
            select: { id: true },
          });
          if (overlap) throw new ConflictException('These dates have since been booked');
        }

        const changed = await tx.booking.updateMany({
          where: { id: current.id, status: BookingStatus.REQUESTED, responseDueAt: { gt: now } },
          data: accept
            ? { status: BookingStatus.ACCEPTED, acceptedAt: now }
            : { status: BookingStatus.REJECTED },
        });
        if (changed.count !== 1) throw new ConflictException('This request can no longer be updated');

        return tx.booking.findUniqueOrThrow({
          where: { id: current.id },
          select: {
            id: true, status: true, paymentStatus: true, responseDueAt: true,
            checkIn: true, checkOut: true, totalAmount: true, currency: true,
          },
        });
      });
      if (!result) throw new ConflictException('The 48-hour response window has expired');
      return result;
    } catch (error) {
      if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2034') {
        throw new ConflictException('Another booking decision was made at the same time. Please retry.');
      }
      throw error;
    }
  }
}
