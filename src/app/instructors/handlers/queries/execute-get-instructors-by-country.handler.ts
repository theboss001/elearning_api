import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { GetInstructorsByCountryQuery } from '../../queries/get-instructors-by-country.query';
import { InstructorsRepository } from '@repositories/instructors-repository';
import { InstructorProfileEntity } from '@entities/instructor-profile.entity';
import { PaginatedResult } from '@repositories/typeorm-repository';

@QueryHandler(GetInstructorsByCountryQuery)
export class GetInstructorsByCountryHandler implements IQueryHandler<GetInstructorsByCountryQuery> {
	constructor(private readonly instructorsRepository: InstructorsRepository) {}

	async execute(
		query: GetInstructorsByCountryQuery,
	): Promise<InstructorProfileEntity[] | PaginatedResult<InstructorProfileEntity>> {
		const { countryId, pagination } = query;
		return await this.instructorsRepository.getInstructorsByCountry(countryId, pagination);
	}
}
