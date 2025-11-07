import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UnitOfWorkService } from './unit-of-work';
import { CountryEntity, FeatureEntity, InstructorEntity, UserEntity } from '@entities/index';
import { CountriesRepository } from './countries-repository';
import { FeaturesRepository } from './features-repository';
import { InstructorsRepository } from './instructors-repository';
import { UserRepository } from './user-repository';
import { ActivitylogRepository } from './activity-log-repository';
import { ActivityLogEntity } from '@entities/activity-log.entity';

@Module({
	imports: [
		TypeOrmModule.forFeature([
			CountryEntity,
			FeatureEntity,
			InstructorEntity,
			UserEntity,
			ActivityLogEntity,
		]),
	],
	providers: [
		UnitOfWorkService,
		CountriesRepository,
		FeaturesRepository,
		InstructorsRepository,
		UserRepository,
		ActivitylogRepository,
	],
	exports: [
		UnitOfWorkService,
		CountriesRepository,
		FeaturesRepository,
		InstructorsRepository,
		UserRepository,
		ActivitylogRepository,
	],
})
export class RepositoriesModule {}
