import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InstructorProfileEntity } from '@entities/index';
import { InstructorsRepository } from '@repositories/instructors-repository';
import {
	InstructorsBrowseController,
	InstructorsAdminController,
	InstructorsProfileController,
	InstructorsFollowController,
} from '@controllers/instructors';
import { AppTranslationModule } from '@services/i18n/app-translation.module';
// Query and Command Handlers
import {
	GetAllInstructorsHandler,
	GetInstructorByCodeHandler,
	GetInstructorByIdHandler,
	GetInstructorFullProfileHandler,
	GetFeaturedInstructorsHandler,
	GetTopRatedInstructorsHandler,
	SearchInstructorsHandler,
	GetInstructorStatisticsHandler,
	GetInstructorsByCountryHandler,
	GetPendingVerificationInstructorsHandler,
	GetInstructorCoursesHandler,
	GetInstructorStudentsHandler,
	GetInstructorFollowersHandler,
	GetInstructorsByLanguageHandler,
	GetInstructorsByBadgeHandler,
	GetInstructorsByExpertiseHandler,
	GetInstructorPerformanceHandler,
	CreateInstructorHandler,
	UpdateInstructorHandler,
	FollowInstructorHandler,
	UnfollowInstructorHandler,
} from './handlers';
import { ExceptionsModule } from '@exceptions/Exceptions.module';
import { RepositoriesModule } from '@repositories/repositories.module';
import { AppJwtModule } from '@config/app-jwt';
import { EnvironmentConfigModule } from '@config/environment-config';
import { InstructorProfileCreatedEventHandler } from './events/handlers/instructor-profile-created-event.handler';
import { InstructorProfileCreationFailedEventHandler } from './events/handlers/instructor-profile-creation-failed-event.handler';
import { InstructorsSaga } from './instructors.saga';

/**
 * Array of all Query Handlers for instructor-related read operations
 *
 * @description Query handlers implement the read side of CQRS pattern.
 * Each handler processes a specific query and returns data without modifying state.
 *
 * Includes handlers for:
 * - Listing/filtering instructors (GetAllInstructorsHandler, SearchInstructorsHandler)
 * - Retrieving single instructors (GetInstructorByIdHandler, GetInstructorByCodeHandler)
 * - Fetching specialized lists (GetFeaturedInstructorsHandler, GetTopRatedInstructorsHandler)
 * - Getting related entities (GetInstructorCoursesHandler, GetInstructorStudentsHandler, GetInstructorFollowersHandler)
 * - Filtering by attributes (GetInstructorsByCountryHandler, GetInstructorsByLanguageHandler, GetInstructorsByBadgeHandler)
 * - Statistics and analytics (GetInstructorStatisticsHandler)
 */
const QueryHandlers = [
	GetAllInstructorsHandler,
	GetInstructorByCodeHandler,
	GetInstructorByIdHandler,
	GetInstructorFullProfileHandler,
	GetFeaturedInstructorsHandler,
	GetTopRatedInstructorsHandler,
	SearchInstructorsHandler,
	GetInstructorStatisticsHandler,
	GetInstructorsByCountryHandler,
	GetPendingVerificationInstructorsHandler,
	GetInstructorCoursesHandler,
	GetInstructorStudentsHandler,
	GetInstructorFollowersHandler,
	GetInstructorsByLanguageHandler,
	GetInstructorsByBadgeHandler,
	GetInstructorsByExpertiseHandler,
	GetInstructorPerformanceHandler,
];

/**
 * Array of all Command Handlers for instructor-related write operations
 *
 * @description Command handlers implement the write side of CQRS pattern.
 * Each handler processes a command that modifies the system state.
 *
 * Includes handlers for:
 * - Creating new instructors (CreateInstructorHandler)
 * - Updating instructor profiles (UpdateInstructorHandler)
 * - Follow/unfollow operations (FollowInstructorHandler, UnfollowInstructorHandler)
 */
const CommandHandlers = [
	CreateInstructorHandler,
	UpdateInstructorHandler,
	FollowInstructorHandler,
	UnfollowInstructorHandler,
];

const EventHandlers = [
	InstructorProfileCreatedEventHandler,
	InstructorProfileCreationFailedEventHandler,
];

/**
 * Instructors Module
 *
 * @module InstructorsModule
 * @description Main module for managing instructor profiles and related operations.
 * Implements CQRS pattern with separate query and command handlers.
 *
 * ## Architecture
 * - **Controller**: REST API endpoints for instructor operations
 * - **Repository**: Data access layer for instructor entities
 * - **Query Handlers**: Process read operations (16 handlers)
 * - **Command Handlers**: Process write operations (4 handlers)
 *
 * ## Key Features
 * - Full CRUD operations for instructor profiles
 * - Advanced filtering and search capabilities
 * - Follow/unfollow instructor functionality
 * - Statistics and analytics
 * - Multi-language support (i18n)
 * - Comprehensive validation and error handling
 *
 * ## Domain Relationships
 * - InstructorProfileEntity is an extension of UserEntity (role-based profile)
 * - Authentication is handled through UserEntity
 * - Instructors can teach courses, have students, earn badges, and be followed by users
 *
 * ## Dependencies
 * - **CqrsModule**: CQRS infrastructure (CommandBus, QueryBus)
 * - **TypeOrmModule**: Database access for InstructorProfileEntity
 * - **ExceptionsModule**: Standardized exception handling with i18n
 * - **RepositoriesModule**: Shared repository services (UnitOfWork, etc.)
 * - **AppTranslationModule**: Multi-language translation service
 *
 * @exports InstructorsRepository - Exposed for use by other modules
 */
@Module({
	imports: [
		CqrsModule,
		TypeOrmModule.forFeature([InstructorProfileEntity]),
		ExceptionsModule,
		RepositoriesModule,
		AppTranslationModule,
		EnvironmentConfigModule,
		AppJwtModule,
	],
	controllers: [
		InstructorsBrowseController,
		InstructorsProfileController,
		InstructorsAdminController,
		InstructorsFollowController,
	],
	providers: [
		InstructorsRepository,
		...QueryHandlers,
		...CommandHandlers,
		...EventHandlers,
		InstructorsSaga,
	],
	exports: [InstructorsRepository],
})
export class InstructorsModule {}
