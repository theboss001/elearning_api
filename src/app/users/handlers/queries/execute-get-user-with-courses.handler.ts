import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import {
	Logger,
	InternalServerErrorException,
	BadRequestException,
	HttpException,
} from '@nestjs/common';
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

	constructor(private readonly userRepository: UserRepository) {}

	async execute(query: GetUserWithCoursesQuery): Promise<UserEntity | null> {
		const { userId, lang, authContext } = query;

		assertAdminAccess(authContext);

		// Input validation
		if (!userId) {
			this.logger.warn(`Missing required parameter: userId`);
			throw new BadRequestException('User ID is required');
		}

		this.logger.log(`Getting user with courses for ID: ${userId}`);

		try {
			const userWithCourses = await this.userRepository.getUserWithCourses(userId);
			this.logger.log(`Query success: userId=${userId}, found=${!!userWithCourses}`);
			return userWithCourses ?? null;
		} catch (error: unknown) {
			if (error instanceof HttpException) throw error;
			this.logger.error(
				`Unexpected error in GetUserWithCoursesHandler: ${error instanceof Error ? error.message : String(error)}`,
				error instanceof Error ? error.stack : undefined,
			);
			throw new InternalServerErrorException('Failed to get user with courses');
		}
	}
}
