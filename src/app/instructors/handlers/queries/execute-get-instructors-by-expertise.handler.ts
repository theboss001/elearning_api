import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Logger, InternalServerErrorException } from '@nestjs/common';
import { GetInstructorsByExpertiseQuery } from '../../queries/get-instructors-by-expertise.query';
import { InstructorsRepository } from '@repositories/instructors-repository';
import { InstructorProfileEntity } from '@entities/instructor-profile.entity';

@QueryHandler(GetInstructorsByExpertiseQuery)
export class GetInstructorsByExpertiseHandler implements IQueryHandler<GetInstructorsByExpertiseQuery> {
	private readonly logger = new Logger(GetInstructorsByExpertiseHandler.name);

	constructor(private readonly instructorsRepository: InstructorsRepository) {}

	async execute(query: GetInstructorsByExpertiseQuery): Promise<InstructorProfileEntity[]> {
		const { expertiseArea } = query;

		this.logger.log(`Fetching instructors with expertise: ${expertiseArea}`);

		try {
			const instructors =
				await this.instructorsRepository.getInstructorsByExpertise(expertiseArea);

			this.logger.log(
				`Found ${instructors.length} instructors with expertise ${expertiseArea}`,
			);

			return instructors;
		} catch (error) {
			this.logger.error(
				`Error fetching instructors by expertise: ${error.message}`,
				error.stack,
			);
			throw new InternalServerErrorException('Failed to fetch instructors by expertise');
		}
	}
}
