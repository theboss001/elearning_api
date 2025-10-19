import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsInt, IsString, IsEnum, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { InstructorFiltersDto } from './instructor-filters.dto';

export enum OrderDirectionEnum {
	ASC = 'ASC',
	DESC = 'DESC',
}

export class InstructorQueryDto extends InstructorFiltersDto {
	@ApiPropertyOptional({
		description: 'Page number for pagination',
		example: 1,
		minimum: 1,
	})
	@IsOptional()
	@Type(() => Number)
	@IsInt()
	@Min(1)
	page?: number = 1;

	@ApiPropertyOptional({
		description: 'Number of items per page',
		example: 10,
		minimum: 1,
	})
	@IsOptional()
	@Type(() => Number)
	@IsInt()
	@Min(1)
	limit?: number = 10;

	@ApiPropertyOptional({
		description: 'Field to order by',
		example: 'averageRating',
	})
	@IsOptional()
	@IsString()
	orderBy?: string;

	@ApiPropertyOptional({
		description: 'Order direction',
		enum: OrderDirectionEnum,
		example: OrderDirectionEnum.DESC,
	})
	@IsOptional()
	@IsEnum(OrderDirectionEnum)
	orderDirection?: OrderDirectionEnum = OrderDirectionEnum.DESC;
}
