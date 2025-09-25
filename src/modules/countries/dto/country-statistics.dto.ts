import { ApiProperty } from '@nestjs/swagger';

export class CountryStatisticsDto {
  @ApiProperty({
    description: 'Total number of countries',
    example: 195,
  })
  total: number;

  @ApiProperty({
    description: 'Distribution by continent',
    example: {
      Europe: 50,
      Asia: 48,
      Africa: 54,
      'North America': 23,
      'South America': 12,
      Oceania: 14,
      Antarctica: 0,
    },
  })
  byContinent: Record<string, number>;

  @ApiProperty({
    description: 'Distribution by region',
    example: {
      'Western Europe': 25,
      'Eastern Europe': 25,
      'Northern Europe': 10,
      'Southern Europe': 15,
    },
  })
  byRegion: Record<string, number>;

  @ApiProperty({
    description: 'Number of landlocked countries',
    example: 44,
  })
  landlockedCount: number;

  @ApiProperty({
    description: 'Number of countries with sea access',
    example: 151,
  })
  nonLandlockedCount: number;
}
