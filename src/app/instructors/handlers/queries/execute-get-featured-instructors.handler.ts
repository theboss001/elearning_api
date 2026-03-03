import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Logger, NotFoundException} from '@nestjs/common';
import { GetFeaturedInstructorsQuery } from '../../queries/get-featured-instructors.query';
import { InstructorsRepository } from '@repositories/instructors-repository';
import { InstructorProfileEntity } from '@entities/instructor-profile.entity';
import { InstructorErrorCodes, InstructorTranslationKeys } from '@utils/instructor-constants';

@QueryHandler(GetFeaturedInstructorsQuery)
export class GetFeaturedInstructorsHandler implements IQueryHandler<GetFeaturedInstructorsQuery> {
	protected readonly logger: Logger = new Logger(GetFeaturedInstructorsHandler.name);
	constructor(
		private readonly instructorsRepository: InstructorsRepository,
	) {}

	async execute(query: GetFeaturedInstructorsQuery): Promise<InstructorProfileEntity[]> {
		const limit = query.pagination?.limit || 10;
		const lang = query.lang;

		this.logger.log(`Fetching featured instructors with limit: ${limit}`);
		const featuredInstructors = await this.instructorsRepository.getFeaturedInstructors(limit);
		if (!featuredInstructors || featuredInstructors.length === 0) {
			this.logger.warn(`No featured instructors found`);
			throw new NotFoundException('Resource not found');
		}
		this.logger.log(`Found ${featuredInstructors.length} featured instructors`);
		return featuredInstructors;
	}
}
