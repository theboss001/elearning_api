import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UnitOfWorkService } from './unit-of-work';
import { CountryEntity, FeatureEntity, InstructorEntity } from '@entities/index';
import { CountriesRepository } from './countries-repository';
import { FeaturesRepository } from './features-repository';
import { InstructorsRepository } from './instructors-repository';

@Module({
	imports: [
		TypeOrmModule.forFeature([
			CountryEntity,
			FeatureEntity,
			InstructorEntity,
			// Add other entities here as needed
		]),
	],
	providers: [
		UnitOfWorkService,
		CountriesRepository,
		FeaturesRepository,
		InstructorsRepository,
		// Add other repositories here as needed
	],
	exports: [
		UnitOfWorkService,
		CountriesRepository,
		FeaturesRepository,
		InstructorsRepository,
		// Add other repositories here as needed
	],
})
export class RepositoriesModule {}
