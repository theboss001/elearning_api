import { CountryFilters, PaginationOptions } from './get-all-countries.query';

export class GetCountriesWithLanguagesQuery {
  constructor(
    public readonly filters?: CountryFilters,
    public readonly pagination?: PaginationOptions,
  ) {}
}
