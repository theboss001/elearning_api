import { ApplicationQuery } from '@common/commands';

export class SearchInstructorsQuery extends ApplicationQuery {
	constructor(
		public readonly searchTerm: string,
		public readonly limit?: number,
		public readonly lang?: string,
	) {
		super();
		}
}
