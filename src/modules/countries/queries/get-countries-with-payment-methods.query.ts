import { IQuery } from '@nestjs/cqrs';
import { CountryFilters, PaginationOptions } from '@interfaces/queries';

export class GetCountriesWithPaymentMethodsQuery implements IQuery {
  constructor(
    public readonly filters?: CountryFilters,
    public readonly pagination?: PaginationOptions,
  ) {}
}
