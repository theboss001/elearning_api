import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { GetPendingVerificationInstructorsQuery } from '../../queries/get-pending-verification-instructors.query';
import { InstructorsRepository } from '@repositories/instructors-repository';
import { InstructorProfileEntity } from '@entities/instructor-profile.entity';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { Inject, Logger } from '@nestjs/common';
import { AppProvidersTokens } from '@utils/app-constants';
import { InstructorErrorCodes, InstructorTranslationKeys } from '@utils/instructor-constants';

@QueryHandler(GetPendingVerificationInstructorsQuery)
export class GetPendingVerificationInstructorsHandler implements IQueryHandler<GetPendingVerificationInstructorsQuery> {
	private readonly logger = new Logger(GetPendingVerificationInstructorsHandler.name);
	constructor(
		private readonly instructorsRepository: InstructorsRepository,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {}

	async execute(
		command: GetPendingVerificationInstructorsQuery,
	): Promise<InstructorProfileEntity[]> {
		const { lang } = command;
		this.logger.log(`Fetching pending verification instructors.`);
		const instructors = await this.instructorsRepository.getPendingVerificationInstructors();

		if (instructors.length === 0) {
			this.logger.warn('No pending verification instructors found');
			this.exceptionService.NotFoundException(
				InstructorTranslationKeys[InstructorErrorCodes.NO_INSTRUCTORS_FOUND],
				null,
				lang,
			);
		}
		this.logger.log(`Found ${instructors.length} pending verification instructors`);
		return instructors;
	}
}
