import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { GetInstructorCoursesQuery } from '../../queries/get-instructor-courses.query';
import { InstructorsRepository } from '@repositories/instructors-repository';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';
import { InstructorErrorCodes, InstructorTranslationKeys } from '@utils/instructor-constants';
import { CourseEntity } from '@entities/course.entity';

@QueryHandler(GetInstructorCoursesQuery)
export class GetInstructorCoursesHandler implements IQueryHandler<GetInstructorCoursesQuery> {
	private readonly logger = new Logger(GetInstructorCoursesHandler.name);

	constructor(
		private readonly instructorsRepository: InstructorsRepository,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {}

	async execute(query: GetInstructorCoursesQuery): Promise<CourseEntity[]> {
		const { instructorId, lang } = query;

		this.logger.log(`Fetching courses for instructor: ${instructorId}`);

		const instructor =
			await this.instructorsRepository.getInstructorWithCourses(instructorId);

		if (!instructor) {
			this.logger.warn(`Instructor ${instructorId} not found`);
			await this.exceptionService.NotFoundException(
				InstructorTranslationKeys[
					InstructorErrorCodes.INSTRUCTOR_NOT_FOUND
				],
				undefined,
				lang,
			);
		}

		this.logger.log(
			`Found ${instructor.courses?.length || 0} courses for instructor ${instructorId}`,
		);
		return instructor.courses || [];
	}
}
