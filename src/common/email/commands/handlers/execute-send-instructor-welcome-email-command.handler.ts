import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Logger } from '@nestjs/common';
import { SendInstructorWelcomeEmailCommand } from '../cmd/send-instructor-welcome-email.command';
import { ResendEmailService } from '@common/email/resend-email.service';
import { AppTranslationService } from '@services/i18n';
import { EmailRecipientOptions } from '@interfaces/email';

@CommandHandler(SendInstructorWelcomeEmailCommand)
export class SendInstructorWelcomeEmailCommandHandler implements ICommandHandler<
	SendInstructorWelcomeEmailCommand,
	void
> {
	private readonly logger = new Logger(SendInstructorWelcomeEmailCommandHandler.name);

	constructor(
		private readonly emailService: ResendEmailService,
		private readonly translationService: AppTranslationService,
	) {}

	async execute(command: SendInstructorWelcomeEmailCommand): Promise<void> {
		const { email, instructorName, lang, dashboardUrl } = command;

		const [
			subject,
			header,
			greeting,
			intro,
			ctaLabel,
			nextStepsTitle,
			supportText,
			footerText,
		] = await Promise.all([
			this.translationService.translate('common.email.instructorWelcome.subject', {
				lang,
				args: { instructorName },
			}),
			this.translationService.translate('common.email.instructorWelcome.header', { lang }),
			this.translationService.translate('common.email.instructorWelcome.greeting', {
				lang,
			}),
			this.translationService.translate('common.email.instructorWelcome.intro', { lang }),
			this.translationService.translate('common.email.instructorWelcome.cta', { lang }),
			this.translationService.translate('common.email.instructorWelcome.nextStepsTitle', {
				lang,
			}),
			this.translationService.translate('common.email.instructorWelcome.support', { lang }),
			this.translationService.translate('common.email.instructorWelcome.footer', { lang }),
		]);

		const nextStepsItems = await Promise.all(
			['0', '1', '2'].map(step =>
				this.translationService.translate(
					`common.email.instructorWelcome.nextSteps.${step}`,
					{ lang },
				),
			),
		);

		const emailOptions: EmailRecipientOptions = {
			to: email,
			subject,
			template: 'instructor-welcome',
			body: {
				header,
				greeting,
				intro,
				ctaLabel,
				nextStepsTitle,
				nextStepsItems,
				supportText,
				footerText,
			},
			lang,
		};

		await this.emailService.send(emailOptions, {
			instructorName,
			dashboardUrl,
		});

		this.logger.log(`Instructor welcome email queued for ${email}`);
	}
}
