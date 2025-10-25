import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { UpdateUserCommand } from '../../commands/update-user.command';
import { UserRepository } from '@repositories/user-repository';
import { UnitOfWorkService } from '@repositories/unit-of-work';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';
import { SubscriptionStatusEnum } from '@enums/entites-enums';

@CommandHandler(UpdateUserCommand)
export class UpdateUserHandler implements ICommandHandler<UpdateUserCommand, void> {
	private readonly logger = new Logger(UpdateUserHandler.name);

	constructor(
		private readonly userRepository: UserRepository,
		private readonly unitOfWork: UnitOfWorkService,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {}

	async execute(command: UpdateUserCommand): Promise<void> {
		const { userId, updateData, lang } = command;

		// Input validation
		if (!userId) {
			this.logger.warn(`Missing required parameter: userId`);
			await this.exceptionService.BadRequestException('user.idRequired', 'User ID is required', lang);
		}
		if (!updateData || (!updateData.user && !updateData.profile && !updateData.subscription && !updateData.learningStats)) {
			this.logger.warn(`Missing updateData or no updatable fields provided`);
			await this.exceptionService.BadRequestException('user.updateDataRequired', 'Update data is required', lang);
		}

		this.logger.log(`Updating user with ID: ${userId} and data: ${JSON.stringify(updateData)}`);

		try {
			await this.unitOfWork.executeInTransaction(async () => {
				// Check if user exists
				const existingUser = await this.userRepository.findById(userId);
				if (!existingUser) {
					this.logger.warn(`User with ID ${userId} not found`);
					await this.exceptionService.NotFoundException('user.notFound', `User with ID ${userId} does not exist`, lang);
				}

				// Check for email conflicts if email is being updated
				if (updateData.user?.email && updateData.user.email !== existingUser.email) {
					const emailExists = await this.userRepository.findByEmail(updateData.user.email);
					if (emailExists) {
						this.logger.warn(`Email ${updateData.user.email} already exists`);
						await this.exceptionService.ConflictException(
							'user.emailAlreadyExists',
							`Email ${updateData.user.email} already exists`,
							lang,
						);
					}
				}

				// Check for username conflicts if username is being updated
				if (updateData.user?.userName && updateData.user.userName !== existingUser.userName) {
					const usernameExists = await this.userRepository.findByUserName(updateData.user.userName);
					if (usernameExists) {
						this.logger.warn(`Username ${updateData.user.userName} already exists`);
						await this.exceptionService.ConflictException(
							'user.usernameAlreadyExists',
							`Username ${updateData.user.userName} already exists`,
							lang,
						);
					}
				}

				// Update user data if provided
				if (updateData.user) {
					await this.userRepository.updateById(userId, updateData.user);
					this.logger.log(`User data updated for ID: ${userId}`);
				}

				// Update profile if provided
				if (updateData.profile) {
					await this.userRepository.updateProfile(userId, updateData.profile);
					this.logger.log(`Profile updated for ID: ${userId}`);
				}

				// Update subscription if provided
				if (updateData.subscription) {
					await this.userRepository.updateSubscription(
						userId,
						updateData.subscription.subscriptionPlanId || '',
						updateData.subscription.subscriptionStatus || SubscriptionStatusEnum.ACTIVE,
						updateData.subscription.subscriptionStartDate,
						updateData.subscription.subscriptionEndDate,
					);
					this.logger.log(`Subscription updated for ID: ${userId}`);
				}

				// Update learning stats if provided
				if (updateData.learningStats) {
					await this.userRepository.updateLearningStats(userId, updateData.learningStats);
					this.logger.log(`Learning stats updated for ID: ${userId}`);
				}

				this.logger.log(`User updated successfully with ID: ${userId}`);
			});
		} catch (error) {
			this.logger.error(`Unexpected error in UpdateUserHandler: ${error.message}`, error.stack);
			await this.exceptionService.InternalServerErrorException('error.internalServerError', 'Error updating user', lang);
		}
	}
}
