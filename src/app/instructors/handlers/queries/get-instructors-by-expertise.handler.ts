import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { GetInstructorsByExpertiseQuery } from '../../queries/get-instructors-by-expertise.query';
import { InstructorsRepository } from '@repositories/instructors-repository';
import { InstructorProfileEntity } from '@entities/instructor-profile.entity';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';

@QueryHandler(GetInstructorsByExpertiseQuery)
export class GetInstructorsByExpertiseHandler
	implements IQueryHandler<GetInstructorsByExpertiseQuery>
{
	private readonly logger = new Logger(GetInstructorsByExpertiseHandler.name);

	constructor(
		private readonly instructorsRepository: InstructorsRepository,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {}

	async execute(query: GetInstructorsByExpertiseQuery): Promise<InstructorProfileEntity[]> {
		const { expertiseArea, lang } = query;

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
			this.exceptionService.InternalServerErrorException(
				'common.error.internalServerError',
				'Failed to fetch instructors by expertise',
				lang,
			);
			throw error;
		}
	}
}
