import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { GetUserWithCoursesQuery } from '../../queries/get-user-with-courses.query';
import { UserRepository } from '@repositories/user-repository';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';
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
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {}

	async execute(query: GetUserWithCoursesQuery): Promise<UserEntity | null> {
		const { userId, lang, authContext } = query;

		assertAdminAccess(authContext, this.exceptionService, lang);

		// Input validation
		if (!userId) {
			this.logger.warn(`Missing required parameter: userId`);
			this.exceptionService.BadRequestException(
				'user.idRequired',
				'Missing required user ID',
				lang,
			);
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
			this.exceptionService.InternalServerErrorException(
				'common.error.internalServerError',
				`Failed to retrieve user with courses for ID ${userId}`,
				lang,
			);
		}
	}
}
