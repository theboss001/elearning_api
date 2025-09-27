import { IQuery } from '@nestjs/cqrs';

export class GetTaxesByCountryQuery implements IQuery {
  constructor(public readonly countryCode: string) {}
}
