import { ApiProperty } from '@nestjs/swagger';
import { CountryResponseDto } from './country-response.dto';

export class PaginatedResponseDto {
  @ApiProperty({
    description: 'List of countries',
    type: [CountryResponseDto],
  })
  data: CountryResponseDto[];

  @ApiProperty({
    description: 'Total number of items',
    example: 195,
  })
  total: number;

  @ApiProperty({
    description: 'Current page number',
    example: 1,
  })
  page: number;

  @ApiProperty({
    description: 'Number of items per page',
    example: 10,
  })
  limit: number;

  @ApiProperty({
    description: 'Total number of pages',
    example: 20,
  })
  totalPages: number;
}
