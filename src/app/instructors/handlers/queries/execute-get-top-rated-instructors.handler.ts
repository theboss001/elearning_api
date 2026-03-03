import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { GetTopRatedInstructorsQuery } from '../../queries/get-top-rated-instructors.query';
import { InstructorsRepository } from '@repositories/instructors-repository';
import { InstructorProfileEntity } from '@entities/instructor-profile.entity';
import { Logger, NotFoundException} from '@nestjs/common';
import { InstructorErrorCodes, InstructorTranslationKeys } from '@utils/instructor-constants';

@QueryHandler(GetTopRatedInstructorsQuery)
export class GetTopRatedInstructorsHandler implements IQueryHandler<GetTopRatedInstructorsQuery> {
	private readonly logger = new Logger(GetTopRatedInstructorsHandler.name);
	constructor(
		private readonly instructorsRepository: InstructorsRepository,
	) {}

	async execute(query: GetTopRatedInstructorsQuery): Promise<InstructorProfileEntity[]> {
		const limit = query.pagination?.limit || 10;
		this.logger.log(`Fetching top-rated instructors with limit: ${limit}`);
		const instructors = await this.instructorsRepository.getTopRatedInstructors(limit);
		if (!instructors || instructors.length === 0) {
			this.logger.warn(`No top-rated instructors found`);
			throw new NotFoundException('Resource not found');
		}

		this.logger.log(`Found ${instructors.length} top-rated instructors`);
		return instructors;
	}
}
