import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { GetInstructorByIdQuery } from '../../queries/get-instructor-by-id.query';
import { InstructorsRepository } from '@repositories/instructors-repository';
import { InstructorEntity } from '@entities/instructor.entity';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';
import { InstructorErrorCodes, InstructorTranslationKeys } from '@utils/instructor-constants';

@QueryHandler(GetInstructorByIdQuery)
export class GetInstructorByIdHandler implements IQueryHandler<GetInstructorByIdQuery> {
	private readonly logger: Logger = new Logger(GetInstructorByIdHandler.name);

	constructor(
		private readonly instructorsRepository: InstructorsRepository,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {}

	async execute(query: GetInstructorByIdQuery): Promise<InstructorEntity> {
		const { id, lang } = query;

		try {
			this.logger.log(`Retrieving instructor with ID: ${id}`);
			const instructor = await this.instructorsRepository.findById(id);

			if (!instructor) {
				this.logger.warn(`Instructor with ID ${id} not found`);
				await this.exceptionService.NotFoundException(
					InstructorTranslationKeys[
						InstructorErrorCodes.INSTRUCTOR_NOT_FOUND
					],
					undefined,
					lang,
				);
			}

			this.logger.log(`Retrieved instructor with ID: ${id} successfully`);
			return instructor;
		} catch (error) {
			this.logger.error(
				`Error retrieving instructor ${id}: ${error.message}`,
				error.stack,
			);
			await this.exceptionService.InternalServerErrorException(
				'common.error.internalServerError',
				`Failed to retrieve instructor with ID ${id}`,
				lang,
			);
			throw error;
		}
	}
}
