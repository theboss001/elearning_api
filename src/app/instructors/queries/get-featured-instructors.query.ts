import { ApplicationQuery } from '@common/commands';
import { InstructorFilters, PaginationOptions } from '@interfaces/queries';

export class GetFeaturedInstructorsQuery extends ApplicationQuery {
	constructor(
		public readonly filters?: InstructorFilters,
		public readonly pagination?: PaginationOptions,
		public readonly lang?: string,
	) {
		super();
		}
}
