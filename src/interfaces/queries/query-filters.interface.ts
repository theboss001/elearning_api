// Base interfaces for common query patterns
export interface BaseQuery {
  // Common properties for all queries
}

export interface BaseFilters {
  search?: string;
}

export interface BasePagination {
  page?: number;
  limit?: number;
  orderBy?: string;
  orderDirection?: 'ASC' | 'DESC';
}
