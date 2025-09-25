export class UpdateTaxCommand {
  constructor(
    public readonly id: string,
    public readonly rate?: number,
    public readonly validFrom?: Date,
    public readonly validTo?: Date,
  ) {}
}
