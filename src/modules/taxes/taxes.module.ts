import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TaxeEntity } from '@entities/taxe.entity';
import { CountryEntity } from '@entities/country.entity';
import { TaxesController } from '@controllers/taxes';
import { TaxesRepository } from '@repositories/taxes-repository';
import { CountriesRepository } from '@repositories/countries-repository';
import { UnitOfWorkService } from '@repositories/unit-of-work';
import { ExceptionsService } from '@exceptions/exceptions.service';
import {
	//Commands
	CreateTaxHandler,
	UpdateTaxHandler,
	DeleteTaxHandler,
	//Queries
	GetAllTaxesHandler,
	GetTaxesByCountryHandler,
} from './handlers';
import { EnvironmentConfigModule } from '@config/environment-config';
import { RepositoriesModule } from '@repositories/repositories.module';

// Import the TaxeEntity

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
	providers: [
		TaxesRepository,
		CountriesRepository,
		UnitOfWorkService,
		ExceptionsService,
		...CommandHandlers,
		...QueryHandlers,
	],
	exports: [TaxesRepository],
})
export class TaxesModule {}
