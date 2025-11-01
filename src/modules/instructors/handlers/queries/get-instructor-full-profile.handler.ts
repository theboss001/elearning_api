import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { GetInstructorFullProfileQuery } from '../../queries/get-instructor-full-profile.query';
import { InstructorsRepository } from '@repositories/instructors-repository';
import { InstructorEntity } from '@entities/instructor.entity';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';
import { InstructorErrorCodes, InstructorTranslationKeys } from '@utils/instructor-constants';

@QueryHandler(GetInstructorFullProfileQuery)
export class GetInstructorFullProfileHandler
	implements IQueryHandler<GetInstructorFullProfileQuery>
{
	private readonly logger: Logger = new Logger(GetInstructorFullProfileHandler.name);

	constructor(
		private readonly instructorsRepository: InstructorsRepository,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {}

	async execute(query: GetInstructorFullProfileQuery): Promise<InstructorEntity> {
		const { instructorCode, lang } = query;

		this.logger.log(
			`Retrieving full profile for instructor with code: ${instructorCode}`,
		);
		const instructor =
			await this.instructorsRepository.getInstructorFullProfile(instructorCode);

		if (!instructor) {
			this.logger.warn(`Instructor with code ${instructorCode} not found`);
			await this.exceptionService.NotFoundException(
				InstructorTranslationKeys[
					InstructorErrorCodes.INSTRUCTOR_CODE_NOT_FOUND
				],
				undefined,
				lang,
			);
		}

		this.logger.log(
			`Retrieved full profile for instructor with code: ${instructorCode} successfully`,
		);
		return instructor;
	}
}
