export interface CountryFilters {
  continent?: string;
  region?: string;
  currencyCode?: string;
  isLandlocked?: boolean;
  search?: string;
}

export interface PaginationOptions {
  page?: number;
  limit?: number;
  orderBy?: string;
  orderDirection?: 'ASC' | 'DESC';
}

export class GetAllCountriesQuery {
  constructor(
    public readonly filters?: CountryFilters,
    public readonly pagination?: PaginationOptions,
  ) {}
}
