import { IsDateString, IsInt, IsString, MaxLength, Min } from 'class-validator';

export class CreateBookingDto {
  @IsString()
  @MaxLength(30)
  listingId!: string;

  @IsDateString()
  checkIn!: string;

  @IsDateString()
  checkOut!: string;

  @IsInt()
  @Min(1)
  guests!: number;
}
