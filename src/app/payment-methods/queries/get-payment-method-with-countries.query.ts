import { IQuery } from '@nestjs/cqrs';

export class GetPaymentMethodWithCountriesQuery implements IQuery {
	constructor(
		public readonly id: string,
		public readonly lang?: string,
	) {}
}
