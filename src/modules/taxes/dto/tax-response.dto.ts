import { ApiProperty } from '@nestjs/swagger';

export class TaxResponseDto {
  @ApiProperty({
    description: 'Tax ID',
    example: 'uuid',
  })
  id: string;

  @ApiProperty({
    description: 'Tax rate as a percentage',
    example: 20.0,
  })
  rate: number;

  @ApiProperty({
    description: 'Tax validity start date',
    example: '2025-01-01T00:00:00.000Z',
    nullable: true,
  })
  validFrom?: Date;

  @ApiProperty({
    description: 'Tax validity end date',
    example: '2025-12-31T23:59:59.999Z',
    nullable: true,
  })
  validTo?: Date;

  @ApiProperty({
    description: 'Country ID where the tax applies',
    example: 'uuid',
  })
  countryId: string;

  @ApiProperty({
    description: 'Tax creation date',
    example: '2025-01-25T00:00:00.000Z',
  })
  createAt: Date;

  @ApiProperty({
    description: 'Tax last update date',
    example: '2025-01-25T00:00:00.000Z',
    nullable: true,
  })
  updatedAt?: Date;

  @ApiProperty({
    description: 'Tax deletion date (soft delete)',
    example: null,
    nullable: true,
  })
  deletedAt?: Date;
}
