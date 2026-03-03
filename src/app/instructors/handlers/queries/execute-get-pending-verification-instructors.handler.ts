import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { GetPendingVerificationInstructorsQuery } from '../../queries/get-pending-verification-instructors.query';
import { InstructorsRepository } from '@repositories/instructors-repository';
import { InstructorProfileEntity } from '@entities/instructor-profile.entity';
import { Logger, NotFoundException } from '@nestjs/common';
import { InstructorErrorCodes, InstructorTranslationKeys } from '@utils/instructor-constants';

@QueryHandler(GetPendingVerificationInstructorsQuery)
export class GetPendingVerificationInstructorsHandler implements IQueryHandler<GetPendingVerificationInstructorsQuery> {
	private readonly logger = new Logger(GetPendingVerificationInstructorsHandler.name);
	constructor(private readonly instructorsRepository: InstructorsRepository) {}

	async execute(
		command: GetPendingVerificationInstructorsQuery,
	): Promise<InstructorProfileEntity[]> {
		this.logger.log(`Fetching pending verification instructors.`);
		const instructors = await this.instructorsRepository.getPendingVerificationInstructors();

		if (instructors.length === 0) {
			this.logger.warn('No pending verification instructors found');
			throw new NotFoundException(
				InstructorTranslationKeys[InstructorErrorCodes.NO_INSTRUCTORS_FOUND],
			);
		}
		this.logger.log(`Found ${instructors.length} pending verification instructors`);
		return instructors;
	}
}
