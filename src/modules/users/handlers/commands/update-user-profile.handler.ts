import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { UpdateUserProfileCommand } from '../../commands/update-user-profile.command';
import { UserRepository } from '@repositories/user-repository';
import { UnitOfWorkService } from '@repositories/unit-of-work';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';

@CommandHandler(UpdateUserProfileCommand)
export class UpdateUserProfileHandler implements ICommandHandler<UpdateUserProfileCommand, void> {
	private readonly logger = new Logger(UpdateUserProfileHandler.name);

	constructor(
		private readonly userRepository: UserRepository,
		private readonly unitOfWork: UnitOfWorkService,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {}

	async execute(command: UpdateUserProfileCommand): Promise<void> {
		const { userId, profileData, lang } = command;

		if (!userId || !profileData) {
			this.logger.warn(`Missing required parameters: userId or profileData`);
			await this.exceptionService.BadRequestException(
				'user.idAndProfileDataRequired',
				'User ID and profile data are required',
				lang,
			);
			return;
		}

		this.logger.log(`Updating user profile for ID: ${userId}`);

		try {
			await this.unitOfWork.executeInTransaction(async () => {
				// Check if user exists
				const existingUser = await this.userRepository.findById(userId);
				if (!existingUser) {
					this.logger.warn(`User with ID ${userId} not found`);
					await this.exceptionService.NotFoundException('user.notFound', `User with ID ${userId} does not exist`, lang);
				}

				await this.userRepository.updateProfile(userId, profileData);
				this.logger.log(`User profile updated successfully for ID: ${userId}`);
			});
		} catch (error) {
			this.logger.error(`Error updating user profile: ${error.message}`, error.stack);
			await this.exceptionService.InternalServerErrorException(
				'error.internalServerError',
				`Failed to update profile for user ID ${userId}`,
				lang,
			);
		}
	}
}
