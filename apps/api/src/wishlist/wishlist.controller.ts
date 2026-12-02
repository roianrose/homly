import { Controller, Delete, Get, Param, Post, UseGuards } from '@nestjs/common';
import { AuthenticatedUser, CurrentUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { WishlistService } from './wishlist.service';

@Controller('wishlist')
@UseGuards(JwtAuthGuard)
export class WishlistController {
  constructor(private readonly wishlist: WishlistService) {}

  @Get()
  findMine(@CurrentUser() user: AuthenticatedUser) {
    return this.wishlist.findMine(user.id);
  }

  @Post(':listingId')
  save(@CurrentUser() user: AuthenticatedUser, @Param('listingId') listingId: string) {
    return this.wishlist.save(user.id, listingId);
  }

  @Delete(':listingId')
  remove(@CurrentUser() user: AuthenticatedUser, @Param('listingId') listingId: string) {
    return this.wishlist.remove(user.id, listingId);
  }
}
