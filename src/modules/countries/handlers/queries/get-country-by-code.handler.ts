import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { CountryEntity } from '@entities/index';
import { CountriesRepository } from '@repositories/countries-repository';
import { GetCountryByCodeQuery } from '../../queries/get-country-by-code.query';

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
