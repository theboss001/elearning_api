export class CreateTaxCommand {
  constructor(
    public readonly countryId: string,
    public readonly rate: number,
    public readonly validFrom?: Date,
    public readonly validTo?: Date,
  ) {}
}
