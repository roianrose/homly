import { BadRequestException, Injectable } from '@nestjs/common';
import { ListingStatus, Prisma, UserRole } from '@prisma/client';
import { CreateListingDto } from './dto/create-listing.dto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ListingsService {
  constructor(private readonly prisma: PrismaService) {}

  async createForHost(hostId: string, input: CreateListingDto) {
    return this.prisma.$transaction(async (tx) => {
      const listing = await tx.listing.create({
        data: {
          hostId,
          title: input.title.trim(),
          description: input.description.trim(),
          city: input.city.trim(),
          countryCode: (input.countryCode ?? 'MX').toUpperCase(),
          nightlyPrice: new Prisma.Decimal(input.nightlyPrice),
          currency: (input.currency ?? 'MXN').toUpperCase(),
          maxGuests: input.maxGuests,
          bedrooms: input.bedrooms ?? 1,
          bathrooms: new Prisma.Decimal(input.bathrooms ?? 1),
          amenities: input.amenities ?? [],
          status: ListingStatus.DRAFT,
        },
        select: { id: true, title: true, city: true, nightlyPrice: true, currency: true, status: true, createdAt: true },
      });
      await tx.user.update({ where: { id: hostId }, data: { role: UserRole.BOTH } });
      return listing;
    });
  }

  findForHost(hostId: string) {
    return this.prisma.listing.findMany({
      where: { hostId },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true, title: true, city: true, countryCode: true,
        nightlyPrice: true, currency: true, maxGuests: true,
        bedrooms: true, bathrooms: true, status: true, createdAt: true,
      },
    });
  }

  async search(input: { city?: string; guests?: string; page?: string; limit?: string }) {
    const page = Math.max(1, Number.parseInt(input.page ?? '1', 10) || 1);
    const limit = Math.min(30, Math.max(1, Number.parseInt(input.limit ?? '12', 10) || 12));
    const guests = input.guests ? Number.parseInt(input.guests, 10) : undefined;
    if (guests !== undefined && (!Number.isInteger(guests) || guests < 1 || guests > 30)) {
      throw new BadRequestException('guests must be an integer between 1 and 30');
    }

    const where: Prisma.ListingWhereInput = {
      status: ListingStatus.VERIFIED,
      ...(input.city?.trim() ? { city: { contains: input.city.trim(), mode: 'insensitive' } } : {}),
      ...(guests ? { maxGuests: { gte: guests } } : {}),
    };
    const [items, total] = await this.prisma.$transaction([
      this.prisma.listing.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true, title: true, city: true, countryCode: true,
          nightlyPrice: true, currency: true, maxGuests: true,
          bedrooms: true, bathrooms: true, amenities: true,
          photos: { orderBy: { position: 'asc' }, take: 1, select: { processedUrl: true, originalUrl: true } },
        },
      }),
      this.prisma.listing.count({ where }),
    ]);
    return { data: items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
  }

  findOne(id: string) {
    return this.prisma.listing.findFirst({
      where: { id, status: ListingStatus.VERIFIED },
      select: {
        id: true, title: true, description: true, city: true, countryCode: true,
        latitude: true, longitude: true, nightlyPrice: true, currency: true,
        maxGuests: true, bedrooms: true, bathrooms: true, amenities: true,
        photos: { orderBy: { position: 'asc' }, select: { processedUrl: true, originalUrl: true, position: true } },
      },
    });
  }
}
