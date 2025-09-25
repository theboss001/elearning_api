import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { GetCountryStatisticsQuery } from '@modules/countries/queries/get-country-statistics.query';
import { CountriesRepository } from '@repositories/countries-repository/countries-repository';

interface CountryStatistics {
  total: number;
  byContinent: Record<string, number>;
  byRegion: Record<string, number>;
  landlockedCount: number;
  nonLandlockedCount: number;
}

@QueryHandler(GetCountryStatisticsQuery)
export class GetCountryStatisticsHandler
  implements IQueryHandler<GetCountryStatisticsQuery>
{
  constructor(private readonly countriesRepository: CountriesRepository) {}

  async execute(query: GetCountryStatisticsQuery): Promise<CountryStatistics> {
    return await this.countriesRepository.getCountryStatistics();
  }
}
