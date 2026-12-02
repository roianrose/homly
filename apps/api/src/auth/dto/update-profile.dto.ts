import { IsIn, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class UpdateProfileDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  fullName?: string;

  @IsOptional()
  @IsIn(['es-MX', 'en-US', 'es-ES', 'fr-FR', 'pt-BR', 'de-DE'])
  preferredLocale?: string;

  @IsOptional()
  @IsIn(['MXN', 'USD', 'EUR', 'GBP', 'CAD', 'BRL'])
  preferredCurrency?: string;
}
