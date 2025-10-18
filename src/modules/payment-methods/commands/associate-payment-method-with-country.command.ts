export class AssociatePaymentMethodWithCountryCommand {
	constructor(
		public readonly paymentMethodId: string,
		public readonly countryId: string,
		public readonly lang?: string,
	) {}
}
