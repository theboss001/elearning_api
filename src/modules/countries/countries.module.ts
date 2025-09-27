import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CountryEntity } from '@entities/index';
import { CountriesRepository } from '@repositories/countries-repository';
import { CountriesController } from '@controllers/countries';

// Queries
import {
  GetAllCountriesHandler,
  GetCountryByCodeHandler,
  SearchCountriesHandler,
  GetCountryStatisticsHandler,
  GetCountriesWithLanguagesHandler,
  GetCountriesWithTaxesHandler,
  GetCountriesWithPaymentMethodsHandler,
  GetCountryWithAllRelationsHandler,
} from './handlers';

const QueryHandlers = [
  GetAllCountriesHandler,
  GetCountryByCodeHandler,
  SearchCountriesHandler,
  GetCountryStatisticsHandler,
  GetCountriesWithLanguagesHandler,
  GetCountriesWithTaxesHandler,
  GetCountriesWithPaymentMethodsHandler,
  GetCountryWithAllRelationsHandler,
];

@Module({
  imports: [CqrsModule, TypeOrmModule.forFeature([CountryEntity])],
  controllers: [CountriesController],
  providers: [CountriesRepository, ...QueryHandlers],
  exports: [CountriesRepository],
})
export class CountriesModule {}
