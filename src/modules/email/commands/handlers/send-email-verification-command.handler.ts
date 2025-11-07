import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { HttpException, Inject, Logger } from '@nestjs/common';
import { SendEmailVerificationCommand } from '../cmd/send-email-verification.command';
import { ResendEmailService } from '@modules/email/resend-email.service';
import { EmailRecipientOptions } from '@interfaces/email';
import { AppJwtService } from '@config/app-jwt';
import { EnvironmentConfigService } from '@config/environment-config';
import { AppProvidersTokens } from '@utils/app-constants';
import { AppTranslationService } from '@services/i18n';

@CommandHandler(SendEmailVerificationCommand)
export class SendEmailVerificationCommandHandler
	implements ICommandHandler<SendEmailVerificationCommand, Record<string, unknown> | void>
{
	private readonly logger: Logger = new Logger(SendEmailVerificationCommandHandler.name);

	constructor(
		@Inject(AppProvidersTokens.APP_JWT_CONFIG_SERVICE)
		private readonly jwtService: AppJwtService,
		private readonly emailService: ResendEmailService,
		@Inject(AppProvidersTokens.APP_ENVIRONMENT_CONFIG_SERVICE)
		private readonly environmentConfigService: EnvironmentConfigService,
		private readonly appTranslationService: AppTranslationService,
	) {}

	async execute(command: SendEmailVerificationCommand): Promise<Record<string, unknown> | void> {
		const { email, userId, lang } = command;

		const payload = { sub: userId, email };
		const verificationLink = this.generateVerificationLink(
			await this.jwtService.generateAccessToken(payload),
		);

		const body = {
			header: 'common.email.verification.header',
			greeting: 'common.email.verification.greeting',
			message: 'common.email.verification.message',
			verificationLinkText: 'common.email.verification.buttonText',
			orCopyLink: 'common.email.verification.orCopyLink',
			linkFallbackMessage: 'common.email.verification.linkFallbackMessage',
			additionalMessage: 'common.email.verification.additionalMessage',
			importantLabel: 'common.email.verification.importantLabel',
			footerText: 'common.email.verification.footerText',
			helpCenter: 'common.email.verification.helpCenter',
			contactSupport: 'common.email.verification.contactSupport',
			privacyPolicy: 'common.email.verification.privacyPolicy',
		};

		const emailOptions: EmailRecipientOptions = {
			to: email,
			subject: await this.appTranslationService.translate(
				'common.email.verification.subject',
				{ lang },
			),
			template: 'email-verification',
			body: body || {},
			lang,
		};

		try {
			this.logger.log(`Executing SendEmail Email verification command handler`);
			await this.emailService.send(emailOptions, { verificationLink });
		} catch (error) {
			this.logger.error(
				`Failed to execute SendEmail Email verification command handler for email`,
				error.stack,
			);
			if (error instanceof HttpException) {
				throw error;
			}
		}
	}

	private generateVerificationLink(token: string): string {
		return `${this.environmentConfigService.getFrontendBaseUrl()}/verify-email?token=${token}`;
	}
}
