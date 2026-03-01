import { ApplicationQuery } from '@common/commands';
import { CountryFilters, PaginationOptions } from '@interfaces/queries';

export class GetCountriesWithPaymentMethodsQuery extends ApplicationQuery {
	constructor(
		public readonly filters?: CountryFilters,
		public readonly pagination?: PaginationOptions,
	) {
		super();
		}
}
