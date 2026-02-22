import {
	PaymentMethodProvidersEnum,
	PaymentMethodTypeEnum,
} from '@enums/entities-enums/payment-method.enum';

export class CreatePaymentMethodCommand {
	constructor(
		public readonly provider: PaymentMethodProvidersEnum,
		public readonly type: PaymentMethodTypeEnum,
		public readonly isActivated: boolean = true,
		public readonly lang?: string,
	) {}
}
