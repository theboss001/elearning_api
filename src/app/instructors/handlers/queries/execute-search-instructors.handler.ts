import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Logger, InternalServerErrorException, BadRequestException } from '@nestjs/common';
import { SearchInstructorsQuery } from '../../queries/search-instructors.query';
import { InstructorsRepository } from '@repositories/instructors-repository';
import { InstructorProfileEntity } from '@entities/instructor-profile.entity';

@QueryHandler(SearchInstructorsQuery)
export class SearchInstructorsHandler implements IQueryHandler<SearchInstructorsQuery> {
	private readonly logger: Logger = new Logger(SearchInstructorsHandler.name);

	constructor(private readonly instructorsRepository: InstructorsRepository) {}

	async execute(query: SearchInstructorsQuery): Promise<InstructorProfileEntity[]> {
		const { searchTerm, limit } = query;

		if (!searchTerm) {
			this.logger.error(`Search term is empty`);
			throw new BadRequestException('Search term is required');
		}

		try {
			this.logger.log(`Searching instructors with term: ${searchTerm}, limit: ${limit}`);
			const instructors = await this.instructorsRepository.searchInstructors(
				searchTerm,
				limit,
			);

			// Empty results are valid - return empty array, don't throw error
			this.logger.log(`Found ${instructors.length} instructors matching term: ${searchTerm}`);
			return instructors;
		} catch (error) {
			this.logger.error(`Error searching instructors: ${error.message}`, error.stack);
			throw new InternalServerErrorException('Failed to search instructors');
		}
	}
}
