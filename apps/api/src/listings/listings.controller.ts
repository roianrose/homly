import { Controller, Get, NotFoundException, Param, Query } from '@nestjs/common';
import { ListingsService } from './listings.service';

@Controller('listings')
export class ListingsController {
  constructor(private readonly listings: ListingsService) {}

  @Get()
  search(
    @Query('city') city?: string,
    @Query('guests') guests?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.listings.search({ city, guests, page, limit });
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const listing = await this.listings.findOne(id);
    if (!listing) throw new NotFoundException('Listing not found');
    return listing;
  }
}
