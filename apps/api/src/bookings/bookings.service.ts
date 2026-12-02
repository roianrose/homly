import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { BookingStatus, ListingStatus, PaymentStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';

const DAY_MS = 24 * 60 * 60 * 1000;
const ACTIVE_BOOKING_STATUSES: BookingStatus[] = [BookingStatus.ACCEPTED, BookingStatus.CHECKED_IN];

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  async request(guestId: string, input: CreateBookingDto) {
    const checkIn = new Date(input.checkIn);
    const checkOut = new Date(input.checkOut);
    const nights = Math.round((checkOut.getTime() - checkIn.getTime()) / DAY_MS);
    if (!Number.isFinite(checkIn.getTime()) || !Number.isFinite(checkOut.getTime()) || nights < 1) {
      throw new BadRequestException('Check-out must be at least one day after check-in');
    }
    if (checkIn.getTime() < Date.now() - 60_000) {
      throw new BadRequestException('Check-in must be in the future');
    }

    const listing = await this.prisma.listing.findFirst({
      where: { id: input.listingId, status: ListingStatus.VERIFIED },
      select: { id: true, hostId: true, nightlyPrice: true, currency: true, maxGuests: true },
    });
    if (!listing) throw new NotFoundException('This accommodation is not available');
    if (listing.hostId === guestId) throw new BadRequestException('You cannot book your own accommodation');
    if (input.guests > listing.maxGuests) throw new BadRequestException('Guest count exceeds this accommodation capacity');

    const overlap = await this.prisma.booking.findFirst({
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
    return this.prisma.booking.create({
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
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
      include: { listing: { select: { hostId: true } } },
    });
    if (!booking) throw new NotFoundException('Booking request not found');
    if (booking.listing.hostId !== hostId) throw new ForbiddenException('You cannot manage this booking');
    if (booking.status !== BookingStatus.REQUESTED) throw new ConflictException('This request has already been handled');
    if (booking.responseDueAt <= new Date()) {
      await this.prisma.booking.update({ where: { id: booking.id }, data: { status: BookingStatus.EXPIRED } });
      throw new ConflictException('The 48-hour response window has expired');
    }

    if (accept) {
      const overlap = await this.prisma.booking.findFirst({
        where: {
          id: { not: booking.id },
          listingId: booking.listingId,
          status: { in: ACTIVE_BOOKING_STATUSES },
          checkIn: { lt: booking.checkOut },
          checkOut: { gt: booking.checkIn },
        },
        select: { id: true },
      });
      if (overlap) throw new ConflictException('These dates have since been booked');
    }

    return this.prisma.booking.update({
      where: { id: booking.id },
      data: accept
        ? { status: BookingStatus.ACCEPTED, acceptedAt: new Date() }
        : { status: BookingStatus.REJECTED },
      select: {
        id: true, status: true, paymentStatus: true, responseDueAt: true,
        checkIn: true, checkOut: true, totalAmount: true, currency: true,
      },
    });
  }
}
