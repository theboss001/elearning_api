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
} from './controllers';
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
