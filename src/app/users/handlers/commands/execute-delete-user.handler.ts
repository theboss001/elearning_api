import { CommandHandler } from '@nestjs/cqrs';
import { Logger, NotFoundException} from '@nestjs/common';
import { DeleteUserCommand } from '../../commands/delete-user.command';
import { assertAdminAccess } from '@utils/auth/authorization.util';
import { ApplicationCommandHandler } from '@common/commands/application-command';
import { UnitOfWork } from '@repositories/unit-of-work';

@CommandHandler(DeleteUserCommand)
export class DeleteUserHandler extends ApplicationCommandHandler<DeleteUserCommand, void> {
	private readonly logger = new Logger(DeleteUserHandler.name);

	constructor(
		unitOfWork: UnitOfWork,
	) {
		super(unitOfWork);
	}

	async action(command: DeleteUserCommand): Promise<void> {
		const { queryRunnerId, userId, lang, authContext } = command;

		assertAdminAccess(authContext);

		this.logger.log(`Deleting user with ID: ${userId}`);

		const userRepo = this.unitOfWork.getUsersRepository(queryRunnerId);

		const existingUser = await userRepo.findById(userId);
		if (!existingUser) {
			this.logger.warn(`User with ID ${userId} not found`);
			throw new NotFoundException('Resource not found');
		}

		await userRepo.softDeleteById(userId);
		this.logger.log(`User deleted successfully with ID: ${userId}`);
	}
}
