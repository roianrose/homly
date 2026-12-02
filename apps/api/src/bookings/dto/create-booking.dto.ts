import { IsDateString, IsInt, IsString, Matches, Max, MaxLength, Min } from 'class-validator';

export class CreateBookingDto {
  @IsString()
  @MaxLength(30)
  listingId!: string;

  @IsDateString()
  @Matches(/^\\d{4}-\\d{2}-\\d{2}$/, { message: 'checkIn must use YYYY-MM-DD format' })
  checkIn!: string;

  @IsDateString()
  @Matches(/^\\d{4}-\\d{2}-\\d{2}$/, { message: 'checkOut must use YYYY-MM-DD format' })
  checkOut!: string;

  @IsInt()
  @Min(1)
  @Max(30)
  guests!: number;
}
