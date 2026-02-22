import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserEntity } from '@entities/user.entity';
import { UserRepository } from '@repositories/user-repository';
import { UnitOfWorkService } from '@repositories/unit-of-work';
import { ExceptionsModule } from '@exceptions/Exceptions.module';
import { RepositoriesModule } from '@repositories/repositories.module';
import { AppTranslationModule } from '@services/i18n';
import { EmailModule } from '@common/email';
import { AppJwtModule } from '@config/app-jwt';
import {
	UsersController,
	UsersProfileController,
	UsersSubscriptionController,
	UsersSearchController,
	UsersAnalyticsController,
} from './controllers';
import {
	CreateUserHandler,
	UpdateUserHandler,
	DeleteUserHandler,
	UpdateUserStatusHandler,
	UpdateUserSubscriptionHandler,
	UpdateUserProfileHandler,
	UpdateUserPasswordHandler,
	VerifyUserEmailHandler,
	UpdateUserLearningStatsHandler,
	BulkUpdateUsersHandler,
} from './handlers/commands';

import {
	GetAllUsersHandler,
	GetUserByIdHandler,
	GetUserByEmailHandler,
	GetUserByUserNameHandler,
	GetUserByEmailOrUserNameHandler,
	GetUsersByStatusHandler,
	GetUsersBySubscriptionStatusHandler,
	GetUsersBySchoolLevelHandler,
	GetUsersByCountryHandler,
	SearchUsersHandler,
	GetUserWithCoursesHandler,
	GetUserWithCertificatesHandler,
	GetUserWithAllRelationsHandler,
	GetTopPerformersHandler,
	GetLeaderboardHandler,
	GetActiveUsersHandler,
	GetInactiveUsersHandler,
	GetUserLearningProgressHandler,
	GetUserReferralStatsHandler,
	GetUserGrowthStatsHandler,
	GetUserEngagementStatsHandler,
	GetUserRetentionStatsHandler,
	GetUserConversionStatsHandler,
	GetUserDemographicsHandler,
} from './handlers/queries';
import { UsersSaga } from './users.saga';

const CommandHandlers = [
	CreateUserHandler,
	UpdateUserHandler,
	DeleteUserHandler,
	UpdateUserStatusHandler,
	UpdateUserSubscriptionHandler,
	UpdateUserProfileHandler,
	UpdateUserPasswordHandler,
	VerifyUserEmailHandler,
	UpdateUserLearningStatsHandler,
	BulkUpdateUsersHandler,
];


const QueryHandlers = [
	GetAllUsersHandler,
	GetUserByIdHandler,
	GetUserByEmailHandler,
	GetUserByUserNameHandler,
	GetUserByEmailOrUserNameHandler,
	GetUsersByStatusHandler,
	GetUsersBySubscriptionStatusHandler,
	GetUsersBySchoolLevelHandler,
	GetUsersByCountryHandler,
	SearchUsersHandler,
	GetUserWithCoursesHandler,
	GetUserWithCertificatesHandler,
	GetUserWithAllRelationsHandler,
	GetTopPerformersHandler,
	GetLeaderboardHandler,
	GetActiveUsersHandler,
	GetInactiveUsersHandler,
	GetUserLearningProgressHandler,
	GetUserReferralStatsHandler,
	GetUserGrowthStatsHandler,
	GetUserEngagementStatsHandler,
	GetUserRetentionStatsHandler,
	GetUserConversionStatsHandler,
	GetUserDemographicsHandler,
];

const sagas = [UsersSaga];


@Module({
	imports: [
		CqrsModule,
		TypeOrmModule.forFeature([UserEntity]),
		ExceptionsModule,
		RepositoriesModule,
		AppTranslationModule,
		EmailModule,
		AppJwtModule,
	],
	providers: [UserRepository, UnitOfWorkService, ...CommandHandlers, ...QueryHandlers, ...sagas],
	controllers: [
		UsersController,
		UsersProfileController,
		UsersSubscriptionController,
		UsersSearchController,
		UsersAnalyticsController,
	],
	exports: [UserRepository],
})
export class UsersModule {}
