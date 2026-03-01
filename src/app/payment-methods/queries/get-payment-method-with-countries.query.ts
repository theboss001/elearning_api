import { ApplicationQuery } from '@common/commands';

export class GetPaymentMethodWithCountriesQuery extends ApplicationQuery {
	constructor(
		public readonly id: string,
		public readonly lang?: string,
	) {
		super();
		}
}
