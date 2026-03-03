import { CommandHandler } from '@nestjs/cqrs';
import { Logger, NotFoundException} from '@nestjs/common';
import { UpdateUserSubscriptionCommand } from '../../commands/update-user-subscription.command';
import { assertAdminAccess } from '@utils/auth/authorization.util';
import { ApplicationCommandHandler } from '@common/commands/application-command';
import { UnitOfWork } from '@repositories/unit-of-work';

@CommandHandler(UpdateUserSubscriptionCommand)
export class UpdateUserSubscriptionHandler extends ApplicationCommandHandler<
	UpdateUserSubscriptionCommand,
	void
> {
	private readonly logger = new Logger(UpdateUserSubscriptionHandler.name);

	constructor(
		unitOfWork: UnitOfWork,
	) {
		super(unitOfWork);
	}

	async action(command: UpdateUserSubscriptionCommand): Promise<void> {
		const { queryRunnerId, userId, planId, status, startDate, endDate, lang, authContext } =
			command;

		assertAdminAccess(authContext);
		this.logger.log(`Updating user subscription for ID: ${userId} to plan ${planId}`);

		const userRepo = this.unitOfWork.getUsersRepository(queryRunnerId);
		const existingUser = await userRepo.findById(userId);
		if (!existingUser) {
			this.logger.warn(`User with ID ${userId} not found`);
			throw new NotFoundException('Resource not found');
		}

		await userRepo.updateSubscription(userId, planId, status, startDate, endDate);
		this.logger.log(`User subscription updated successfully for ID: ${userId}`);
	}
}
