import { IQuery } from '@nestjs/cqrs';
import { InstructorFilters, PaginationOptions } from '@interfaces/queries';

export class GetTopRatedInstructorsQuery implements IQuery {
	constructor(
		public readonly filters?: InstructorFilters,
		public readonly pagination?: PaginationOptions,
		public readonly lang?: string,
	) {}
}
