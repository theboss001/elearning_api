import { ApplicationQuery } from '@common/commands';
import { PaymentMethodFilters, PaginationOptions } from '@interfaces/queries';

export class GetAllPaymentMethodsWithCountriesQuery extends ApplicationQuery {
	constructor(
		public readonly filters?: PaymentMethodFilters,
		public readonly pagination?: PaginationOptions,
		public readonly lang?: string,
	) {
		super();
		}
}
