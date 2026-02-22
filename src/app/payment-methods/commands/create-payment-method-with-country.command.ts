import {
	PaymentMethodProvidersEnum,
	PaymentMethodTypeEnum,
} from '@enums/entities-enums/payment-method.enum';

export class CreatePaymentMethodWithCountryCommand {
	constructor(
		public readonly provider: PaymentMethodProvidersEnum,
		public readonly type: PaymentMethodTypeEnum,
		public readonly isActivated: boolean,
		public readonly countryId: string,
		public readonly lang?: string,
	) {}
}
