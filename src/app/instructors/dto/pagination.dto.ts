import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsInt, IsEnum, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { OrderDirectionEnum } from './instructor-query.dto';

/**
 * Base pagination DTO
 *
 * @class PaginationDto
 * @description Provides pagination and sorting parameters for list queries.
 * This is a reusable DTO for any endpoint that needs pagination support.
 *
 * @example
 * ```typescript
 * const pagination: PaginationDto = {
 *   page: 1,
 *   limit: 10,
 *   orderBy: 'createdAt',
 *   orderDirection: OrderDirectionEnum.DESC
 * };
 * ```
 */
export class PaginationDto {
	/**
	 * The page number to retrieve (1-based indexing)
	 * @type {number}
	 * @default 1
	 * @example 1
	 */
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

	/**
	 * The number of items to return per page
	 * @type {number}
	 * @default 10
	 * @example 10
	 */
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

	/**
	 * The field name to sort by
	 * @type {string}
	 * @optional
	 * @example 'createdAt'
	 */
	@ApiPropertyOptional({
		description: 'Field to order by',
		example: 'createdAt',
	})
	@IsOptional()
	orderBy?: string;

	/**
	 * The sort direction (ASC or DESC)
	 * @type {OrderDirectionEnum}
	 * @default OrderDirectionEnum.DESC
	 * @example OrderDirectionEnum.DESC
	 */
	@ApiPropertyOptional({
		description: 'Order direction',
		enum: OrderDirectionEnum,
		example: OrderDirectionEnum.DESC,
	})
	@IsOptional()
	@IsEnum(OrderDirectionEnum)
	orderDirection?: OrderDirectionEnum = OrderDirectionEnum.DESC;
}
