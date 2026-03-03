import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Logger, NotFoundException} from '@nestjs/common';
import { GetInstructorFullProfileQuery } from '../../queries/get-instructor-full-profile.query';
import { InstructorsRepository } from '@repositories/instructors-repository';
import { InstructorProfileEntity } from '@entities/instructor-profile.entity';
import { InstructorErrorCodes, InstructorTranslationKeys } from '@utils/instructor-constants';

@QueryHandler(GetInstructorFullProfileQuery)
export class GetInstructorFullProfileHandler implements IQueryHandler<GetInstructorFullProfileQuery> {
	private readonly logger: Logger = new Logger(GetInstructorFullProfileHandler.name);

	constructor(
		private readonly instructorsRepository: InstructorsRepository,
	) {}

	async execute(query: GetInstructorFullProfileQuery): Promise<InstructorProfileEntity> {
		const { instructorCode, lang } = query;

		this.logger.log(`Retrieving full profile for instructor with code: ${instructorCode}`);
		const instructor =
			await this.instructorsRepository.getInstructorFullProfile(instructorCode);

		if (!instructor) {
			this.logger.warn(`Instructor with code ${instructorCode} not found`);
			throw new NotFoundException('Resource not found');
		}

		this.logger.log(
			`Retrieved full profile for instructor with code: ${instructorCode} successfully`,
		);
		return instructor;
	}
}
