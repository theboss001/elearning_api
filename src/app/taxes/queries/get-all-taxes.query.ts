import { ApplicationQuery } from '@common/commands';
import { TaxFilters, PaginationOptions } from '@interfaces/queries';

export class GetAllTaxesQuery extends ApplicationQuery {
	constructor(
		public readonly filters?: TaxFilters,
		public readonly pagination?: PaginationOptions,
	) {
		super();
		}
}
