import { PaginationOptions } from './pagination.interface';

export interface CountryFilters {
  continent?: string;
  region?: string;
  currencyCode?: string;
  isLandlocked?: boolean;
  search?: string;
}

export interface CountryStatistics {
  total: number;
  byContinent: Record<string, number>;
  byRegion: Record<string, number>;
  landlockedCount: number;
  nonLandlockedCount: number;
}

export interface CountrySearchOptions {
  searchTerm: string;
  limit?: number;
}

export interface CountryWithRelationsOptions {
  code: string;
}

export interface CountriesWithFiltersOptions {
  filters?: CountryFilters;
  pagination?: PaginationOptions;
}
