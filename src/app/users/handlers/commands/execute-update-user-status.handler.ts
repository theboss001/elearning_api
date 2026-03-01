import { CommandHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { UpdateUserStatusCommand } from '../../commands/update-user-status.command';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';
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
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {
		super(unitOfWork);
	}

	async action(command: UpdateUserStatusCommand): Promise<void> {
		const { queryRunnerId, userId, status, lang, authContext } = command;

		assertAdminAccess(authContext, this.exceptionService, lang);
		this.logger.log(`Updating user status for ID: ${userId} to ${status}`);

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

		await userRepo.updateActivationStatus(userId, status);
		this.logger.log(`User status updated successfully for ID: ${userId}`);
	}
}
