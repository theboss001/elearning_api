import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { BulkUpdateUsersCommand } from '../../commands/bulk-update-users.command';
import { UserRepository } from '@repositories/user-repository';
import { UnitOfWorkService } from '@repositories/unit-of-work';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';
import { assertAdminAccess } from '@utils/auth/authorization.util';

@CommandHandler(BulkUpdateUsersCommand)
export class BulkUpdateUsersHandler implements ICommandHandler<BulkUpdateUsersCommand, void> {
	private readonly logger = new Logger(BulkUpdateUsersHandler.name);

	constructor(
		private readonly userRepository: UserRepository,
		private readonly unitOfWork: UnitOfWorkService,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {}

	async execute(command: BulkUpdateUsersCommand): Promise<void> {
		const { userIds, updateData, lang, authContext } = command;

		assertAdminAccess(authContext, this.exceptionService, lang);

		this.logger.log(
			`Bulk updating ${userIds.length} users with data: ${JSON.stringify(updateData)}`,
		);

		try {
			await this.unitOfWork.executeInTransaction(async () => {
				// Validate that all users exist
				for (const userId of userIds) {
					const existingUser = await this.userRepository.findById(userId);
					if (!existingUser) {
						this.logger.warn(`User with ID ${userId} not found`);
						this.exceptionService.NotFoundException(
							'user.notFound',
							`User with ID ${userId} does not exist`,
							lang,
						);
					}
				}

				// Update status if provided
				if (updateData.status) {
					await this.userRepository.bulkUpdateStatus(userIds, updateData.status);
					this.logger.log(
						`Status updated for ${userIds.length} users to ${updateData.status}`,
					);
				}

				// Update subscription if provided
				if (updateData.subscription) {
					await this.userRepository.bulkUpdateSubscription(
						userIds,
						updateData.subscription,
					);
					this.logger.log(
						`Subscription updated for ${userIds.length} users to ${updateData.subscription}`,
					);
				}

				this.logger.log(`Bulk update completed successfully for ${userIds.length} users`);
			});
		} catch (error) {
			this.logger.error(
				`Unexpected error in BulkUpdateUsersHandler: ${error.message}`,
				error.stack,
			);
			this.exceptionService.InternalServerErrorException(
				'common.error.internalServerError',
				'Error bulk updating users',
				lang,
			);
		}
	}
}
