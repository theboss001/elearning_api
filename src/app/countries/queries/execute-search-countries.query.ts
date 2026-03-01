import { ApplicationQuery } from '@common/commands';

export class SearchCountriesQuery extends ApplicationQuery {
	constructor(
		public readonly searchTerm: string,
		public readonly limit: number = 10,
	) {
		super();
		}
}
