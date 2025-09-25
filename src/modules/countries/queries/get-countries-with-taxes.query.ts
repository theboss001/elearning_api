import { CountryFilters, PaginationOptions } from './get-all-countries.query';

export class GetCountriesWithTaxesQuery {
  constructor(
    public readonly filters?: CountryFilters,
    public readonly pagination?: PaginationOptions,
  ) {}
}
