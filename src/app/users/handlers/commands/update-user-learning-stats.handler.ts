import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { UpdateUserLearningStatsCommand } from '../../commands/update-user-learning-stats.command';
import { UserRepository } from '@repositories/user-repository';
import { UnitOfWorkService } from '@repositories/unit-of-work';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';
import { assertAdminAccess } from '@utils/auth/authorization.util';

@CommandHandler(UpdateUserLearningStatsCommand)
export class UpdateUserLearningStatsHandler
	implements ICommandHandler<UpdateUserLearningStatsCommand, void>
{
	private readonly logger = new Logger(UpdateUserLearningStatsHandler.name);

	constructor(
		private readonly userRepository: UserRepository,
		private readonly unitOfWork: UnitOfWorkService,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {}

	async execute(command: UpdateUserLearningStatsCommand): Promise<void> {
		const { userId, stats, lang, authContext } = command;

		assertAdminAccess(authContext, this.exceptionService, lang);

		this.logger.log(`Updating user learning stats for ID: ${userId}`);

		try {
			await this.unitOfWork.executeInTransaction(async () => {
				// Check if user exists
				const existingUser = await this.userRepository.findById(userId);
				if (!existingUser) {
					this.logger.warn(`User with ID ${userId} not found`);
					this.exceptionService.NotFoundException(
						'user.notFound',
						`User with ID ${userId} does not exist`,
						lang,
					);
				}

				await this.userRepository.updateLearningStats(userId, stats);
				this.logger.log(`User learning stats updated successfully for ID: ${userId}`);
			});
		} catch (error) {
			this.logger.error(`Error updating user learning stats: ${error.message}`, error.stack);
			throw error;
		}
	}
}
