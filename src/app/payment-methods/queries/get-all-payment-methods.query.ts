import { ApplicationQuery } from '@common/commands';
import { PaymentMethodFilters, PaginationOptions } from '@interfaces/queries';

export class GetAllPaymentMethodsQuery extends ApplicationQuery {
	constructor(
		public readonly filters?: PaymentMethodFilters,
		public readonly pagination?: PaginationOptions,
		public readonly lang?: string,
	) {
		super();
		}
}
