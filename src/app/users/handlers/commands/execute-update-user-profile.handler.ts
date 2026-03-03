import { CommandHandler } from '@nestjs/cqrs';
import { Logger, NotFoundException} from '@nestjs/common';
import { UpdateUserProfileCommand } from '../../commands/update-user-profile.command';
import { assertAdminAccess } from '@utils/auth/authorization.util';
import { ApplicationCommandHandler } from '@common/commands/application-command';
import { UnitOfWork } from '@repositories/unit-of-work';

@CommandHandler(UpdateUserProfileCommand)
export class UpdateUserProfileHandler extends ApplicationCommandHandler<
	UpdateUserProfileCommand,
	void
> {
	private readonly logger = new Logger(UpdateUserProfileHandler.name);

	constructor(
		unitOfWork: UnitOfWork,
	) {
		super(unitOfWork);
	}

	async action(command: UpdateUserProfileCommand): Promise<void> {
		const { queryRunnerId, userId, profileData, lang, authContext } = command;

		assertAdminAccess(authContext);
		this.logger.log(`Updating user profile for ID: ${userId}`);

		const userRepo = this.unitOfWork.getUsersRepository(queryRunnerId);
		const existingUser = await userRepo.findById(userId);
		if (!existingUser) {
			this.logger.warn(`User with ID ${userId} not found`);
			throw new NotFoundException('Resource not found');
		}

		await userRepo.updateProfile(userId, profileData);
		this.logger.log(`User profile updated successfully for ID: ${userId}`);
	}
}
