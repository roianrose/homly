import { Module } from '@nestjs/common';
import { HealthController } from './health.controller';
import { ListingsModule } from './listings/listings.module';
import { PrismaModule } from './prisma/prisma.module';

@Module({ imports: [PrismaModule, ListingsModule], controllers: [HealthController] })
export class AppModule {}
