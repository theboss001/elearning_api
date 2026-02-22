import { Inject, Injectable, Logger } from '@nestjs/common';
import { BaseEmail } from './base-email';
import { Resend } from 'resend';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { AppTranslationService } from '@services/i18n';
import { EmailRecipientOptions } from '@interfaces/email';
import Handlebars from 'handlebars';
import { AppProvidersTokens } from '@utils/app-constants';
import * as path from 'path';
import * as fs from 'node:fs';
import { EnvironmentConfigService } from '@common/config';

@Injectable()
export class ResendEmailService extends BaseEmail {
	protected readonly logger = new Logger(ResendEmailService.name);
	protected readonly from: string;
	protected readonly client: Resend;
	protected readonly apiKey: string;
	protected readonly templatesDir: string;

	constructor(
		@Inject(AppProvidersTokens.APP_ENVIRONMENT_CONFIG_SERVICE)
		private readonly envConfig: EnvironmentConfigService,

		@Inject(AppProvidersTokens.APP_EXCEPTIONS_LAYER_SERVICE)
		private readonly exceptionsService: ExceptionsService,

		private readonly translationService: AppTranslationService,
	) {
		super();

		if (!this.envConfig.getResendApiKey()) {
			this.logger.error('Resend API key is not configured.');
			this.exceptionsService.BadRequestException(
				'common.email.missing_api_key',
				'Missing Resend API key',
			);
		}

		if (!this.envConfig.getResendEmailFrom()) {
			this.logger.error('Resend email "from" address is not configured.');
			this.exceptionsService.BadRequestException('common.email.missing_from_address');
		}

		// Get templates directory from env or use default
		const templatesPath = this.envConfig.getTemplatesDir() || 'src/modules/email/templates';
		this.templatesDir = path.isAbsolute(templatesPath)
			? templatesPath
			: path.join(process.cwd(), templatesPath);

		this.apiKey = this.envConfig.getResendApiKey();
		this.from = this.envConfig.getResendEmailFrom();
		this.client = new Resend(this.apiKey);
	}

	async send(
		_options: EmailRecipientOptions,
		extraArgs?: Record<string, unknown>,
	): Promise<void> {
		try {
			// Validation
			if (!_options.to) {
				this.logger.error('The "to" address is missing to send the Email');
				throw this.exceptionsService.BadRequestException('common.email.missing_to_address');
			}

			if (!_options.subject) {
				this.logger.error('The "subject" is missing to send the Email');
				throw this.exceptionsService.BadRequestException('common.email.missing_subject');
			}

			if (!_options.template) {
				this.logger.error('The "template" is missing to send the Email');
				throw this.exceptionsService.BadRequestException('common.email.missing_template');
			}

			const fullBody = {
				..._options.body,
				...extraArgs,
			};

			// Render template with translations
			const html = await this.renderTemplate(
				_options.template,
				fullBody || {},
				_options.lang || 'en',
			);

			// Send email via Resend
			await this.client.emails.send({
				from: this.from,
				to: Array.isArray(_options.to) ? _options.to : [_options.to],
				subject: _options.subject,
				html,
				...(_options.cc && {
					cc: Array.isArray(_options.cc) ? _options.cc : [_options.cc],
				}),
				...(_options.bcc && {
					bcc: Array.isArray(_options.bcc) ? _options.bcc : [_options.bcc],
				}),
				...(_options.replyTo && { reply_to: _options.replyTo }),
			});

			this.logger.log(`Email sent successfully`);
		} catch (error: any) {
			this.logger.error(`Failed to send email: ${error.message}`, error.stack);
			throw this.exceptionsService.InternalServerErrorException(
				'common.email.sending_failed',
				error,
			);
		}
	}

	/**
	 * Render HTML template with Handlebars and translations
	 */
	protected async renderTemplate(
		template: string,
		body: Record<string, unknown>,
		lang: string,
	): Promise<string> {
		try {
			// Translate template body values
			const translatedBody = await this.translateTemplateBody(body, lang);

			// Register partials from templates/partials if present
			const partialsDir = path.join(this.templatesDir, 'partials');
			if (fs.existsSync(partialsDir)) {
				const files = fs.readdirSync(partialsDir).filter(f => f.endsWith('.hbs'));
				for (const file of files) {
					const name = path.basename(file, '.hbs');
					const src = fs.readFileSync(path.join(partialsDir, file), 'utf-8');
					Handlebars.registerPartial(name, src);
				}
			}

			const templatePath = path.join(this.templatesDir, `${template}.hbs`);

			if (!fs.existsSync(templatePath)) {
				this.logger.error(`Email template file not found: ${templatePath}`);
				throw this.exceptionsService.InternalServerErrorException(
					'common.email.template_not_found',
					`Template file not found: ${template}`,
				);
			}
			// Compile and render with Handlebars
			const templateSource = fs.readFileSync(templatePath, 'utf-8');
			const compiledTemplate = Handlebars.compile(templateSource);

			return compiledTemplate(translatedBody);
		} catch (error: any) {
			this.logger.error(`Failed to render template: ${error.message}`, error.stack);
			throw this.exceptionsService.InternalServerErrorException(
				'common.email.template_render_failed',
				error,
			);
		}
	}

	/**
	 * Translate a single key
	 */
	protected async translate(
		key: string,
		lang: string,
		args?: Record<string, unknown>,
	): Promise<string> {
		try {
			return await this.translationService.translate(key, { lang, args });
		} catch (error: any) {
			this.logger.warn(
				`Translation failed for key "${key}" in language "${lang}": ${error.message}`,
			);
			return key;
		}
	}

	/**
	 * Translate all string values in the template body
	 */
	protected async translateTemplateBody(
		body: Record<string, unknown>,
		lang: string,
	): Promise<Record<string, unknown>> {
		const translatedBody: Record<string, unknown> = {};

		for (const [key, value] of Object.entries(body)) {
			if (typeof value === 'string') {
				// Check if value looks like a translation key (e.g., "common.greeting")
				translatedBody[key] = await this.translate(value, lang);
			} else if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
				// Recursively translate nested objects
				translatedBody[key] = await this.translateTemplateBody(
					value as Record<string, unknown>,
					lang,
				);
			} else {
				// Keep non-string values as-is
				translatedBody[key] = value;
			}
		}

		return translatedBody;
	}
}
