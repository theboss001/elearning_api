import { CountryFilters, PaginationOptions } from './get-all-countries.query';

export class GetCountriesWithPaymentMethodsQuery {
  constructor(
    public readonly filters?: CountryFilters,
    public readonly pagination?: PaginationOptions,
  ) {}
}
