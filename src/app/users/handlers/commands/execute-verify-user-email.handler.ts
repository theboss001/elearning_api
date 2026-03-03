import { CommandHandler } from '@nestjs/cqrs';
import { BadRequestException, Logger, NotFoundException } from '@nestjs/common';
import { VerifyUserEmailCommand } from '../../commands/verify-user-email.command';
import { ApplicationCommandHandler } from '@common/commands/application-command';
import { UnitOfWork } from '@repositories/unit-of-work';

@CommandHandler(VerifyUserEmailCommand)
export class VerifyUserEmailHandler extends ApplicationCommandHandler<
	VerifyUserEmailCommand,
	{ responseMessage: string; statusCode: number; userId: string }
> {
	private readonly logger = new Logger(VerifyUserEmailHandler.name);

	constructor(unitOfWork: UnitOfWork) {
		super(unitOfWork);
	}

	async action(command: VerifyUserEmailCommand): Promise<{
		responseMessage: string;
		statusCode: number;
		userId: string;
	}> {
		const { queryRunnerId, userId } = command;

		this.logger.log(`Verifying user email for ID: ${userId}`);

		const userRepo = this.unitOfWork.getUsersRepository(queryRunnerId);

		const user = await userRepo.findById(userId);
		if (!user) {
			this.logger.warn(`User with ID ${userId} not found`);
			throw new NotFoundException(`User with ID ${userId} not found`);
		}

		if (user.emailVerified) {
			this.logger.warn(`Email already verified for user ID: ${userId}`);
			throw new BadRequestException('Email already verified');
		}

		await userRepo.verifyEmail(userId);
		this.logger.log(`User email verified successfully for ID: ${userId}`);

		return {
			responseMessage: 'User email verified successfully',
			statusCode: 200,
			userId,
		};
	}
}
