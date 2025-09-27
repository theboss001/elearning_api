import { PaginationOptions } from './pagination.interface';

export interface TaxFilters {
  countryCode?: string;
  rate?: number;
  validFrom?: Date;
  validTo?: Date;
  search?: string;
}

export interface TaxWithFiltersOptions {
  filters?: TaxFilters;
  pagination?: PaginationOptions;
}

export interface TaxesByCountryOptions {
  countryCode: string;
}
