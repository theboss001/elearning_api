import { UserRepository } from '@repositories/user-repository';
import { UpdateUserLastLoginCommand } from '../cmd';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';

@CommandHandler(UpdateUserLastLoginCommand)
export class UpdateUserLastLoginHandler
	implements ICommandHandler<UpdateUserLastLoginCommand, void>
{
	private readonly logger = new Logger(UpdateUserLastLoginHandler.name);
	constructor(
		private readonly userRepository: UserRepository,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {}

	async execute(command: UpdateUserLastLoginCommand): Promise<void> {
		const { userId } = command;
		this.logger.log(`Updating last login for user ${userId}`);
		try {
			await this.userRepository.updateLastLogin(userId);
			this.logger.log(`Last login updated for user ${userId}`);
		} catch (error) {
			this.logger.error(
				`Error updating last login for user ${userId}: ${error.message}`,
				error.stack,
			);
			await this.exceptionService.InternalServerErrorException(
				'common.error.internalServerError',
				null,
				'en',
			);
		}
	}
}
