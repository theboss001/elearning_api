import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { GetAllInstructorsQuery } from '../../queries/get-all-instructors.query';
import { InstructorsRepository } from '@repositories/instructors-repository';
import { InstructorProfileEntity } from '@entities/instructor-profile.entity';
import { PaginatedResult } from '@repositories/typeorm-repository';
import { isArray } from 'class-validator';
import { InternalServerErrorException, Logger } from '@nestjs/common';

@QueryHandler(GetAllInstructorsQuery)
export class GetAllInstructorsHandler implements IQueryHandler<GetAllInstructorsQuery> {
	protected readonly logger: Logger = new Logger(GetAllInstructorsHandler.name);
	constructor(private readonly instructorsRepository: InstructorsRepository) {}

	async execute(
		query: GetAllInstructorsQuery,
	): Promise<InstructorProfileEntity[] | PaginatedResult<InstructorProfileEntity>> {
		const { filters, pagination } = query;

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
			throw new InternalServerErrorException('Failed to fetch instructors');
		}
	}
}
