import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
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
import { SupportedLanguageEntity } from '@entities/supported-language.entity';
import { CountriesRepository } from './countries-repository';
import { FeaturesRepository } from './features-repository';
import { InstructorsRepository } from './instructors-repository';
import { UserRepository } from './user-repository';
import { ActivityLogRepository } from './activity-log-repository';
import { ApiKeyRepository } from './api-key-repository';
import { LanguageRepository } from './language-repository';
import { InstructorOnboardingGateway } from '@app/instructors/services/instructor-onboarding.gateway';
import { TypeOrmUnitOfWork } from './unit-of-work/typeorm-unit-of-work';
import { UnitOfWork } from './unit-of-work/unit-of-work';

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
			SupportedLanguageEntity,
		]),
	],
	providers: [
		CountriesRepository,
		FeaturesRepository,
		InstructorsRepository,
		UserRepository,
		ActivityLogRepository,
		ApiKeyRepository,
		LanguageRepository,
		InstructorOnboardingGateway,
		TypeOrmUnitOfWork,
		UnitOfWork,
	],
	exports: [
		CountriesRepository,
		FeaturesRepository,
		InstructorsRepository,
		UserRepository,
		ActivityLogRepository,
		ApiKeyRepository,
		LanguageRepository,
		InstructorOnboardingGateway,
		TypeOrmUnitOfWork,
		UnitOfWork,
	],
})
export class RepositoriesModule {}
