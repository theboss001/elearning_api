import { ApplicationQuery } from '@common/commands';

export class GetPaymentMethodsByCountryQuery extends ApplicationQuery {
	constructor(
		public readonly countryCode: string,
		public readonly lang?: string,
	) {
		super();
		}
}
