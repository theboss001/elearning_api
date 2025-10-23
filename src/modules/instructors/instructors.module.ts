import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InstructorEntity } from '@entities/index';
import { InstructorsRepository } from '@repositories/instructors-repository';
import { InstructorsController } from '@controllers/instructors';
import { AppTranslationModule } from '@services/i18n/app-translation.module';
// Query Handlers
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
	CreateInstructorHandler,
	UpdateInstructorHandler,
	FollowInstructorHandler,
	UnfollowInstructorHandler,
} from './handlers';
import { ExceptionsModule } from '@exceptions/Exceptions.module';
import { RepositoriesModule } from '@repositories/repositories.module';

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
];

const CommandHandlers = [CreateInstructorHandler, UpdateInstructorHandler, FollowInstructorHandler, UnfollowInstructorHandler];

@Module({
	imports: [CqrsModule, TypeOrmModule.forFeature([InstructorEntity]), ExceptionsModule, RepositoriesModule, AppTranslationModule],
	controllers: [InstructorsController],
	providers: [InstructorsRepository, ...QueryHandlers, ...CommandHandlers],
	exports: [InstructorsRepository],
})
export class InstructorsModule {}
