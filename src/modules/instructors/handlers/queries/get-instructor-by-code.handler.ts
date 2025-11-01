import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { GetInstructorByCodeQuery } from '../../queries/get-instructor-by-code.query';
import { InstructorsRepository } from '@repositories/instructors-repository';
import { InstructorEntity } from '@entities/instructor.entity';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';
import { InstructorErrorCodes, InstructorTranslationKeys } from '@utils/instructor-constants';

@QueryHandler(GetInstructorByCodeQuery)
export class GetInstructorByCodeHandler implements IQueryHandler<GetInstructorByCodeQuery> {
	private readonly logger: Logger = new Logger(GetInstructorByCodeHandler.name);

	constructor(
		private readonly instructorsRepository: InstructorsRepository,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {}

	async execute(query: GetInstructorByCodeQuery): Promise<InstructorEntity> {
		const { instructorCode, lang } = query;

		try {
			this.logger.log(`Retrieving instructor with code: ${instructorCode}`);
			const instructor =
				await this.instructorsRepository.getInstructorByCode(
					instructorCode,
				);

			if (!instructor) {
				this.logger.warn(
					`Instructor with code ${instructorCode} not found`,
				);
				await this.exceptionService.NotFoundException(
					InstructorTranslationKeys[
						InstructorErrorCodes.INSTRUCTOR_CODE_NOT_FOUND
					],
					undefined,
					lang,
				);
			}

			this.logger.log(
				`Retrieved instructor with code: ${instructorCode} successfully`,
			);
			return instructor;
		} catch (error) {
			this.logger.error(
				`Error retrieving instructor with code ${instructorCode}: ${error.message}`,
				error.stack,
			);
			await this.exceptionService.InternalServerErrorException(
				'common.error.internalServerError',
				`Failed to retrieve instructor with code ${instructorCode}`,
				lang,
			);
			throw error;
		}
	}
}
