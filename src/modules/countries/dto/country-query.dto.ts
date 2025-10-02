import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsBoolean,
  IsEnum,
  IsInt,
  Min,
  Max,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { ContinentEnum } from '@enums/countries';
import { OrderDirectionEnum } from './pagination.dto';

export class CountryQueryDto {
  // Pagination properties
  @ApiPropertyOptional({
    description: 'Page number (starts at 1)',
    example: 1,
    minimum: 1,
    default: 1,
  })
  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({
    description: 'Number of items per page',
    example: 10,
    minimum: 1,
    maximum: 100,
    default: 10,
  })
  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 10;

  @ApiPropertyOptional({
    description: 'Sort field',
    example: 'name',
    enum: ['name', 'code', 'continent', 'region', 'createdAt', 'updatedAt'],
  })
  @IsOptional()
  @IsEnum(['name', 'code', 'continent', 'region', 'createdAt', 'updatedAt'])
  orderBy?: string;

  @ApiPropertyOptional({
    description: 'Sort direction',
    example: OrderDirectionEnum.ASC,
    enum: OrderDirectionEnum,
    default: OrderDirectionEnum.ASC,
  })
  @IsOptional()
  @IsEnum(OrderDirectionEnum)
  orderDirection?: OrderDirectionEnum = OrderDirectionEnum.ASC;

  // Filter properties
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
