import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { GetAllCountriesQuery } from '@modules/countries/queries/get-all-countries.query';
import { CountriesRepository } from '@repositories/countries-repository/countries-repository';
import { CountryEntity } from '@entities/country.entity';
import { PaginatedResult } from '@repositories/typeorm-repository';

@QueryHandler(GetAllCountriesQuery)
export class GetAllCountriesHandler
  implements IQueryHandler<GetAllCountriesQuery>
{
  constructor(private readonly countriesRepository: CountriesRepository) {}

  async execute(
    query: GetAllCountriesQuery,
  ): Promise<CountryEntity[] | PaginatedResult<CountryEntity>> {
    const { filters, pagination } = query;
    return await this.countriesRepository.getAllCountries(filters, pagination);
  }
}
