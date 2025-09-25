export class RemovePaymentMethodFromCountryCommand {
  constructor(
    public readonly paymentMethodId: string,
    public readonly countryId: string,
  ) {}
}
