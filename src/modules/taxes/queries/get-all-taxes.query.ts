import {
  TaxFilters,
  PaginationOptions,
} from '@repositories/taxes-repository/taxes-repository';

export class GetAllTaxesQuery {
  constructor(
    public readonly filters?: TaxFilters,
    public readonly pagination?: PaginationOptions,
  ) {}
}
