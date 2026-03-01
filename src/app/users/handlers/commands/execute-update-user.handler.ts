import { CommandHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { UpdateUserCommand } from '../../commands/update-user.command';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';
import { SubscriptionStatusEnum } from '@enums/entities-enums';
import { assertAdminAccess } from '@utils/auth/authorization.util';
import { ApplicationCommandHandler } from '@common/commands/application-command';
import { UnitOfWork } from '@repositories/unit-of-work';

@CommandHandler(UpdateUserCommand)
export class UpdateUserHandler extends ApplicationCommandHandler<UpdateUserCommand, void> {
	private readonly logger = new Logger(UpdateUserHandler.name);

	constructor(
		unitOfWork: UnitOfWork,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {
		super(unitOfWork);
	}

	async action(command: UpdateUserCommand): Promise<void> {
		const { queryRunnerId, userId, updateData, lang, authContext } = command;

		assertAdminAccess(authContext, this.exceptionService, lang);
		this.logger.log(`Updating user with ID: ${userId}`);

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

		if (updateData.user?.email && updateData.user.email !== existingUser.email) {
			const emailExists = await userRepo.findByEmail(updateData.user.email);
			if (emailExists) {
				this.exceptionService.ConflictException(
					'user.emailAlreadyExists',
					`Email ${updateData.user.email} already exists`,
					lang,
				);
			}
		}

		if (updateData.user?.userName && updateData.user.userName !== existingUser.userName) {
			const usernameExists = await userRepo.findByUserName(updateData.user.userName);
			if (usernameExists) {
				this.exceptionService.ConflictException(
					'user.usernameAlreadyExists',
					`Username ${updateData.user.userName} already exists`,
					lang,
				);
			}
		}

		if (updateData.user) {
			await userRepo.updateById(userId, updateData.user);
		}

		if (updateData.profile) {
			await userRepo.updateProfile(userId, updateData.profile);
		}

		if (updateData.subscription) {
			await userRepo.updateSubscription(
				userId,
				updateData.subscription.subscriptionPlanId || '',
				updateData.subscription.subscriptionStatus || SubscriptionStatusEnum.ACTIVE,
				updateData.subscription.subscriptionStartDate,
				updateData.subscription.subscriptionEndDate,
			);
		}

		if (updateData.learningStats) {
			await userRepo.updateLearningStats(userId, updateData.learningStats);
		}

		this.logger.log(`User updated successfully with ID: ${userId}`);
	}
}
