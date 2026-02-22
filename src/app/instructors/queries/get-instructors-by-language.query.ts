import { IQuery } from '@nestjs/cqrs';
import { PaginationOptions } from '@interfaces/queries';

export class GetInstructorsByLanguageQuery implements IQuery {
	constructor(
		public readonly languageId: string,
		public readonly pagination?: PaginationOptions,
		public readonly lang?: string,
	) {}
}
