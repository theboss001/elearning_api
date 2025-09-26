import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { GetCountryByCodeQuery } from '@modules/countries/queries/get-country-by-code.query';
import { CountriesRepository } from '@repositories/countries-repository/countries-repository';
import { CountryEntity } from '@entities/country.entity';

@QueryHandler(GetCountryByCodeQuery)
export class GetCountryByCodeHandler
  implements IQueryHandler<GetCountryByCodeQuery>
{
  constructor(private readonly countriesRepository: CountriesRepository) {}

  async execute(query: GetCountryByCodeQuery): Promise<CountryEntity | null> {
    const { code } = query;
    return await this.countriesRepository.getCountryByCode(code);
  }
}
