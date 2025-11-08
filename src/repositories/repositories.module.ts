import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UnitOfWorkService } from './unit-of-work';
import { CountryEntity, FeatureEntity, InstructorEntity, UserEntity } from '@entities/index';
import { ActivityLogEntity } from '@entities/activity-log.entity';
import { AdministratorEntity } from '@entities/administrator.entity';
import { ApiKeyEntity } from '@entities/api-key.entity';
import { CountriesRepository } from './countries-repository';
import { FeaturesRepository } from './features-repository';
import { InstructorsRepository } from './instructors-repository';
import { UserRepository } from './user-repository';
import { ActivityLogRepository } from './activity-log-repository';
import { AdministratorRepository } from './administrator-repository';
import { ApiKeyRepository } from './api-key-repository';

@Module({
	imports: [
		TypeOrmModule.forFeature([
			CountryEntity,
			FeatureEntity,
			InstructorEntity,
			UserEntity,
			ActivityLogEntity,
			AdministratorEntity,
			ApiKeyEntity,
		]),
	],
	providers: [
		UnitOfWorkService,
		CountriesRepository,
		FeaturesRepository,
		InstructorsRepository,
		UserRepository,
		ActivityLogRepository,
		AdministratorRepository,
		ApiKeyRepository,
	],
	exports: [
		UnitOfWorkService,
		CountriesRepository,
		FeaturesRepository,
		InstructorsRepository,
		UserRepository,
		ActivityLogRepository,
		AdministratorRepository,
		ApiKeyRepository,
	],
})
export class RepositoriesModule {}
