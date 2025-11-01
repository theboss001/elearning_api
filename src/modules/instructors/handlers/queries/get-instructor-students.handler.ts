import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { GetInstructorStudentsQuery } from '../../queries/get-instructor-students.query';
import { InstructorsRepository } from '@repositories/instructors-repository';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';
import { InstructorErrorCodes, InstructorTranslationKeys } from '@utils/instructor-constants';
import { UserEntity } from '@entities/user.entity';

@QueryHandler(GetInstructorStudentsQuery)
export class GetInstructorStudentsHandler implements IQueryHandler<GetInstructorStudentsQuery> {
	private readonly logger = new Logger(GetInstructorStudentsHandler.name);

	constructor(
		private readonly instructorsRepository: InstructorsRepository,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {}

	async execute(query: GetInstructorStudentsQuery): Promise<UserEntity[]> {
		const { instructorId, lang } = query;

		this.logger.log(`Fetching students for instructor: ${instructorId}`);

		const instructor =
			await this.instructorsRepository.getInstructorWithStudents(instructorId);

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
			`Found ${instructor.students?.length || 0} students for instructor ${instructorId}`,
		);
		return instructor.students || [];
	}
}
