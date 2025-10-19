import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { SearchInstructorsQuery } from '../../queries/search-instructors.query';
import { InstructorsRepository } from '@repositories/instructors-repository';
import { InstructorEntity } from '@entities/instructor.entity';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';
import { InstructorErrorCodes, InstructorTranslationKeys } from '@utils/instructor-constants';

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
			await this.exceptionService.BadRequestException('Search term cannot be empty', null, lang);
		}

		this.logger.log(`Searching instructors with term: ${searchTerm}, limit: ${limit}`);
		const instructors = await this.instructorsRepository.searchInstructors(searchTerm, limit);

		if (instructors.length === 0) {
			this.logger.error(`No instructors found matching search term: ${searchTerm}`);
			await this.exceptionService.NotFoundException(
				InstructorTranslationKeys[InstructorErrorCodes.NO_INSTRUCTORS_FOUND],
				null,
				lang,
			);
		}
		this.logger.log(`Found ${instructors.length} instructors matching term: ${searchTerm}`);
		return instructors;
	}
}
