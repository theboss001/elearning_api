import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { GetAllInstructorsQuery } from '../../queries/get-all-instructors.query';
import { InstructorsRepository } from '@repositories/instructors-repository';
import { InstructorProfileEntity } from '@entities/instructor-profile.entity';
import { PaginatedResult } from '@repositories/typeorm-repository';
import { isArray } from 'class-validator';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { Inject, Logger } from '@nestjs/common';
import { AppProvidersTokens } from '@utils/app-constants';

@QueryHandler(GetAllInstructorsQuery)
export class GetAllInstructorsHandler implements IQueryHandler<GetAllInstructorsQuery> {
	protected readonly logger: Logger = new Logger(GetAllInstructorsHandler.name);
	constructor(
		private readonly instructorsRepository: InstructorsRepository,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		protected readonly exceptionService: ExceptionsService,
	) {}

	async execute(
		query: GetAllInstructorsQuery,
	): Promise<InstructorProfileEntity[] | PaginatedResult<InstructorProfileEntity>> {
		const { filters, pagination, lang } = query;

		this.logger.log(
			`Executing GetAllInstructorsHandler with filters: ${JSON.stringify(filters)} and pagination: ${JSON.stringify(pagination)}`,
		);

		try {
			const instructors = await this.instructorsRepository.getAllInstructors(
				filters,
				pagination,
			);

			// Empty results are valid - return empty array or empty paginated result
			this.logger.log(
				`Found ${isArray(instructors) ? instructors.length : instructors.total} instructors.`,
			);
			return instructors;
		} catch (error) {
			this.logger.error(`Error fetching instructors: ${error.message}`, error.stack);
			this.exceptionService.InternalServerErrorException(
				'common.error.internalServerError',
				'Failed to fetch instructors',
				lang,
			);
			throw error; // This line won't be reached due to exception service throwing
		}
	}
}
