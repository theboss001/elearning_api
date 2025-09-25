import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsBoolean, IsEnum } from 'class-validator';
import { Transform } from 'class-transformer';

export enum ContinentEnum {
  EUROPE = 'Europe',
  ASIA = 'Asia',
  AFRICA = 'Africa',
  NORTH_AMERICA = 'North America',
  SOUTH_AMERICA = 'South America',
  OCEANIA = 'Oceania',
  ANTARCTICA = 'Antarctica',
}

export class CountryFiltersDto {
  @ApiPropertyOptional({
    description: 'Filter by continent',
    enum: ContinentEnum,
    example: ContinentEnum.EUROPE,
  })
  @IsOptional()
  @IsEnum(ContinentEnum)
  continent?: ContinentEnum;

  @ApiPropertyOptional({
    description: 'Filter by region',
    example: 'Western Europe',
  })
  @IsOptional()
  @IsString()
  region?: string;

  @ApiPropertyOptional({
    description: 'Filter by currency code',
    example: 'EUR',
    pattern: '^[A-Z]{3}$',
  })
  @IsOptional()
  @IsString()
  currencyCode?: string;

  @ApiPropertyOptional({
    description: 'Filter by landlocked or non-landlocked countries',
    example: false,
  })
  @IsOptional()
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value;
  })
  @IsBoolean()
  isLandlocked?: boolean;

  @ApiPropertyOptional({
    description: 'Text search in country name, local name or code',
    example: 'France',
  })
  @IsOptional()
  @IsString()
  search?: string;
}
