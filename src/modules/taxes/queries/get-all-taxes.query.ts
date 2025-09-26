import { TaxFilters } from '@repositories/taxes-repository/taxes-repository';
import { PaginationOptions } from '@repositories/typeorm-repository';

export class GetAllTaxesQuery {
  constructor(
    public readonly filters?: TaxFilters,
    public readonly pagination?: PaginationOptions,
  ) {}
}
