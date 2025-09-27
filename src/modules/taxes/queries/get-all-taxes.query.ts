import { IQuery } from '@nestjs/cqrs';
import { TaxFilters, PaginationOptions } from '@interfaces/queries';

export class GetAllTaxesQuery implements IQuery {
  constructor(
    public readonly filters?: TaxFilters,
    public readonly pagination?: PaginationOptions,
  ) {}
}
