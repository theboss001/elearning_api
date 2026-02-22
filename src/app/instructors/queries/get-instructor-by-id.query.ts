import { IQuery } from '@nestjs/cqrs';

/**
 * Query to retrieve an instructor by their unique ID
 *
 * @class GetInstructorByIdQuery
 * @implements {IQuery}
 * @description Fetches a single instructor profile by ID. Returns the instructor entity with all associated data.
 * Throws NotFoundException if the instructor doesn't exist.
 *
 * @example
 * ```typescript
 * const query = new GetInstructorByIdQuery('instructor-123', 'en');
 * const instructor = await queryBus.execute(query);
 * ```
 */
export class GetInstructorByIdQuery implements IQuery {
	constructor(
		/** The unique ID of the instructor to retrieve */
		public readonly id: string,
		/** Optional language code for i18n error messages (e.g., 'en', 'fr') */
		public readonly lang?: string,
	) {}
}
