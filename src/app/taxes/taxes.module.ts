import { Module } from '@nestjs/common';
import { CountryEntity } from '@entities/country.entity';
import { TaxeEntity } from '@entities/taxe.entity';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CountriesRepository } from '@repositories/countries-repository';
import { RepositoriesModule } from '@repositories/repositories.module';
import { TaxesRepository } from '@repositories/taxes-repository';
import {
	CreateTaxHandler,
	UpdateTaxHandler,
	DeleteTaxHandler,
	GetAllTaxesHandler,
	GetTaxesByCountryHandler,
} from './handlers';
import { TaxesController } from './taxes.controller';
import { EnvironmentConfigModule } from '@common/config';

const CommandHandlers = [CreateTaxHandler, UpdateTaxHandler, DeleteTaxHandler];

const QueryHandlers = [GetAllTaxesHandler, GetTaxesByCountryHandler];

@Module({
	imports: [
		CqrsModule,
		TypeOrmModule.forFeature([TaxeEntity, CountryEntity]),
		RepositoriesModule,
		EnvironmentConfigModule,
	],
	controllers: [TaxesController],
	providers: [TaxesRepository, CountriesRepository, ...CommandHandlers, ...QueryHandlers],
	exports: [TaxesRepository],
})
export class TaxesModule {}
