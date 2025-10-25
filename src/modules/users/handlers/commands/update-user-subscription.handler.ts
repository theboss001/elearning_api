import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { UpdateUserSubscriptionCommand } from '../../commands/update-user-subscription.command';
import { UserRepository } from '@repositories/user-repository';
import { UnitOfWorkService } from '@repositories/unit-of-work';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';

@CommandHandler(UpdateUserSubscriptionCommand)
export class UpdateUserSubscriptionHandler implements ICommandHandler<UpdateUserSubscriptionCommand, void> {
	private readonly logger = new Logger(UpdateUserSubscriptionHandler.name);

	constructor(
		private readonly userRepository: UserRepository,
		private readonly unitOfWork: UnitOfWorkService,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {}

	async execute(command: UpdateUserSubscriptionCommand): Promise<void> {
		const { userId, planId, status, startDate, endDate, lang } = command;

		// Validate required parameters
		if (!userId || !planId || !status || !startDate || !endDate) {
			this.logger.warn(`Missing required parameters: userId, planId, status, startDate, or endDate`);
			await this.exceptionService.BadRequestException(
				'user.subscriptionParamsRequired',
				'User ID, plan ID, status, start date, and end date are required',
				lang,
			);
		}

		this.logger.log(`Updating user subscription for ID: ${userId} to plan ${planId}`);

		try {
			await this.unitOfWork.executeInTransaction(async () => {
				// Check if user exists
				const existingUser = await this.userRepository.findById(userId);
				if (!existingUser) {
					this.logger.warn(`User with ID ${userId} not found`);
					await this.exceptionService.NotFoundException('user.notFound', `User with ID ${userId} does not exist`, lang);
				}
				await this.userRepository.updateSubscription(userId, planId, status, startDate, endDate);
				this.logger.log(`User subscription updated successfully for ID: ${userId}`);
			});
		} catch (error) {
			this.logger.error(`Error updating user subscription: ${error.message}`, error.stack);
			this.exceptionService.InternalServerErrorException(
				'error.internalServerError',
				`Failed to update subscription for user ID ${userId}`,
				lang,
			);
		}
	}
}
