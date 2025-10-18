import { IQuery } from '@nestjs/cqrs';

export class GetPaymentMethodsByCountryQuery implements IQuery {
	constructor(
		public readonly countryCode: string,
		public readonly lang?: string,
	) {}
}
