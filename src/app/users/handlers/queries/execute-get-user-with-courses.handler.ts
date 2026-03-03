import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Logger, InternalServerErrorException, BadRequestException} from '@nestjs/common';
import { GetUserWithCoursesQuery } from '../../queries/get-user-with-courses.query';
import { UserRepository } from '@repositories/user-repository';
import { assertAdminAccess } from '@utils/auth/authorization.util';
import { UserEntity } from '@entities/user.entity';

@QueryHandler(GetUserWithCoursesQuery)
export class GetUserWithCoursesHandler implements IQueryHandler<
	GetUserWithCoursesQuery,
	UserEntity | null
> {
	private readonly logger = new Logger(GetUserWithCoursesHandler.name);

	constructor(
		private readonly userRepository: UserRepository,
	) {}

	async execute(query: GetUserWithCoursesQuery): Promise<UserEntity | null> {
		const { userId, lang, authContext } = query;

		assertAdminAccess(authContext);

		// Input validation
		if (!userId) {
			this.logger.warn(`Missing required parameter: userId`);
			throw new BadRequestException('Bad request');
		}

		this.logger.log(`Getting user with courses for ID: ${userId}`);

		try {
			const userWithCourses = await this.userRepository.getUserWithCourses(userId);
			this.logger.log(`Query success: userId=${userId}, found=${!!userWithCourses}`);
			return userWithCourses ?? null;
		} catch (error: any) {
			this.logger.error(
				`Unexpected error in GetUserWithCoursesHandler: ${error.message}`,
				error.stack,
			);
			throw new InternalServerErrorException('An internal server error occurred');
		}
	}
}
