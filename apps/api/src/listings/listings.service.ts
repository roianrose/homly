import { BadRequestException, Injectable } from '@nestjs/common';
import { ListingStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ListingsService {
  constructor(private readonly prisma: PrismaService) {}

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
