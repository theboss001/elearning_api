import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { VerifyUserEmailCommand } from '../../commands/verify-user-email.command';
import { UserRepository } from '@repositories/user-repository';
import { UnitOfWorkService } from '@repositories/unit-of-work';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppProvidersTokens } from '@utils/app-constants';

@CommandHandler(VerifyUserEmailCommand)
export class VerifyUserEmailHandler implements ICommandHandler<VerifyUserEmailCommand> {
	private readonly logger = new Logger(VerifyUserEmailHandler.name);

	constructor(
		private readonly userRepository: UserRepository,
		private readonly unitOfWork: UnitOfWorkService,
		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionService: ExceptionsService,
	) {}

	async execute(command: VerifyUserEmailCommand): Promise<{
		responseMessage: string;
		statusCode: number;
		userId: string;
	}> {
		const { userId, lang } = command;

		this.logger.log(`Verifying user email for ID: ${userId}`);

		try {
			const result = await this.unitOfWork.executeInTransaction(async () => {
				// Check if user exists
				const user = await this.userRepository.findById(userId);
				if (!user) {
					this.logger.warn(`User with ID ${userId} not found`);
					await this.exceptionService.NotFoundException(
						'user.notFound',
						'User not found',
						lang,
					);
				}

				// Check if email is already verified
				if (user.emailVerified) {
					this.logger.warn(
						`Email already verified for user ID: ${userId}`,
					);
					await this.exceptionService.BadRequestException(
						'user.emailAlreadyVerified',
						'Email already verified',
						lang,
					);
				}

				await this.userRepository.verifyEmail(userId);
				this.logger.log(
					`User email verified successfully for ID: ${userId}`,
				);
				return {
					responseMessage: 'User email verified successfully',
					statusCode: 200,
					userId: userId,
				};
			});
			return result;
		} catch (error) {
			this.logger.error(
				`Error verifying user email: ${error.message}`,
				error.stack,
			);
			await this.exceptionService.InternalServerErrorException(
				'error.internalServerError',
				'Error verifying user email',
				lang,
			);
		}
	}
}
