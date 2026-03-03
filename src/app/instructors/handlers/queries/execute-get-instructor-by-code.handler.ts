import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Logger, InternalServerErrorException, NotFoundException} from '@nestjs/common';
import { GetInstructorByCodeQuery } from '../../queries/get-instructor-by-code.query';
import { InstructorsRepository } from '@repositories/instructors-repository';
import { InstructorProfileEntity } from '@entities/instructor-profile.entity';
import { InstructorErrorCodes, InstructorTranslationKeys } from '@utils/instructor-constants';

@QueryHandler(GetInstructorByCodeQuery)
export class GetInstructorByCodeHandler implements IQueryHandler<GetInstructorByCodeQuery> {
	private readonly logger: Logger = new Logger(GetInstructorByCodeHandler.name);

	constructor(
		private readonly instructorsRepository: InstructorsRepository,
	) {}

	async execute(query: GetInstructorByCodeQuery): Promise<InstructorProfileEntity> {
		const { instructorCode, lang } = query;

		try {
			this.logger.log(`Retrieving instructor with code: ${instructorCode}`);
			const instructor = await this.instructorsRepository.getInstructorByCode(instructorCode);

			if (!instructor) {
				this.logger.warn(`Instructor with code ${instructorCode} not found`);
				throw new NotFoundException('Resource not found');
			}

			this.logger.log(`Retrieved instructor with code: ${instructorCode} successfully`);
			return instructor;
		} catch (error) {
			this.logger.error(
				`Error retrieving instructor with code ${instructorCode}: ${error.message}`,
				error.stack,
			);
			throw new InternalServerErrorException('An internal server error occurred');
			throw error;
		}
	}
}
