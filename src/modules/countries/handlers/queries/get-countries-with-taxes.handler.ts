import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { GetCountriesWithTaxesQuery } from '../../queries/get-countries-with-taxes.query';
import { CountryEntity } from '@entities/index';
import { CountriesRepository } from '@repositories/countries-repository';
import { PaginatedResult } from '@repositories/typeorm-repository';

@QueryHandler(GetCountriesWithTaxesQuery)
export class GetCountriesWithTaxesHandler
  implements IQueryHandler<GetCountriesWithTaxesQuery>
{
  constructor(private readonly countriesRepository: CountriesRepository) {}

  async execute(
    query: GetCountriesWithTaxesQuery,
  ): Promise<CountryEntity[] | PaginatedResult<CountryEntity>> {
    const { filters, pagination } = query;
    return await this.countriesRepository.getCountriesWithTaxes(
      filters,
      pagination,
    );
  }
}
