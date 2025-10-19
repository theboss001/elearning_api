import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { GetInstructorStatisticsQuery } from '../../queries/get-instructor-statistics.query';
import { InstructorsRepository } from '@repositories/instructors-repository';
import { Inject, Logger } from '@nestjs/common';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';
import { InstructorErrorCodes, InstructorTranslationKeys } from '@utils/instructor-constants';

@QueryHandler(GetInstructorStatisticsQuery)
export class GetInstructorStatisticsHandler implements IQueryHandler<GetInstructorStatisticsQuery> {
	private readonly logger = new Logger(GetInstructorStatisticsHandler.name);

	constructor(
		private readonly instructorsRepository: InstructorsRepository,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {}

	async execute(query: GetInstructorStatisticsQuery): Promise<Record<string, unknown>> {
		const { lang } = query;

		this.logger.log(`Fetching instructor statistics.`);
		const stats = await this.instructorsRepository.getInstructorStatistics();
		if (!stats) {
			this.logger.warn(`No instructor statistics found.`);
			await this.exceptionService.NotFoundException(
				InstructorTranslationKeys[InstructorErrorCodes.INSTRUCTOR_NOT_FOUND],
				null,
				lang,
			);
		}
		return stats;
	}
}
