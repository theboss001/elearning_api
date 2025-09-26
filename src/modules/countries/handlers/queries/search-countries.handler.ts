import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { SearchCountriesQuery } from '@modules/countries/queries/search-countries.query';
import { CountriesRepository } from '@repositories/countries-repository/countries-repository';
import { CountryEntity } from '@entities/country.entity';

@QueryHandler(SearchCountriesQuery)
export class SearchCountriesHandler
  implements IQueryHandler<SearchCountriesQuery>
{
  constructor(private readonly countriesRepository: CountriesRepository) {}

  async execute(query: SearchCountriesQuery): Promise<CountryEntity[]> {
    const { searchTerm, limit } = query;
    return await this.countriesRepository.searchCountries(searchTerm, limit);
  }
}
