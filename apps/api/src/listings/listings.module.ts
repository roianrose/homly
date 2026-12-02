import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { HostListingsController } from './host-listings.controller';
import { ListingsController } from './listings.controller';
import { ListingsService } from './listings.service';

@Module({ imports: [AuthModule], controllers: [ListingsController, HostListingsController], providers: [ListingsService] })
export class ListingsModule {}
