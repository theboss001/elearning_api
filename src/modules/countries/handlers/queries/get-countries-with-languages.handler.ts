import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { GetCountriesWithLanguagesQuery } from '@modules/countries/queries/get-countries-with-languages.query';
import { CountriesRepository } from '@repositories/countries-repository/countries-repository';
import { CountryEntity } from '../../../../entities/country.entity';
import { PaginatedResult } from '@repositories/typeorm-repository';

@QueryHandler(GetCountriesWithLanguagesQuery)
export class GetCountriesWithLanguagesHandler
  implements IQueryHandler<GetCountriesWithLanguagesQuery>
{
  constructor(private readonly countriesRepository: CountriesRepository) {}

  async execute(
    query: GetCountriesWithLanguagesQuery,
  ): Promise<CountryEntity[] | PaginatedResult<CountryEntity>> {
    const { filters, pagination } = query;
    return await this.countriesRepository.getCountriesWithLanguages(
      filters,
      pagination,
    );
  }
}
