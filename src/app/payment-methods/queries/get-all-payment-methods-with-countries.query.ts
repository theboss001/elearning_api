import { IQuery } from '@nestjs/cqrs';
import { PaymentMethodFilters, PaginationOptions } from '@interfaces/queries';

export class GetAllPaymentMethodsWithCountriesQuery implements IQuery {
	constructor(
		public readonly filters?: PaymentMethodFilters,
		public readonly pagination?: PaginationOptions,
		public readonly lang?: string,
	) {}
}
