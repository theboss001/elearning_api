import { ArgumentsHost, Catch, ExceptionFilter, HttpStatus, Logger } from '@nestjs/common';
import { Request, Response } from 'express';
import { I18nService } from 'nestjs-i18n';
import { I18nPath, I18nTranslations } from '../../generated/i18n.generated';
import { ApplicationException, ApplicationExceptionMessage } from '../application.exception';

@Catch()
export class ApplicationExceptionFilter implements ExceptionFilter {
	private readonly logger = new Logger(ApplicationExceptionFilter.name);

	constructor(private readonly i18n: I18nService<I18nTranslations>) {}

	async catch(exception: unknown, host: ArgumentsHost): Promise<void> {
		if (!(exception instanceof ApplicationException)) {
			throw exception;
		}

		const ctx = host.switchToHttp();
		const response = ctx.getResponse<Response>();
		const request = ctx.getRequest<Request>();

		const lang = exception.lang || request.headers['accept-language']?.split(',')?.[0] || 'en';
		const resolvedMessage = await this.resolveMessage(
			exception.messageOrKey,
			lang,
			exception.args,
		);

		const body: Record<string, unknown> = {
			statusCode: exception.status,
			errorCode: exception.code ?? HttpStatus[exception.status],
			message: resolvedMessage,
			context: exception.context,
			timestamp: new Date().toISOString(),
			path: request?.url,
		};

		if (exception.description) {
			body.description = exception.description;
		}

		if (exception.cause) {
			body.cause = exception.cause;
		}

		this.logger.error(
			`Application exception caught: ${body.errorCode}`,
			typeof resolvedMessage === 'string' ? resolvedMessage : JSON.stringify(resolvedMessage),
		);

		response.status(exception.status).json(body);
	}

	private async resolveMessage(
		message: ApplicationExceptionMessage,
		lang: string,
		args?: Record<string, unknown>,
	): Promise<ApplicationExceptionMessage> {
		if (typeof message !== 'string') {
			return message;
		}

		if (!this.shouldTranslate(message)) {
			return message;
		}

		try {
			return await this.i18n.translate(message as I18nPath, { lang, args });
		} catch (error) {
			this.logger.warn(`Failed to translate message key "${message}": ${error?.message}`);
			return message;
		}
	}

	private shouldTranslate(message: string): boolean {
		return message.includes('.') || message.startsWith('common.');
	}
}
