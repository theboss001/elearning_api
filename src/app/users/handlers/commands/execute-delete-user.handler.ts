import { CommandHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { DeleteUserCommand } from '../../commands/delete-user.command';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';
import { assertAdminAccess } from '@utils/auth/authorization.util';
import { ApplicationCommandHandler } from '@common/commands/application-command';
import { UnitOfWork } from '@repositories/unit-of-work';

@CommandHandler(DeleteUserCommand)
export class DeleteUserHandler extends ApplicationCommandHandler<DeleteUserCommand, void> {
	private readonly logger = new Logger(DeleteUserHandler.name);

	constructor(
		unitOfWork: UnitOfWork,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {
		super(unitOfWork);
	}

	async action(command: DeleteUserCommand): Promise<void> {
		const { queryRunnerId, userId, lang, authContext } = command;

		assertAdminAccess(authContext, this.exceptionService, lang);

		this.logger.log(`Deleting user with ID: ${userId}`);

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

		await userRepo.softDeleteById(userId);
		this.logger.log(`User deleted successfully with ID: ${userId}`);
	}
}
