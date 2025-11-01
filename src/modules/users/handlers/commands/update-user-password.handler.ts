import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { UpdateUserPasswordCommand } from '../../commands/update-user-password.command';
import { UserRepository } from '@repositories/user-repository';
import { UnitOfWorkService } from '@repositories/unit-of-work';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';

@CommandHandler(UpdateUserPasswordCommand)
export class UpdateUserPasswordHandler implements ICommandHandler<UpdateUserPasswordCommand, void> {
	private readonly logger = new Logger(UpdateUserPasswordHandler.name);

	constructor(
		private readonly userRepository: UserRepository,
		private readonly unitOfWork: UnitOfWorkService,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {}

	async execute(command: UpdateUserPasswordCommand): Promise<void> {
		const { userId, newPassword, lang } = command;

		this.logger.log(`Updating user password for ID: ${userId}`);

		try {
			await this.unitOfWork.executeInTransaction(async () => {
				// Check if user exists
				const existingUser = await this.userRepository.findById(userId);
				if (!existingUser) {
					this.logger.warn(`User with ID ${userId} not found`);
					await this.exceptionService.NotFoundException(
						'user.notFound',
						`User with ID ${userId} does not exist`,
						lang,
					);
				}

				await this.userRepository.updatePassword(userId, newPassword);
				this.logger.log(
					`User password updated successfully for ID: ${userId}`,
				);
			});
		} catch (error) {
			this.logger.error(
				`Unexpected error in UpdateUserPasswordHandler: ${error.message}`,
				error.stack,
			);
			await this.exceptionService.InternalServerErrorException(
				'error.internalServerError',
				'Error updating user password',
				lang,
			);
		}
	}
}
