import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsInt, IsEnum, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { OrderDirectionEnum } from './instructor-query.dto';

export class PaginationDto {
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
		example: 'createdAt',
	})
	@IsOptional()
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
