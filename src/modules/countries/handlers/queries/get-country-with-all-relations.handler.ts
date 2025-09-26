import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { GetCountryWithAllRelationsQuery } from '@modules/countries/queries/get-country-with-all-relations.query';
import { CountriesRepository } from '@repositories/countries-repository/countries-repository';
import { CountryEntity } from '../../../../entities/country.entity';

@QueryHandler(GetCountryWithAllRelationsQuery)
export class GetCountryWithAllRelationsHandler
  implements IQueryHandler<GetCountryWithAllRelationsQuery>
{
  constructor(private readonly countriesRepository: CountriesRepository) {}

  async execute(
    query: GetCountryWithAllRelationsQuery,
  ): Promise<CountryEntity | null> {
    const { code } = query;
    return await this.countriesRepository.getCountryWithAllRelations(code);
  }
}
