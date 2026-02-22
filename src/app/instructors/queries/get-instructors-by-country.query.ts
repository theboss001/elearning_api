import { IQuery } from '@nestjs/cqrs';
import { InstructorFilters, PaginationOptions } from '@interfaces/queries';

export class GetInstructorsByCountryQuery implements IQuery {
	constructor(
		public readonly countryId: string,
		public readonly filters?: InstructorFilters,
		public readonly pagination?: PaginationOptions,
	) {}
}
