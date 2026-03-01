import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { GetInstructorPerformanceQuery } from '../../queries/get-instructor-performance.query';
import { InstructorsRepository } from '@repositories/instructors-repository';
import { InstructorPerformanceDto } from '../../dto';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';

@QueryHandler(GetInstructorPerformanceQuery)
export class GetInstructorPerformanceHandler implements IQueryHandler<
	GetInstructorPerformanceQuery,
	InstructorPerformanceDto
> {
	private readonly logger = new Logger(GetInstructorPerformanceHandler.name);

	constructor(
		private readonly instructorsRepository: InstructorsRepository,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionsService: ExceptionsService,
	) {}

	async execute(query: GetInstructorPerformanceQuery): Promise<InstructorPerformanceDto> {
		const { instructorId, lang } = query;

		this.logger.log(`Fetching performance metrics for instructor ${instructorId}`);

		const instructor =
			await this.instructorsRepository.getInstructorPerformanceById(instructorId);

		if (!instructor) {
			this.logger.warn(
				`Instructor ${instructorId} not found when requesting performance metrics`,
			);
			this.exceptionsService.NotFoundException(
				'instructors.notFound',
				`Instructor with ID ${instructorId} not found`,
				lang,
			);
		}

		return {
			instructorId: instructor.id,
			instructorCode: instructor.instructorCode,
			totalCourses: instructor.totalCourses,
			publishedCourses: instructor.publishedCourses,
			draftCourses: instructor.draftCourses,
			totalStudents: instructor.totalStudents,
			averageCourseRating: Number(instructor.averageCourseRating || 0),
			totalReviews: instructor.totalReviews,
			followersCount: instructor.followersCount ?? 0,
			revenue: Number(instructor.revenue || 0),
			monthlyEarnings: Number(instructor.monthlyEarnings || 0),
			averageResponseTime: instructor.averageResponseTime ?? null,
			responseRate: Number(instructor.responseRate || 0),
			lifetimeEnrollments: instructor.lifetimeEnrollments,
			featured: instructor.featured,
			availabilityStatus: instructor.availabilityStatus,
			verificationStatus: instructor.verificationStatus,
			status: instructor.status,
			onboardingCompleted: instructor.onboardingCompleted,
		};
	}
}
