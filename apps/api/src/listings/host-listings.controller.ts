import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { AuthenticatedUser, CurrentUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateListingDto } from './dto/create-listing.dto';
import { ListingsService } from './listings.service';

@Controller('host/listings')
@UseGuards(JwtAuthGuard)
export class HostListingsController {
  constructor(private readonly listings: ListingsService) {}

  @Post()
  create(@CurrentUser() user: AuthenticatedUser, @Body() body: CreateListingDto) {
    return this.listings.createForHost(user.id, body);
  }

  @Get()
  mine(@CurrentUser() user: AuthenticatedUser) {
    return this.listings.findForHost(user.id);
  }
}
