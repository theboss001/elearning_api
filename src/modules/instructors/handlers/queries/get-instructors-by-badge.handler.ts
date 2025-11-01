import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { GetInstructorsByBadgeQuery } from '../../queries/get-instructors-by-badge.query';
import { InstructorsRepository } from '@repositories/instructors-repository';
import { InstructorEntity } from '@entities/instructor.entity';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';

@QueryHandler(GetInstructorsByBadgeQuery)
export class GetInstructorsByBadgeHandler implements IQueryHandler<GetInstructorsByBadgeQuery> {
	private readonly logger = new Logger(GetInstructorsByBadgeHandler.name);

	constructor(
		private readonly instructorsRepository: InstructorsRepository,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {}

	async execute(query: GetInstructorsByBadgeQuery): Promise<InstructorEntity[]> {
		const { badgeId, lang } = query;

		this.logger.log(`Fetching instructors with badge: ${badgeId}`);

		try {
			const instructors =
				await this.instructorsRepository.getInstructorsWithBadge(badgeId);

			this.logger.log(
				`Found ${instructors.length} instructors with badge ${badgeId}`,
			);

			return instructors;
		} catch (error) {
			this.logger.error(
				`Error fetching instructors by badge: ${error.message}`,
				error.stack,
			);
			await this.exceptionService.InternalServerErrorException(
				'common.error.internalServerError',
				'Failed to fetch instructors by badge',
				lang,
			);
			throw error;
		}
	}
}
