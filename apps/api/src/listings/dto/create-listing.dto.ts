import { ArrayMaxSize, IsArray, IsInt, IsNumber, IsOptional, IsString, MaxLength, Min, MinLength } from 'class-validator';

export class CreateListingDto {
  @IsString() @MinLength(5) @MaxLength(120)
  title!: string;

  @IsString() @MinLength(30) @MaxLength(5000)
  description!: string;

  @IsString() @MinLength(2) @MaxLength(100)
  city!: string;

  @IsOptional() @IsString() @MaxLength(2)
  countryCode?: string;

  @IsNumber() @Min(1)
  nightlyPrice!: number;

  @IsOptional() @IsString() @MaxLength(3)
  currency?: string;

  @IsInt() @Min(1) @Min(1)
  maxGuests!: number;

  @IsOptional() @IsInt() @Min(0)
  bedrooms?: number;

  @IsOptional() @IsNumber() @Min(0)
  bathrooms?: number;

  @IsOptional() @IsArray() @ArrayMaxSize(50)
  @IsString({ each: true })
  amenities?: string[];
}
