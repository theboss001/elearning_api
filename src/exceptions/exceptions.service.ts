import { IHandledExceptions } from '@interfaces/exceptions';
import {
	HttpExceptionOptions,
	Injectable,
	BadRequestException,
	UnauthorizedException,
	NotFoundException,
	ForbiddenException,
	NotAcceptableException,
	RequestTimeoutException,
	ConflictException,
	GoneException,
	HttpVersionNotSupportedException,
	PayloadTooLargeException,
	UnsupportedMediaTypeException,
	UnprocessableEntityException,
	InternalServerErrorException,
	NotImplementedException,
	ImATeapotException,
	MethodNotAllowedException,
	BadGatewayException,
	ServiceUnavailableException,
	GatewayTimeoutException,
	PreconditionFailedException,
} from '@nestjs/common';
import { I18nService } from 'nestjs-i18n';

export type ExceptionMessage = string | Record<string, any>;

@Injectable()
export class ExceptionsService implements IHandledExceptions {
	constructor(private readonly i18nService?: I18nService) {}

	private async translateMessage(
		message: string | Record<string, any>,
		lang?: string,
	): Promise<string | Record<string, any>> {
		if (typeof message === 'string') {
			// Check if message is a translation key (contains dots or starts with common.)
			if (
				(message.includes('.') || message.startsWith('common.')) &&
				this.i18nService
			) {
				try {
					return await this.i18nService.translate(message, {
						lang: lang || 'en',
					});
				} catch (error) {
					// If translation fails, return the original message
					return message;
				}
			}
			return message;
		}
		return message;
	}

	async BadRequestException(
		message: ExceptionMessage,
		options?: HttpExceptionOptions | string,
		lang?: string,
	) {
		const translatedMessage = await this.translateMessage(message, lang);
		throw new BadRequestException(translatedMessage, options);
	}

	async UnauthorizedException(
		message: ExceptionMessage,
		options?: HttpExceptionOptions | string,
		lang?: string,
	) {
		const translatedMessage = await this.translateMessage(message, lang);
		throw new UnauthorizedException(translatedMessage, options);
	}

	async NotFoundException(
		message: ExceptionMessage,
		options?: HttpExceptionOptions | string,
		lang?: string,
	) {
		const translatedMessage = await this.translateMessage(message, lang);
		throw new NotFoundException(translatedMessage, options);
	}

	async ForbiddenException(
		message: ExceptionMessage,
		options?: HttpExceptionOptions | string,
		lang?: string,
	) {
		const translatedMessage = await this.translateMessage(message, lang);
		throw new ForbiddenException(translatedMessage, options);
	}

	async NotAcceptableException(
		message: ExceptionMessage,
		options?: HttpExceptionOptions | string,
		lang?: string,
	) {
		const translatedMessage = await this.translateMessage(message, lang);
		throw new NotAcceptableException(translatedMessage, options);
	}

	async RequestTimeoutException(
		message: ExceptionMessage,
		options?: HttpExceptionOptions | string,
		lang?: string,
	) {
		const translatedMessage = await this.translateMessage(message, lang);
		throw new RequestTimeoutException(translatedMessage, options);
	}

	async ConflictException(
		message: ExceptionMessage,
		options?: HttpExceptionOptions | string,
		lang?: string,
	) {
		const translatedMessage = await this.translateMessage(message, lang);
		throw new ConflictException(translatedMessage, options);
	}

	async GoneException(
		message: ExceptionMessage,
		options?: HttpExceptionOptions | string,
		lang?: string,
	) {
		const translatedMessage = await this.translateMessage(message, lang);
		throw new GoneException(translatedMessage, options);
	}

	async HttpVersionNotSupportedException(
		message: ExceptionMessage,
		options?: HttpExceptionOptions | string,
		lang?: string,
	) {
		const translatedMessage = await this.translateMessage(message, lang);
		throw new HttpVersionNotSupportedException(translatedMessage, options);
	}

	async PayloadTooLargeException(
		message: ExceptionMessage,
		options?: HttpExceptionOptions | string,
		lang?: string,
	) {
		const translatedMessage = await this.translateMessage(message, lang);
		throw new PayloadTooLargeException(translatedMessage, options);
	}

	async UnsupportedMediaTypeException(
		message: ExceptionMessage,
		options?: HttpExceptionOptions | string,
		lang?: string,
	) {
		const translatedMessage = await this.translateMessage(message, lang);
		throw new UnsupportedMediaTypeException(translatedMessage as string, options);
	}

	async UnprocessableEntityException(
		message: ExceptionMessage,
		options?: HttpExceptionOptions | string,
		lang?: string,
	) {
		const translatedMessage = await this.translateMessage(message, lang);
		throw new UnprocessableEntityException(translatedMessage as string, options);
	}

	async InternalServerErrorException(
		message: ExceptionMessage,
		options?: HttpExceptionOptions | string,
		lang?: string,
	) {
		const translatedMessage = await this.translateMessage(message, lang);
		throw new InternalServerErrorException(translatedMessage as string, options);
	}

	async NotImplementedException(
		message: ExceptionMessage,
		options?: HttpExceptionOptions | string,
		lang?: string,
	) {
		const translatedMessage = await this.translateMessage(message, lang);
		throw new NotImplementedException(translatedMessage as string, options);
	}

	async ImATeapotException(
		message: ExceptionMessage,
		options?: HttpExceptionOptions | string,
		lang?: string,
	) {
		const translatedMessage = await this.translateMessage(message, lang);
		throw new ImATeapotException(translatedMessage as string, options);
	}

	async MethodNotAllowedException(
		message: ExceptionMessage,
		options?: HttpExceptionOptions | string,
		lang?: string,
	) {
		const translatedMessage = await this.translateMessage(message, lang);
		throw new MethodNotAllowedException(translatedMessage as string, options);
	}

	async BadGatewayException(
		message: ExceptionMessage,
		options?: HttpExceptionOptions | string,
		lang?: string,
	) {
		const translatedMessage = await this.translateMessage(message, lang);
		throw new BadGatewayException(translatedMessage as string, options);
	}

	async ServiceUnavailableException(
		message: ExceptionMessage,
		options?: HttpExceptionOptions | string,
		lang?: string,
	) {
		const translatedMessage = await this.translateMessage(message, lang);
		throw new ServiceUnavailableException(translatedMessage as string, options);
	}

	async GatewayTimeoutException(
		message: ExceptionMessage,
		options?: HttpExceptionOptions | string,
		lang?: string,
	) {
		const translatedMessage = await this.translateMessage(message, lang);
		throw new GatewayTimeoutException(translatedMessage as string, options);
	}

	async PreconditionFailedException(
		message: ExceptionMessage,
		options?: HttpExceptionOptions | string,
		lang?: string,
	) {
		const translatedMessage = await this.translateMessage(message, lang);
		throw new PreconditionFailedException(translatedMessage as string, options);
	}
}
