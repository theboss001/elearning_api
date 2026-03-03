import { UserRepository } from '@repositories/user-repository';
import { UpdateUserLastLoginCommand } from '../cmd';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { InternalServerErrorException, Logger } from '@nestjs/common';

@CommandHandler(UpdateUserLastLoginCommand)
export class UpdateUserLastLoginHandler implements ICommandHandler<
	UpdateUserLastLoginCommand,
	void
> {
	private readonly logger = new Logger(UpdateUserLastLoginHandler.name);
	constructor(private readonly userRepository: UserRepository) {}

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
			throw new InternalServerErrorException('Failed to update last login');
		}
	}
}
