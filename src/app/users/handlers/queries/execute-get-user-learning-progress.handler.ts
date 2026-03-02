import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { GetUserLearningProgressQuery } from '../../queries/get-user-learning-progress.query';
import { UserRepository } from '@repositories/user-repository';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';
import { assertAdminAccess } from '@utils/auth/authorization.util';
import { LearningProgress } from '@repositories/user-repository/user-repository.interface';

@QueryHandler(GetUserLearningProgressQuery)
export class GetUserLearningProgressHandler implements IQueryHandler<
	GetUserLearningProgressQuery,
	LearningProgress
> {
	private readonly logger = new Logger(GetUserLearningProgressHandler.name);

	constructor(
		private readonly userRepository: UserRepository,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {}

	async execute(query: GetUserLearningProgressQuery): Promise<LearningProgress> {
		const { userId, lang, authContext } = query;

		assertAdminAccess(authContext, this.exceptionService, lang);

		this.logger.log(`Getting learning progress for user ID: ${userId}`);

		try {
			// Check if user exists first
			const user = await this.userRepository.findById(userId);
			if (!user) {
				this.logger.warn(`User with ID ${userId} not found`);
				this.exceptionService.NotFoundException(
					'user.notFound',
					`User with ID ${userId} does not exist`,
					lang,
				);
			}

			const progress = await this.userRepository.getLearningProgress(userId);
			this.logger.log(`Retrieved learning progress for user ID: ${userId}`);
			return progress;
		} catch (error: any) {
			this.logger.error(
				`Error getting user learning progress: ${error.message}`,
				error.stack,
			);
			throw error;
		}
	}
}
