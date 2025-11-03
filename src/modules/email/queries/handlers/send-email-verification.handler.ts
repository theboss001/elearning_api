import { IQueryHandler, QueryHandler, EventBus } from '@nestjs/cqrs';
import { HttpException, Inject, Logger } from '@nestjs/common';
import { SendEmailVerificationQuery } from '../cmd';
import { ResendEmailService } from '@modules/email/resend-email.service';
import { EmailRecipientOptions } from '@interfaces/email';
import { AppJwtService } from '@config/app-jwt';
import { EnvironmentConfigService } from '@config/environment-config';
import { AppProvidersTokens } from '@utils/app-constants';

@QueryHandler(SendEmailVerificationQuery)
export class SendEmailVerificationHandler implements IQueryHandler<SendEmailVerificationQuery, Record<string, any> | void> {
	private readonly logger: Logger = new Logger(SendEmailVerificationHandler.name);

	constructor(
		private readonly eventBus: EventBus,
		@Inject(AppProvidersTokens.APP_JWT_CONFIG_SERVICE)
		private readonly jwtService: AppJwtService,
		private readonly emailService: ResendEmailService,
		@Inject(AppProvidersTokens.APP_ENVIRONMENT_CONFIG_SERVICE)
		private readonly environmentConfigService: EnvironmentConfigService,
	) {}

	async execute(query: SendEmailVerificationQuery): Promise<Record<string, any> | void> {
		const { email, userId, lang } = query;

		const payload = { sub: userId, email };
		const verificationLink = this.generateVerificationLink(await this.jwtService.generateAccessToken(payload));

		const body = {};

		const emailOptions: EmailRecipientOptions = {
			to: email,
			subject: 'Please verify your email address',
			template: 'email-verification',
			body: body || {},
			lang,
		};

		try {
			this.logger.log(`Executing SendEmail Email verification handler`);
			await this.emailService.send(emailOptions, { verificationLink });
		} catch (error) {
			this.logger.error(`Failed to execute SendEmail Email verification handler for email`, error.stack);
			if (error instanceof HttpException) {
				throw error;
			}
		}
	}

	private generateVerificationLink(token: string): string {
		return `${this.environmentConfigService.getFrontendBaseUrl()}/verify-email?token=${token}`;
	}
}
