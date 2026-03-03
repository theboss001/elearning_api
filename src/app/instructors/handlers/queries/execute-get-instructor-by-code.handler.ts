import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import {
	Logger,
	InternalServerErrorException,
	NotFoundException,
	HttpException,
} from '@nestjs/common';
import { GetInstructorByCodeQuery } from '../../queries/get-instructor-by-code.query';
import { InstructorsRepository } from '@repositories/instructors-repository';
import { InstructorProfileEntity } from '@entities/instructor-profile.entity';

@QueryHandler(GetInstructorByCodeQuery)
export class GetInstructorByCodeHandler implements IQueryHandler<GetInstructorByCodeQuery> {
	private readonly logger: Logger = new Logger(GetInstructorByCodeHandler.name);

	constructor(private readonly instructorsRepository: InstructorsRepository) {}

	async execute(query: GetInstructorByCodeQuery): Promise<InstructorProfileEntity> {
		const { instructorCode } = query;

		try {
			this.logger.log(`Retrieving instructor with code: ${instructorCode}`);
			const instructor = await this.instructorsRepository.getInstructorByCode(instructorCode);

			if (!instructor) {
				this.logger.warn(`Instructor with code ${instructorCode} not found`);
				throw new NotFoundException('Instructor not found');
			}

			this.logger.log(`Retrieved instructor with code: ${instructorCode} successfully`);
			return instructor;
		} catch (error: unknown) {
			if (error instanceof HttpException) throw error;
			this.logger.error(
				`Error retrieving instructor with code ${instructorCode}: ${error instanceof Error ? error.message : String(error)}`,
				error instanceof Error ? error.stack : undefined,
			);
			throw new InternalServerErrorException('Failed to retrieve instructor');
		}
	}
}
