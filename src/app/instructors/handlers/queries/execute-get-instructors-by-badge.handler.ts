import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Logger, InternalServerErrorException} from '@nestjs/common';
import { GetInstructorsByBadgeQuery } from '../../queries/get-instructors-by-badge.query';
import { InstructorsRepository } from '@repositories/instructors-repository';
import { InstructorProfileEntity } from '@entities/instructor-profile.entity';

@QueryHandler(GetInstructorsByBadgeQuery)
export class GetInstructorsByBadgeHandler implements IQueryHandler<GetInstructorsByBadgeQuery> {
	private readonly logger = new Logger(GetInstructorsByBadgeHandler.name);

	constructor(
		private readonly instructorsRepository: InstructorsRepository,
	) {}

	async execute(query: GetInstructorsByBadgeQuery): Promise<InstructorProfileEntity[]> {
		const { badgeId, lang } = query;

		this.logger.log(`Fetching instructors with badge: ${badgeId}`);

		try {
			const instructors = await this.instructorsRepository.getInstructorsWithBadge(badgeId);

			this.logger.log(`Found ${instructors.length} instructors with badge ${badgeId}`);

			return instructors;
		} catch (error) {
			this.logger.error(`Error fetching instructors by badge: ${error.message}`, error.stack);
			throw new InternalServerErrorException('An internal server error occurred');
			throw error;
		}
	}
}
