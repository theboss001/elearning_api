import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UnitOfWorkService } from './unit-of-work';
import {
	CountryEntity,
	FeatureEntity,
	InstructorProfileEntity,
	UserEntity,
	RoleEntity,
	AdminRoleEntity,
	PermissionEntity,
	AdminProfileEntity,
} from '@entities/index';
import { ActivityLogEntity } from '@entities/activity-log.entity';
import { ApiKeyEntity } from '@entities/api-key.entity';
import { CountriesRepository } from './countries-repository';
import { FeaturesRepository } from './features-repository';
import { InstructorsRepository } from './instructors-repository';
import { UserRepository } from './user-repository';
import { ActivityLogRepository } from './activity-log-repository';
import { ApiKeyRepository } from './api-key-repository';
import { InstructorOnboardingGateway } from '@modules/instructors/services/instructor-onboarding.gateway';

@Module({
	imports: [
		TypeOrmModule.forFeature([
			CountryEntity,
			FeatureEntity,
			InstructorProfileEntity,
			UserEntity,
			RoleEntity,
			AdminRoleEntity,
			PermissionEntity,
			AdminProfileEntity,
			ActivityLogEntity,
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
		ApiKeyRepository,
		InstructorOnboardingGateway,
	],
	exports: [
		UnitOfWorkService,
		CountriesRepository,
		FeaturesRepository,
		InstructorsRepository,
		UserRepository,
		ActivityLogRepository,
		ApiKeyRepository,
		InstructorOnboardingGateway,
	],
})
export class RepositoriesModule {}
