import { ApplicationQuery } from '@common/commands';
import { CountryFilters, PaginationOptions } from '@interfaces/queries';

export class GetCountriesWithLanguagesQuery extends ApplicationQuery {
	constructor(
		public readonly filters?: CountryFilters,
		public readonly pagination?: PaginationOptions,
	) {
		super();
		}
}
