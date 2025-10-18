import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UnitOfWorkService } from './unit-of-work';
import { CountryEntity, FeatureEntity } from '@entities/index';
import { CountriesRepository } from './countries-repository';
import { FeaturesRepository } from './features-repository';

@Module({
	imports: [
		TypeOrmModule.forFeature([
			CountryEntity,
			FeatureEntity,
			// Add other entities here as needed
		]),
	],
	providers: [
		UnitOfWorkService,
		CountriesRepository,
		FeaturesRepository,
		// Add other repositories here as needed
	],
	exports: [
		UnitOfWorkService,
		CountriesRepository,
		FeaturesRepository,
		// Add other repositories here as needed
	],
})
export class RepositoriesModule {}
