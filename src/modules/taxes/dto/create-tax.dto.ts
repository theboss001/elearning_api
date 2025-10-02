import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNumber,
  IsOptional,
  IsDateString,
  IsUUID,
  Min,
  Max,
} from 'class-validator';

export class CreateTaxDto {
  @ApiProperty({
    description: 'Country ID where the tax applies',
    example: 'e37f5124-7889-44e4-8f7d-2d3584b786b0',
  })
  @IsString()
  @IsUUID(4, { message: 'Country ID must be a valid UUID' })
  countryId: string;

  @ApiProperty({
    description: 'Tax rate as a percentage (0-100)',
    example: 20.0,
    minimum: 0,
    maximum: 100,
  })
  @IsNumber()
  @Min(0)
  @Max(100)
  rate: number;

  @ApiProperty({
    description: 'Tax validity start date',
    example: '2025-01-01T00:00:00.000Z',
    required: false,
  })
  @IsOptional()
  @IsDateString()
  validFrom?: Date;

  @ApiProperty({
    description: 'Tax validity end date',
    example: '2025-12-31T23:59:59.999Z',
    required: false,
  })
  @IsOptional()
  @IsDateString()
  validTo?: Date;
}
