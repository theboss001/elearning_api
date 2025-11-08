import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { GetInstructorStatisticsQuery } from '../../queries/get-instructor-statistics.query';
import { InstructorsRepository } from '@repositories/instructors-repository';
import { Inject, Logger } from '@nestjs/common';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';
import { InstructorStatisticsDto } from '../../dto/instructor-statistics.dto';

@QueryHandler(GetInstructorStatisticsQuery)
export class GetInstructorStatisticsHandler implements IQueryHandler<GetInstructorStatisticsQuery> {
	private readonly logger = new Logger(GetInstructorStatisticsHandler.name);

	constructor(
		private readonly instructorsRepository: InstructorsRepository,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {}

	async execute(query: GetInstructorStatisticsQuery): Promise<InstructorStatisticsDto> {
		const { lang } = query;

		try {
			this.logger.log(`Fetching instructor statistics.`);
			const stats = await this.instructorsRepository.getInstructorStatistics();

			// Map repository result to DTO structure
			const mappedStats: InstructorStatisticsDto = {
				totalInstructors: stats.total,
				activeInstructors: stats.active, // Instructors with status = ACTIVE
				verifiedInstructors: stats.verified,
				pendingVerification: stats.pending,
				featuredInstructors: stats.featured,
				averageRating: stats.averageRating,
				totalStudents: stats.totalStudents,
				totalCourses: stats.totalCourses,
				distributionByEducationLevel: stats.byEducationLevel,
				distributionByCountry: stats.byCountry,
				topExpertiseAreas: stats.byExpertiseArea,
			};

			this.logger.log(
				`Successfully fetched instructor statistics: ${stats.total} total instructors`,
			);
			return mappedStats;
		} catch (error) {
			this.logger.error(
				`Error fetching instructor statistics: ${error.message}`,
				error.stack,
			);
			await this.exceptionService.InternalServerErrorException(
				'common.error.internalServerError',
				'Failed to fetch instructor statistics',
				lang,
			);
			throw error;
		}
	}
}
