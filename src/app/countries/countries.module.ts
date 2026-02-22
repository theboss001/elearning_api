import { Module } from '@nestjs/common';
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
import { EnvironmentConfigModule } from '@config/environment-config';
import { CountryEntity } from '@entities/index';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CountriesRepository } from '@repositories/countries-repository';
import { RepositoriesModule } from '@repositories/repositories.module';
import { CountriesController } from './countries.controller';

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
	imports: [
		CqrsModule,
		TypeOrmModule.forFeature([CountryEntity]),
		RepositoriesModule,
		EnvironmentConfigModule,
	],
	controllers: [CountriesController],
	providers: [CountriesRepository, ...QueryHandlers],
	exports: [CountriesRepository],
})
export class CountriesModule {}
