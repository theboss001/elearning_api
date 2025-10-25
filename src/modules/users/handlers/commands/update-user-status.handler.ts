import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { UpdateUserStatusCommand } from '../../commands/update-user-status.command';
import { UserRepository } from '@repositories/user-repository';
import { UnitOfWorkService } from '@repositories/unit-of-work';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';

@CommandHandler(UpdateUserStatusCommand)
export class UpdateUserStatusHandler implements ICommandHandler<UpdateUserStatusCommand, void> {
	private readonly logger = new Logger(UpdateUserStatusHandler.name);

	constructor(
		private readonly userRepository: UserRepository,
		private readonly unitOfWork: UnitOfWorkService,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {}

	async execute(command: UpdateUserStatusCommand): Promise<void> {
		const { userId, status, lang } = command;

		if (!userId || !status) {
			this.logger.warn(`Missing required parameters: userId or status`);
			await this.exceptionService.BadRequestException('user.idAndStatusRequired', 'User ID and status are required', lang);
			return;
		}
		this.logger.log(`Updating user status for ID: ${userId} to ${status}`);

		try {
			await this.unitOfWork.executeInTransaction(async () => {
				// Check if user exists
				const existingUser = await this.userRepository.findById(userId);
				if (!existingUser) {
					this.logger.warn(`User with ID ${userId} not found`);
					await this.exceptionService.NotFoundException('user.notFound', `User with ID ${userId} does not exist`, lang);
				}

				await this.userRepository.updateActivationStatus(userId, status);
				this.logger.log(`User status updated successfully for ID: ${userId}`);
			});
		} catch (error) {
			this.logger.error(`Error updating user status: ${error.message}`, error.stack);
			await this.exceptionService.InternalServerErrorException(
				'error.internalServerError',
				`Failed to update status for user ID ${userId}`,
				lang,
			);
		}
	}
}
