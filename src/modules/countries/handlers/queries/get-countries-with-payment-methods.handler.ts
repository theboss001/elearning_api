import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { GetCountriesWithPaymentMethodsQuery } from '../../queries/get-countries-with-payment-methods.query';
import { CountriesRepository } from '@repositories/countries-repository';
import { PaginatedResult } from '@repositories/typeorm-repository';
import { CountryEntity } from '@entities/index';

@QueryHandler(GetCountriesWithPaymentMethodsQuery)
export class GetCountriesWithPaymentMethodsHandler
  implements IQueryHandler<GetCountriesWithPaymentMethodsQuery>
{
  constructor(private readonly countriesRepository: CountriesRepository) {}

  async execute(
    query: GetCountriesWithPaymentMethodsQuery,
  ): Promise<CountryEntity[] | PaginatedResult<CountryEntity>> {
    const { filters, pagination } = query;
    return await this.countriesRepository.getCountriesWithPaymentMethods(
      filters,
      pagination,
    );
  }
}
