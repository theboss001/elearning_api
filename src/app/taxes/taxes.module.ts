import { Module } from "@nestjs/common";
import { EnvironmentConfigModule } from "@config/environment-config";
import { CountryEntity } from "@entities/country.entity";
import { TaxeEntity } from "@entities/taxe.entity";
import { ExceptionsService } from "@exceptions/exceptions.service";
import { CqrsModule } from "@nestjs/cqrs";
import { TypeOrmModule } from "@nestjs/typeorm";
import { CountriesRepository } from "@repositories/countries-repository";
import { RepositoriesModule } from "@repositories/repositories.module";
import { TaxesRepository } from "@repositories/taxes-repository";
import { UnitOfWorkService } from "@repositories/unit-of-work";
import { CreateTaxHandler, UpdateTaxHandler, DeleteTaxHandler, GetAllTaxesHandler, GetTaxesByCountryHandler } from "./handlers";
import { TaxesController } from "./taxes.controller";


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
