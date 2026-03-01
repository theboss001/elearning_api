import { CommandHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { UpdateUserPasswordCommand } from '../../commands/update-user-password.command';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';
import { ApplicationCommandHandler } from '@common/commands/application-command';
import { UnitOfWork } from '@repositories/unit-of-work';

@CommandHandler(UpdateUserPasswordCommand)
export class UpdateUserPasswordHandler extends ApplicationCommandHandler<
	UpdateUserPasswordCommand,
	void
> {
	private readonly logger = new Logger(UpdateUserPasswordHandler.name);

	constructor(
		unitOfWork: UnitOfWork,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {
		super(unitOfWork);
	}

	async action(command: UpdateUserPasswordCommand): Promise<void> {
		const { queryRunnerId, userId, newPassword, lang } = command;

		this.logger.log(`Updating user password for ID: ${userId}`);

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

		await userRepo.updatePassword(userId, newPassword);
		this.logger.log(`User password updated successfully for ID: ${userId}`);
	}
}
