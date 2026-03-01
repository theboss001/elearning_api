import { ApplicationQuery } from '@common/commands';
import { InstructorFilters, PaginationOptions } from '@interfaces/queries';

export class GetInstructorsByCountryQuery extends ApplicationQuery {
	constructor(
		public readonly countryId: string,
		public readonly filters?: InstructorFilters,
		public readonly pagination?: PaginationOptions,
	) {
		super();
		}
}
