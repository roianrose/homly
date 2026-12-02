import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { BookingsModule } from './bookings/bookings.module';
import { HealthController } from './health.controller';
import { ListingsModule } from './listings/listings.module';
import { PrismaModule } from './prisma/prisma.module';
import { WishlistModule } from './wishlist/wishlist.module';

@Module({ imports: [PrismaModule, AuthModule, ListingsModule, BookingsModule, WishlistModule], controllers: [HealthController] })
export class AppModule {}
