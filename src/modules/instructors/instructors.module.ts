import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InstructorEntity } from '@entities/index';
import { InstructorsRepository } from '@repositories/instructors-repository';
import { InstructorsController } from '@controllers/instructors';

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
	CreateInstructorHandler,
	UpdateInstructorHandler,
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
];

const CommandHandlers = [CreateInstructorHandler, UpdateInstructorHandler];

@Module({
	imports: [CqrsModule, TypeOrmModule.forFeature([InstructorEntity]), ExceptionsModule, RepositoriesModule],
	controllers: [InstructorsController],
	providers: [InstructorsRepository, ...QueryHandlers, ...CommandHandlers],
	exports: [InstructorsRepository],
})
export class InstructorsModule {}
