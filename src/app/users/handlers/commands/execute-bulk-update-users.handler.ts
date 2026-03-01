import { CommandHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { In } from 'typeorm';
import { BulkUpdateUsersCommand } from '../../commands/bulk-update-users.command';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';
import { assertAdminAccess } from '@utils/auth/authorization.util';
import { ApplicationCommandHandler } from '@common/commands/application-command';
import { UnitOfWork } from '@repositories/unit-of-work';

@CommandHandler(BulkUpdateUsersCommand)
export class BulkUpdateUsersHandler extends ApplicationCommandHandler<
	BulkUpdateUsersCommand,
	void
> {
	private readonly logger = new Logger(BulkUpdateUsersHandler.name);

	constructor(
		unitOfWork: UnitOfWork,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {
		super(unitOfWork);
	}

	async action(command: BulkUpdateUsersCommand): Promise<void> {
		const { queryRunnerId, userIds, updateData, lang, authContext } = command;

		assertAdminAccess(authContext, this.exceptionService, lang);
		this.logger.log(`Bulk updating ${userIds.length} users`);

		const userRepo = this.unitOfWork.getUsersRepository(queryRunnerId);

		const existingUsers = await userRepo.findBy({ id: In(userIds) });
		const foundUserIds = new Set(existingUsers.map((user) => user.id));
		const missingIds = userIds.filter((userId) => !foundUserIds.has(userId));

		if (missingIds.length > 0) {
			const missingId = missingIds[0];
			this.logger.warn(`User with ID ${missingId} not found`);
			this.exceptionService.NotFoundException(
				'user.notFound',
				`User with ID ${missingId} does not exist`,
				lang,
			);
		}

		if (updateData.status) {
			await userRepo.bulkUpdateStatus(userIds, updateData.status);
		}

		if (updateData.subscription) {
			await userRepo.bulkUpdateSubscription(userIds, updateData.subscription);
		}

		this.logger.log(`Bulk update completed successfully for ${userIds.length} users`);
	}
}
