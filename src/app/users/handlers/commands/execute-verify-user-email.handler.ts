import { CommandHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { VerifyUserEmailCommand } from '../../commands/verify-user-email.command';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';
import { ApplicationCommandHandler } from '@common/commands/application-command';
import { UnitOfWork } from '@repositories/unit-of-work';

@CommandHandler(VerifyUserEmailCommand)
export class VerifyUserEmailHandler extends ApplicationCommandHandler<
	VerifyUserEmailCommand,
	{ responseMessage: string; statusCode: number; userId: string }
> {
	private readonly logger = new Logger(VerifyUserEmailHandler.name);

	constructor(
		unitOfWork: UnitOfWork,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {
		super(unitOfWork);
	}

	async action(
		command: VerifyUserEmailCommand,
	): Promise<{ responseMessage: string; statusCode: number; userId: string }> {
		const { queryRunnerId, userId, lang } = command;

		this.logger.log(`Verifying user email for ID: ${userId}`);

		const userRepo = this.unitOfWork.getUsersRepository(queryRunnerId);

		const user = await userRepo.findById(userId);
		if (!user) {
			this.logger.warn(`User with ID ${userId} not found`);
			this.exceptionService.NotFoundException('user.notFound', 'User not found', lang);
		}

		if (user.emailVerified) {
			this.logger.warn(`Email already verified for user ID: ${userId}`);
			this.exceptionService.BadRequestException(
				'user.emailAlreadyVerified',
				'Email already verified',
				lang,
			);
		}

		await userRepo.verifyEmail(userId);
		this.logger.log(`User email verified successfully for ID: ${userId}`);

		return { responseMessage: 'User email verified successfully', statusCode: 200, userId };
	}
}
