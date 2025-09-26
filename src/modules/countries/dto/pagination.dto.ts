import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsInt, Min, Max, IsEnum } from 'class-validator';
import { Transform, Type } from 'class-transformer';

export enum OrderDirectionEnum {
  ASC = 'ASC',
  DESC = 'DESC',
}

export class PaginationDto {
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
}
