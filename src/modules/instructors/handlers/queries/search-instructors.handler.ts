import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { SearchInstructorsQuery } from '../../queries/search-instructors.query';
import { InstructorsRepository } from '@repositories/instructors-repository';
import { InstructorEntity } from '@entities/instructor.entity';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';

@QueryHandler(SearchInstructorsQuery)
export class SearchInstructorsHandler implements IQueryHandler<SearchInstructorsQuery> {
	private readonly logger: Logger = new Logger(SearchInstructorsHandler.name);

	constructor(
		private readonly instructorsRepository: InstructorsRepository,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		protected readonly exceptionService: ExceptionsService,
	) {}

	async execute(query: SearchInstructorsQuery): Promise<InstructorEntity[]> {
		const { searchTerm, limit, lang } = query;

		if (!searchTerm) {
			this.logger.error(`Search term is empty`);
			await this.exceptionService.BadRequestException(
				'common.validation.searchTermRequired',
				'Search term cannot be empty',
				lang,
			);
		}

		try {
			this.logger.log(
				`Searching instructors with term: ${searchTerm}, limit: ${limit}`,
			);
			const instructors = await this.instructorsRepository.searchInstructors(
				searchTerm,
				limit,
			);

			// Empty results are valid - return empty array, don't throw error
			this.logger.log(
				`Found ${instructors.length} instructors matching term: ${searchTerm}`,
			);
			return instructors;
		} catch (error) {
			this.logger.error(
				`Error searching instructors: ${error.message}`,
				error.stack,
			);
			await this.exceptionService.InternalServerErrorException(
				'common.error.internalServerError',
				'Failed to search instructors',
				lang,
			);
			throw error;
		}
	}
}
