import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { GetFeaturedInstructorsQuery } from '../../queries/get-featured-instructors.query';
import { InstructorsRepository } from '@repositories/instructors-repository';
import { InstructorProfileEntity } from '@entities/instructor-profile.entity';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';
import { InstructorErrorCodes, InstructorTranslationKeys } from '@utils/instructor-constants';

@QueryHandler(GetFeaturedInstructorsQuery)
export class GetFeaturedInstructorsHandler implements IQueryHandler<GetFeaturedInstructorsQuery> {
	protected readonly logger: Logger = new Logger(GetFeaturedInstructorsHandler.name);
	constructor(
		private readonly instructorsRepository: InstructorsRepository,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {}

	async execute(query: GetFeaturedInstructorsQuery): Promise<InstructorProfileEntity[]> {
		const limit = query.pagination?.limit || 10;
		const lang = query.lang;

		this.logger.log(`Fetching featured instructors with limit: ${limit}`);
		const featuredInstructors = await this.instructorsRepository.getFeaturedInstructors(limit);
		if (!featuredInstructors || featuredInstructors.length === 0) {
			this.logger.warn(`No featured instructors found`);
			this.exceptionService.NotFoundException(
				InstructorTranslationKeys[InstructorErrorCodes.NO_INSTRUCTORS_FOUND],
				null,
				lang,
			);
		}
		this.logger.log(`Found ${featuredInstructors.length} featured instructors`);
		return featuredInstructors;
	}
}
