import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Logger, NotFoundException} from '@nestjs/common';
import { GetInstructorStudentsQuery } from '../../queries/get-instructor-students.query';
import { InstructorsRepository } from '@repositories/instructors-repository';
import { InstructorErrorCodes, InstructorTranslationKeys } from '@utils/instructor-constants';
import { UserEntity } from '@entities/user.entity';

@QueryHandler(GetInstructorStudentsQuery)
export class GetInstructorStudentsHandler implements IQueryHandler<GetInstructorStudentsQuery> {
	private readonly logger = new Logger(GetInstructorStudentsHandler.name);

	constructor(
		private readonly instructorsRepository: InstructorsRepository,
	) {}

	async execute(query: GetInstructorStudentsQuery): Promise<UserEntity[]> {
		const { instructorId, lang } = query;

		this.logger.log(`Fetching students for instructor: ${instructorId}`);

		const instructor = await this.instructorsRepository.getInstructorWithStudents(instructorId);

		if (!instructor) {
			this.logger.warn(`Instructor ${instructorId} not found`);
			throw new NotFoundException('Resource not found');
		}

		this.logger.log(
			`Found ${instructor.students?.length || 0} students for instructor ${instructorId}`,
		);
		return instructor.students || [];
	}
}
