import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CountryResponseDto {
  @ApiProperty({
    description: 'Unique identifier of the country',
    example: 'a1b2c3d4-e5f6-7890-1234-567890abcdef',
  })
  id: string;

  @ApiPropertyOptional({
    description: 'Country name',
    example: 'France',
  })
  name?: string;

  @ApiPropertyOptional({
    description: 'Local name of the country',
    example: 'République française',
  })
  nameLocal?: string;

  @ApiPropertyOptional({
    description: 'ISO 3166-1 alpha-2 country code',
    example: 'FR',
  })
  code?: string;

  @ApiPropertyOptional({
    description: 'Country area in square kilometers',
    example: 551695,
  })
  areaSqKm?: number;

  @ApiPropertyOptional({
    description: 'Continent where the country is located',
    example: 'Europe',
  })
  continent?: string;

  @ApiPropertyOptional({
    description: 'Region within the continent',
    example: 'Western Europe',
  })
  region?: string;

  @ApiPropertyOptional({
    description: 'Capital city name',
    example: 'Paris',
  })
  capitalName?: string;

  @ApiPropertyOptional({
    description: 'Capital city latitude',
    example: 48.8566,
  })
  capitalLatitude?: number;

  @ApiPropertyOptional({
    description: 'Capital city longitude',
    example: 2.3522,
  })
  capitalLongitude?: number;

  @ApiPropertyOptional({
    description: 'Currency name',
    example: 'Euro',
  })
  currency?: string;

  @ApiPropertyOptional({
    description: 'Local currency name',
    example: 'Euro',
  })
  currencyLocal?: string;

  @ApiPropertyOptional({
    description: 'ISO 4217 currency code',
    example: 'EUR',
  })
  currencyCode?: string;

  @ApiPropertyOptional({
    description: 'Currency symbol',
    example: '€',
  })
  currencySymbol?: string;

  @ApiPropertyOptional({
    description: 'Currency numeric code',
    example: 978,
  })
  currencyNumeric?: number;

  @ApiPropertyOptional({
    description: 'Currency subunit value',
    example: 100,
  })
  currencySubunitValue?: number;

  @ApiPropertyOptional({
    description: 'Currency subunit name',
    example: 'Cent',
  })
  currencySubunitName?: string;

  @ApiPropertyOptional({
    description: 'Country flag emoji or code',
    example: '🇫🇷',
  })
  flag?: string;

  @ApiPropertyOptional({
    description: 'Whether the country is landlocked (no sea access)',
    example: false,
  })
  isLandlocked?: boolean;

  @ApiPropertyOptional({
    description: 'Postal code format pattern',
    example: '#####',
  })
  postalCodeFormat?: string;

  @ApiPropertyOptional({
    description: 'Postal code regex pattern',
    example: '^[0-9]{5}$',
  })
  postalCodeRegex?: string;

  @ApiPropertyOptional({
    description: 'ISO 3166-1 numeric code',
    example: 250,
  })
  iso31661Numeric?: number;

  @ApiPropertyOptional({
    description: 'ISO 3166-1 alpha-2 code',
    example: 'FR',
  })
  iso31661Alpha2?: string;

  @ApiPropertyOptional({
    description: 'ISO 3166-1 alpha-3 code',
    example: 'FRA',
  })
  iso31661Alpha3?: string;

  @ApiPropertyOptional({
    description: 'Top-level domain',
    example: '.fr',
  })
  tld?: string;

  @ApiPropertyOptional({
    description: 'Vehicle registration code',
    example: 'F',
  })
  vehicleCode?: string;

  @ApiProperty({
    description: 'Record creation date',
    example: '2023-01-01T12:00:00Z',
  })
  createAt: Date;

  @ApiPropertyOptional({
    description: 'Record last update date',
    example: '2023-01-01T12:00:00Z',
  })
  updatedAt?: Date;

  @ApiPropertyOptional({
    description: 'Record deletion date (soft delete)',
    example: '2023-01-01T12:00:00Z',
  })
  deletedAt?: Date;
}
