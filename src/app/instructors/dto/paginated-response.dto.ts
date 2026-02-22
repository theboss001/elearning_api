import { ApiProperty } from '@nestjs/swagger';

/**
 * Pagination metadata DTO
 *
 * @class PaginationMetaDto
 * @description Contains pagination metadata for list responses, including
 * current page, total items, and navigation helpers.
 *
 * @example
 * ```typescript
 * const meta: PaginationMetaDto = {
 *   total: 100,
 *   page: 1,
 *   limit: 10,
 *   totalPages: 10,
 *   hasNextPage: true,
 *   hasPreviousPage: false
 * };
 * ```
 */
export class PaginationMetaDto {
	/**
	 * Total number of items across all pages
	 * @type {number}
	 * @example 100
	 */
	@ApiProperty({
		description: 'Total number of items',
		example: 100,
	})
	total: number;

	/**
	 * Current page number (1-based)
	 * @type {number}
	 * @example 1
	 */
	@ApiProperty({
		description: 'Current page number',
		example: 1,
	})
	page: number;

	/**
	 * Number of items per page
	 * @type {number}
	 * @example 10
	 */
	@ApiProperty({
		description: 'Number of items per page',
		example: 10,
	})
	limit: number;

	/**
	 * Total number of pages available
	 * @type {number}
	 * @example 10
	 */
	@ApiProperty({
		description: 'Total number of pages',
		example: 10,
	})
	totalPages: number;

	/**
	 * Indicates if there is a next page
	 * @type {boolean}
	 * @example true
	 */
	@ApiProperty({
		description: 'Whether there is a next page',
		example: true,
	})
	hasNextPage: boolean;

	/**
	 * Indicates if there is a previous page
	 * @type {boolean}
	 * @example false
	 */
	@ApiProperty({
		description: 'Whether there is a previous page',
		example: false,
	})
	hasPreviousPage: boolean;
}

/**
 * Generic paginated response DTO
 *
 * @class InstructorPaginatedResponseDto
 * @template T - The type of items in the data array
 * @description Standard paginated response format containing data array
 * and pagination metadata.
 *
 * @example
 * ```typescript
 * const response: InstructorPaginatedResponseDto<InstructorResponseDto> = {
 *   data: [instructor1, instructor2],
 *   meta: {
 *     total: 100,
 *     page: 1,
 *     limit: 10,
 *     totalPages: 10,
 *     hasNextPage: true,
 *     hasPreviousPage: false
 *   }
 * };
 * ```
 */
export class InstructorPaginatedResponseDto<T> {
	/**
	 * Array of items for the current page
	 * @type {T[]}
	 */
	@ApiProperty({
		description: 'Array of items',
		type: 'array',
	})
	data: T[];

	/**
	 * Pagination metadata
	 * @type {PaginationMetaDto}
	 */
	@ApiProperty({
		description: 'Pagination metadata',
		type: PaginationMetaDto,
	})
	meta: PaginationMetaDto;
}
