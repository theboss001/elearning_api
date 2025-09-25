import { ApiProperty } from '@nestjs/swagger';
import { CountryResponseDto } from './country-response.dto';

export class TaxeDto {
  @ApiProperty({
    description: 'Tax ID',
    example: 'uuid',
  })
  id: string;

  @ApiProperty({
    description: 'Tax name',
    example: 'VAT',
  })
  name: string;

  @ApiProperty({
    description: 'Tax rate percentage',
    example: 20.0,
  })
  rate: number;

  @ApiProperty({
    description: 'Tax type',
    example: 'VALUE_ADDED_TAX',
  })
  type: string;

  @ApiProperty({
    description: 'Tax description',
    example: 'Value Added Tax',
  })
  description?: string;

  @ApiProperty({
    description: 'Whether tax is active',
    example: true,
  })
  isActive: boolean;
}

export class CountryWithTaxesDto extends CountryResponseDto {
  @ApiProperty({
    description: 'List of taxes applicable in this country',
    type: [TaxeDto],
  })
  taxes: TaxeDto[];
}
