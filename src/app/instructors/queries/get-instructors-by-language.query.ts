import { ApplicationQuery } from '@common/commands';
import { PaginationOptions } from '@interfaces/queries';

export class GetInstructorsByLanguageQuery extends ApplicationQuery {
	constructor(
		public readonly languageId: string,
		public readonly pagination?: PaginationOptions,
		public readonly lang?: string,
	) {
		super();
		}
}
