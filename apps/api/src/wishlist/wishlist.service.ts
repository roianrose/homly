import { Injectable, NotFoundException } from '@nestjs/common';
import { ListingStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class WishlistService {
  constructor(private readonly prisma: PrismaService) {}

  findMine(userId: string) {
    return this.prisma.wishlistItem.findMany({
      where: { userId, listing: { status: ListingStatus.VERIFIED } },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        createdAt: true,
        listing: {
          select: {
            id: true,
            title: true,
            city: true,
            countryCode: true,
            nightlyPrice: true,
            currency: true,
            maxGuests: true,
            photos: {
              orderBy: { position: 'asc' },
              take: 1,
              select: { processedUrl: true, originalUrl: true },
            },
          },
        },
      },
    });
  }

  async save(userId: string, listingId: string) {
    const listing = await this.prisma.listing.findFirst({
      where: { id: listingId, status: ListingStatus.VERIFIED },
      select: { id: true },
    });
    if (!listing) throw new NotFoundException('Accommodation not found');

    return this.prisma.wishlistItem.upsert({
      where: { userId_listingId: { userId, listingId } },
      create: { userId, listingId },
      update: {},
      select: { id: true, listingId: true, createdAt: true },
    });
  }

  async remove(userId: string, listingId: string) {
    await this.prisma.wishlistItem.deleteMany({ where: { userId, listingId } });
    return { success: true };
  }
}
