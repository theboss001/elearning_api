import { CommandHandler } from '@nestjs/cqrs';
import { Logger, NotFoundException} from '@nestjs/common';
import { UpdateUserStatusCommand } from '../../commands/update-user-status.command';
import { assertAdminAccess } from '@utils/auth/authorization.util';
import { ApplicationCommandHandler } from '@common/commands/application-command';
import { UnitOfWork } from '@repositories/unit-of-work';

@CommandHandler(UpdateUserStatusCommand)
export class UpdateUserStatusHandler extends ApplicationCommandHandler<
	UpdateUserStatusCommand,
	void
> {
	private readonly logger = new Logger(UpdateUserStatusHandler.name);

	constructor(
		unitOfWork: UnitOfWork,
	) {
		super(unitOfWork);
	}

	async action(command: UpdateUserStatusCommand): Promise<void> {
		const { queryRunnerId, userId, status, lang, authContext } = command;

		assertAdminAccess(authContext);
		this.logger.log(`Updating user status for ID: ${userId} to ${status}`);

		const userRepo = this.unitOfWork.getUsersRepository(queryRunnerId);
		const existingUser = await userRepo.findById(userId);
		if (!existingUser) {
			this.logger.warn(`User with ID ${userId} not found`);
			throw new NotFoundException('Resource not found');
		}

		await userRepo.updateActivationStatus(userId, status);
		this.logger.log(`User status updated successfully for ID: ${userId}`);
	}
}
