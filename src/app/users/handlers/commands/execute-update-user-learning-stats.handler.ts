import { CommandHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { UpdateUserLearningStatsCommand } from '../../commands/update-user-learning-stats.command';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';
import { assertAdminAccess } from '@utils/auth/authorization.util';
import { ApplicationCommandHandler } from '@common/commands/application-command';
import { UnitOfWork } from '@repositories/unit-of-work';

@CommandHandler(UpdateUserLearningStatsCommand)
export class UpdateUserLearningStatsHandler extends ApplicationCommandHandler<
	UpdateUserLearningStatsCommand,
	void
> {
	private readonly logger = new Logger(UpdateUserLearningStatsHandler.name);

	constructor(
		unitOfWork: UnitOfWork,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {
		super(unitOfWork);
	}

	async action(command: UpdateUserLearningStatsCommand): Promise<void> {
		const { queryRunnerId, userId, stats, lang, authContext } = command;

		assertAdminAccess(authContext, this.exceptionService, lang);
		this.logger.log(`Updating user learning stats for ID: ${userId}`);

		const userRepo = this.unitOfWork.getUsersRepository(queryRunnerId);
		const existingUser = await userRepo.findById(userId);
		if (!existingUser) {
			this.logger.warn(`User with ID ${userId} not found`);
			this.exceptionService.NotFoundException(
				'user.notFound',
				`User with ID ${userId} does not exist`,
				lang,
			);
		}

		await userRepo.updateLearningStats(userId, stats);
		this.logger.log(`User learning stats updated successfully for ID: ${userId}`);
	}
}
