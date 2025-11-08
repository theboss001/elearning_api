import { UserLogInEvent } from '..';
import { EventsHandler, IEventHandler } from '@nestjs/cqrs';
import { ResendEmailService } from '@modules/email';
import { EnvironmentConfigService } from '@config/environment-config';
import { AppTranslationService } from '@services/i18n';
import { Inject, Logger } from '@nestjs/common';
import { AppProvidersTokens } from '@utils/app-constants';

@EventsHandler(UserLogInEvent)
export class UserLogInEventHandler implements IEventHandler<UserLogInEvent> {
	private readonly logger = new Logger(UserLogInEventHandler.name);

	constructor(
		private readonly emailService: ResendEmailService,
		@Inject(AppProvidersTokens.APP_ENVIRONMENT_CONFIG_SERVICE)
		private readonly envConfig: EnvironmentConfigService,
		private readonly translationService: AppTranslationService,
	) {}

	async handle(event: UserLogInEvent): Promise<void> {
		const user = event.user;
		const lang = event.lang || user?.preferredLanguage || 'en';

		// Build localized email content
		const subject = await this.translationService.translate(
			'common.email.security.newConnection.subject',
			{ lang },
		);
		const connectionTitle = await this.translationService.translate(
			'common.email.security.newConnection.title',
			{ lang },
		);
		const connectionMessage = await this.translationService.translate(
			'common.email.security.newConnection.message',
			{ lang },
		);
		const actionText = await this.translationService.translate(
			'common.email.security.newConnection.actionText',
			{ lang },
		);
		const notHostWarning = await this.translationService.translate(
			'common.email.security.newConnection.notHostWarning',
			{ lang },
		);
		const footerText = await this.translationService.translate(
			'common.email.security.newConnection.footerText',
			{ lang },
		);

		const frontendBase = this.envConfig.getFrontendBaseUrl();
		const actionUrl = frontendBase ? `${frontendBase}/account/security` : undefined;

		try {
			await this.emailService.send(
				{
					to: user.email,
					subject,
					template: 'new-connection',
					body: {
						connectionTitle,
						connectionMessage,
						actionUrl,
						actionText,
						notHost: true,
						notHostWarning,
						footerText,
					},
					lang,
				},
				{
					ipAddress: event.ipAddress,
					userAgent: event.userAgent,
					deviceId: event.deviceId,
				},
			);
			this.logger.log(`Login notification email sent to ${user.email}`);
		} catch (error) {
			this.logger.warn(
				`Failed to send login notification email to ${user?.email}: ${error?.message}`,
			);
		}
	}
}
