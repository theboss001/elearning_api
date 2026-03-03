import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Logger, NotFoundException} from '@nestjs/common';
import { GetInstructorFollowersQuery } from '../../queries/get-instructor-followers.query';
import { InstructorsRepository } from '@repositories/instructors-repository';
import { InstructorErrorCodes, InstructorTranslationKeys } from '@utils/instructor-constants';
import { UserEntity } from '@entities/user.entity';

@QueryHandler(GetInstructorFollowersQuery)
export class GetInstructorFollowersHandler implements IQueryHandler<GetInstructorFollowersQuery> {
	private readonly logger = new Logger(GetInstructorFollowersHandler.name);

	constructor(
		private readonly instructorsRepository: InstructorsRepository,
	) {}

	async execute(query: GetInstructorFollowersQuery): Promise<UserEntity[]> {
		const { instructorId, lang } = query;

		this.logger.log(`Fetching followers for instructor: ${instructorId}`);

		const instructor =
			await this.instructorsRepository.getInstructorWithFollowers(instructorId);

		if (!instructor) {
			this.logger.warn(`Instructor ${instructorId} not found`);
			throw new NotFoundException('Resource not found');
		}

		this.logger.log(
			`Found ${instructor.followers?.length || 0} followers for instructor ${instructorId}`,
		);
		return instructor.followers || [];
	}
}
