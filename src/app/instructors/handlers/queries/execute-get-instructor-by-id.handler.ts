import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Logger, InternalServerErrorException, NotFoundException} from '@nestjs/common';
import { GetInstructorByIdQuery } from '../../queries/get-instructor-by-id.query';
import { InstructorsRepository } from '@repositories/instructors-repository';
import { InstructorProfileEntity } from '@entities/instructor-profile.entity';
import { InstructorErrorCodes, InstructorTranslationKeys } from '@utils/instructor-constants';

@QueryHandler(GetInstructorByIdQuery)
export class GetInstructorByIdHandler implements IQueryHandler<GetInstructorByIdQuery> {
	private readonly logger: Logger = new Logger(GetInstructorByIdHandler.name);

	constructor(
		private readonly instructorsRepository: InstructorsRepository,
	) {}

	async execute(query: GetInstructorByIdQuery): Promise<InstructorProfileEntity> {
		const { id, lang } = query;

		try {
			this.logger.log(`Retrieving instructor with ID: ${id}`);
			const instructor = await this.instructorsRepository.findById(id);

			if (!instructor) {
				this.logger.warn(`Instructor with ID ${id} not found`);
				throw new NotFoundException('Resource not found');
			}

			this.logger.log(`Retrieved instructor with ID: ${id} successfully`);
			return instructor;
		} catch (error) {
			this.logger.error(`Error retrieving instructor ${id}: ${error.message}`, error.stack);
			throw new InternalServerErrorException('An internal server error occurred');
			throw error;
		}
	}
}
