import { CommandHandler } from '@nestjs/cqrs';
import { Logger, ConflictException, NotFoundException} from '@nestjs/common';
import { UpdateUserCommand } from '../../commands/update-user.command';
import { SubscriptionStatusEnum } from '@enums/entities-enums';
import { assertAdminAccess } from '@utils/auth/authorization.util';
import { ApplicationCommandHandler } from '@common/commands/application-command';
import { UnitOfWork } from '@repositories/unit-of-work';

@CommandHandler(UpdateUserCommand)
export class UpdateUserHandler extends ApplicationCommandHandler<UpdateUserCommand, void> {
	private readonly logger = new Logger(UpdateUserHandler.name);

	constructor(
		unitOfWork: UnitOfWork,
	) {
		super(unitOfWork);
	}

	async action(command: UpdateUserCommand): Promise<void> {
		const { queryRunnerId, userId, updateData, lang, authContext } = command;

		assertAdminAccess(authContext);
		this.logger.log(`Updating user with ID: ${userId}`);

		const userRepo = this.unitOfWork.getUsersRepository(queryRunnerId);

		const existingUser = await userRepo.findById(userId);
		if (!existingUser) {
			this.logger.warn(`User with ID ${userId} not found`);
			throw new NotFoundException('Resource not found');
		}

		if (updateData.user?.email && updateData.user.email !== existingUser.email) {
			const emailExists = await userRepo.findByEmail(updateData.user.email);
			if (emailExists) {
				throw new ConflictException('Conflict');
			}
		}

		if (updateData.user?.userName && updateData.user.userName !== existingUser.userName) {
			const usernameExists = await userRepo.findByUserName(updateData.user.userName);
			if (usernameExists) {
				throw new ConflictException('Conflict');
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
