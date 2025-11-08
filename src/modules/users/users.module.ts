import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserEntity } from '@entities/user.entity';
import { UserRepository } from '@repositories/user-repository';
import { UnitOfWorkService } from '@repositories/unit-of-work';
import { ExceptionsModule } from '@exceptions/Exceptions.module';
import { RepositoriesModule } from '@repositories/repositories.module';
import { AppTranslationModule } from '@services/i18n';
import { EmailModule } from '@modules/email';
import { GuardsModule } from '@guards/guards.module';
import { AppJwtModule } from '@config/app-jwt';

// Controllers
import {
	UsersController,
	UsersProfileController,
	UsersSubscriptionController,
	UsersSearchController,
	UsersAnalyticsController,
} from './controllers';

// Command Handlers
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

// Query Handlers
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

/**
 * Array of all Command Handlers for user-related write operations
 *
 * @description Command handlers implement the write side of CQRS pattern.
 * Each handler processes a command that modifies the system state.
 *
 * Includes handlers for:
 * - Creating new users (CreateUserHandler)
 * - Updating user profiles (UpdateUserHandler, UpdateUserProfileHandler)
 * - Managing user status (UpdateUserStatusHandler)
 * - Subscription management (UpdateUserSubscriptionHandler)
 * - Security operations (UpdateUserPasswordHandler, VerifyUserEmailHandler)
 * - Learning analytics (UpdateUserLearningStatsHandler)
 * - Bulk operations (BulkUpdateUsersHandler)
 * - User deletion (DeleteUserHandler)
 */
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

/**
 * Array of all Query Handlers for user-related read operations
 *
 * @description Query handlers implement the read side of CQRS pattern.
 * Each handler processes a specific query and returns data without modifying state.
 *
 * Includes handlers for:
 * - Basic user retrieval (GetAllUsersHandler, GetUserByIdHandler)
 * - Authentication lookups (GetUserByEmailHandler, GetUserByUserNameHandler, GetUserByEmailOrUserNameHandler)
 * - Filtering by attributes (GetUsersByStatusHandler, GetUsersBySubscriptionStatusHandler, GetUsersBySchoolLevelHandler, GetUsersByCountryHandler)
 * - Search functionality (SearchUsersHandler)
 * - Relationship-based queries (GetUserWithCoursesHandler, GetUserWithCertificatesHandler, GetUserWithAllRelationsHandler)
 * - Analytics and statistics (GetTopPerformersHandler, GetLeaderboardHandler, GetActiveUsersHandler, GetInactiveUsersHandler)
 * - Learning progress (GetUserLearningProgressHandler)
 * - Referral system (GetUserReferralStatsHandler)
 * - Business intelligence (GetUserGrowthStatsHandler, GetUserEngagementStatsHandler, GetUserRetentionStatsHandler, GetUserConversionStatsHandler, GetUserDemographicsHandler)
 */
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

/** Array of Sagas for handling user-related events
 *
 * @description Sagas listen to domain events and orchestrate complex workflows.
 * They can trigger commands in response to specific events.
 *
 * Currently includes: UsersSaga
 */
const sagas = [UsersSaga];

/**
 * Users Module
 *
 * @module UsersModule
 * @description Main module for managing user profiles and related operations.
 * Implements CQRS pattern with separate query and command handlers.
 *
 * ## Architecture
 * - **Repository**: Data access layer for user entities
 * - **Command Handlers**: Process write operations (10 handlers)
 * - **Query Handlers**: Process read operations (25 handlers)
 *
 * ## Key Features
 * - Full CRUD operations for user profiles
 * - Advanced filtering and search capabilities
 * - User status and subscription management
 * - Learning analytics and gamification
 * - Referral system management
 * - Comprehensive business intelligence
 * - Multi-language support (i18n)
 * - Comprehensive validation and error handling
 *
 * ## Domain Relationships
 * - UserEntity is the core entity for all platform users
 * - Supports authentication, profile management, and learning tracking
 * - Integrates with courses, certificates, orders, and quiz responses
 * - Provides analytics and reporting capabilities
 *
 * ## Dependencies
 * - **CqrsModule**: CQRS infrastructure (CommandBus, QueryBus)
 * - **TypeOrmModule**: Database access for UserEntity
 * - **ExceptionsModule**: Standardized exception handling with i18n
 * - **RepositoriesModule**: Shared repository services (UnitOfWork, etc.)
 * - **AppTranslationModule**: Multi-language translation service
 *
 * @exports UserRepository - Exposed for use by other modules
 */
@Module({
	imports: [
		CqrsModule,
		TypeOrmModule.forFeature([UserEntity]),
		ExceptionsModule,
		RepositoriesModule,
		AppTranslationModule,
		EmailModule,
		GuardsModule,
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
