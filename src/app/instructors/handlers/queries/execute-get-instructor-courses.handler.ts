import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Logger, NotFoundException} from '@nestjs/common';
import { GetInstructorCoursesQuery } from '../../queries/get-instructor-courses.query';
import { InstructorsRepository } from '@repositories/instructors-repository';
import { InstructorErrorCodes, InstructorTranslationKeys } from '@utils/instructor-constants';
import { CourseEntity } from '@entities/course.entity';

@QueryHandler(GetInstructorCoursesQuery)
export class GetInstructorCoursesHandler implements IQueryHandler<GetInstructorCoursesQuery> {
	private readonly logger = new Logger(GetInstructorCoursesHandler.name);

	constructor(
		private readonly instructorsRepository: InstructorsRepository,
	) {}

	async execute(query: GetInstructorCoursesQuery): Promise<CourseEntity[]> {
		const { instructorId, lang } = query;

		this.logger.log(`Fetching courses for instructor: ${instructorId}`);

		const instructor = await this.instructorsRepository.getInstructorWithCourses(instructorId);

		if (!instructor) {
			this.logger.warn(`Instructor ${instructorId} not found`);
			throw new NotFoundException('Resource not found');
		}

		this.logger.log(
			`Found ${instructor.courses?.length || 0} courses for instructor ${instructorId}`,
		);
		return instructor.courses || [];
	}
}
