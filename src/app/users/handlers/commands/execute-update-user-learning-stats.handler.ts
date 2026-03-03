import { CommandHandler } from '@nestjs/cqrs';
import { Logger, NotFoundException} from '@nestjs/common';
import { UpdateUserLearningStatsCommand } from '../../commands/update-user-learning-stats.command';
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
	) {
		super(unitOfWork);
	}

	async action(command: UpdateUserLearningStatsCommand): Promise<void> {
		const { queryRunnerId, userId, stats, lang, authContext } = command;

		assertAdminAccess(authContext);
		this.logger.log(`Updating user learning stats for ID: ${userId}`);

		const userRepo = this.unitOfWork.getUsersRepository(queryRunnerId);
		const existingUser = await userRepo.findById(userId);
		if (!existingUser) {
			this.logger.warn(`User with ID ${userId} not found`);
			throw new NotFoundException('Resource not found');
		}

		await userRepo.updateLearningStats(userId, stats);
		this.logger.log(`User learning stats updated successfully for ID: ${userId}`);
	}
}
