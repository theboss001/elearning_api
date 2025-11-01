import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { GetInstructorsByCountryQuery } from '../../queries/get-instructors-by-country.query';
import { InstructorsRepository } from '@repositories/instructors-repository';
import { InstructorEntity } from '@entities/instructor.entity';
import { PaginatedResult } from '@repositories/typeorm-repository';

@QueryHandler(GetInstructorsByCountryQuery)
export class GetInstructorsByCountryHandler implements IQueryHandler<GetInstructorsByCountryQuery> {
	constructor(private readonly instructorsRepository: InstructorsRepository) {}

	async execute(
		query: GetInstructorsByCountryQuery,
	): Promise<InstructorEntity[] | PaginatedResult<InstructorEntity>> {
		const { countryId, pagination } = query;
		return await this.instructorsRepository.getInstructorsByCountry(
			countryId,
			pagination,
		);
	}
}
