import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Logger, InternalServerErrorException} from '@nestjs/common';
import { GetInstructorsByLanguageQuery } from '../../queries/get-instructors-by-language.query';
import { InstructorsRepository } from '@repositories/instructors-repository';
import { InstructorProfileEntity } from '@entities/instructor-profile.entity';
import { PaginatedResult } from '@repositories/typeorm-repository';

@QueryHandler(GetInstructorsByLanguageQuery)
export class GetInstructorsByLanguageHandler implements IQueryHandler<GetInstructorsByLanguageQuery> {
	private readonly logger = new Logger(GetInstructorsByLanguageHandler.name);

	constructor(
		private readonly instructorsRepository: InstructorsRepository,
	) {}

	async execute(
		query: GetInstructorsByLanguageQuery,
	): Promise<InstructorProfileEntity[] | PaginatedResult<InstructorProfileEntity>> {
		const { languageId, pagination, lang } = query;

		this.logger.log(`Fetching instructors for language: ${languageId}`);

		try {
			const instructors = await this.instructorsRepository.getInstructorsByLanguage(
				languageId,
				pagination,
			);

			const count = Array.isArray(instructors) ? instructors.length : instructors.total;
			this.logger.log(`Found ${count} instructors for language ${languageId}`);

			return instructors;
		} catch (error) {
			this.logger.error(
				`Error fetching instructors by language: ${error.message}`,
				error.stack,
			);
			throw new InternalServerErrorException('An internal server error occurred');
			throw error;
		}
	}
}
