import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CountriesController } from '@controllers/countries/countries.controller';
import { CountriesRepository } from '@repositories/countries-repository/countries-repository';

// Queries
import { GetAllCountriesHandler } from './handlers/queries/get-all-countries.handler';
import { GetCountryByCodeHandler } from './handlers/queries/get-country-by-code.handler';
import { SearchCountriesHandler } from './handlers/queries/search-countries.handler';
import { GetCountryStatisticsHandler } from './handlers/queries/get-country-statistics.handler';

// Import the CountryEntity
import { CountryEntity } from '@entities/country.entity';

const QueryHandlers = [
  GetAllCountriesHandler,
  GetCountryByCodeHandler,
  SearchCountriesHandler,
  GetCountryStatisticsHandler,
];

@Module({
  imports: [CqrsModule, TypeOrmModule.forFeature([CountryEntity])],
  controllers: [CountriesController],
  providers: [CountriesRepository, ...QueryHandlers],
  exports: [CountriesRepository],
})
export class CountriesModule {}
