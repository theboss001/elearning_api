import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsInt, IsString, IsEnum, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { InstructorFiltersDto } from './instructor-filters.dto';

/**
 * Order direction enum
 *
 * @enum {string}
 * @description Defines the sort order direction for query results
 */
export enum OrderDirectionEnum {
	/** Ascending order (A-Z, 0-9, oldest first) */
	ASC = 'ASC',
	/** Descending order (Z-A, 9-0, newest first) */
	DESC = 'DESC',
}

/**
 * DTO for instructor query with pagination
 *
 * @class InstructorQueryDto
 * @extends {InstructorFiltersDto}
 * @description Combines instructor filters with pagination and sorting parameters.
 * Used for list queries that support filtering, pagination, and sorting.
 *
 * @example
 * ```typescript
 * const query: InstructorQueryDto = {
 *   // Filter properties
 *   availabilityStatus: InstructorAvailabilityStatusEnum.ACTIVE,
 *   verificationStatus: InstructorVerificationStatusEnum.VERIFIED,
 *   countryId: 'a1b2c3d4...',
 *   // Pagination properties
 *   page: 1,
 *   limit: 10,
 *   orderBy: 'averageRating',
 *   orderDirection: OrderDirectionEnum.DESC
 * };
 * ```
 */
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
