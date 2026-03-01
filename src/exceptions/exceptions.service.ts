import { IHandledExceptions } from '@interfaces/exceptions';
import { HttpExceptionOptions, HttpStatus, Injectable } from '@nestjs/common';
import { ApplicationException } from './application.exception';

export type ExceptionMessage = string | Record<string, unknown>;

@Injectable()
export class ExceptionsService implements IHandledExceptions {
	private throwException(
		status: HttpStatus,
		message: ExceptionMessage,
		options?: HttpExceptionOptions | string,
		lang?: string,
		code?: string,
		context?: Record<string, unknown>,
		args?: Record<string, unknown>,
	): never {
		throw new ApplicationException({
			status,
			message,
			options,
			lang,
			code,
			context,
			args,
		});
	}

	BadRequestException(
		message: ExceptionMessage,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): never {
		return this.throwException(HttpStatus.BAD_REQUEST, message, options, lang);
	}

	UnauthorizedException(
		message: ExceptionMessage,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): never {
		return this.throwException(HttpStatus.UNAUTHORIZED, message, options, lang);
	}

	NotFoundException(
		message: ExceptionMessage,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): never {
		return this.throwException(HttpStatus.NOT_FOUND, message, options, lang);
	}

	ForbiddenException(
		message: ExceptionMessage,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): never {
		return this.throwException(HttpStatus.FORBIDDEN, message, options, lang);
	}

	NotAcceptableException(
		message: ExceptionMessage,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): never {
		return this.throwException(HttpStatus.NOT_ACCEPTABLE, message, options, lang);
	}

	RequestTimeoutException(
		message: ExceptionMessage,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): never {
		return this.throwException(HttpStatus.REQUEST_TIMEOUT, message, options, lang);
	}

	ConflictException(
		message: ExceptionMessage,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): never {
		return this.throwException(HttpStatus.CONFLICT, message, options, lang);
	}

	GoneException(
		message: ExceptionMessage,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): never {
		return this.throwException(HttpStatus.GONE, message, options, lang);
	}

	HttpVersionNotSupportedException(
		message: ExceptionMessage,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): never {
		return this.throwException(HttpStatus.HTTP_VERSION_NOT_SUPPORTED, message, options, lang);
	}

	PayloadTooLargeException(
		message: ExceptionMessage,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): never {
		return this.throwException(HttpStatus.PAYLOAD_TOO_LARGE, message, options, lang);
	}

	UnsupportedMediaTypeException(
		message: ExceptionMessage,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): never {
		return this.throwException(HttpStatus.UNSUPPORTED_MEDIA_TYPE, message, options, lang);
	}

	UnprocessableEntityException(
		message: ExceptionMessage,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): never {
		return this.throwException(HttpStatus.UNPROCESSABLE_ENTITY, message, options, lang);
	}

	InternalServerErrorException(
		message: ExceptionMessage,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): never {
		return this.throwException(HttpStatus.INTERNAL_SERVER_ERROR, message, options, lang);
	}

	NotImplementedException(
		message: ExceptionMessage,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): never {
		return this.throwException(HttpStatus.NOT_IMPLEMENTED, message, options, lang);
	}

	ImATeapotException(
		message: ExceptionMessage,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): never {
		return this.throwException(HttpStatus.I_AM_A_TEAPOT, message, options, lang);
	}

	MethodNotAllowedException(
		message: ExceptionMessage,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): never {
		return this.throwException(HttpStatus.METHOD_NOT_ALLOWED, message, options, lang);
	}

	BadGatewayException(
		message: ExceptionMessage,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): never {
		return this.throwException(HttpStatus.BAD_GATEWAY, message, options, lang);
	}

	ServiceUnavailableException(
		message: ExceptionMessage,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): never {
		return this.throwException(HttpStatus.SERVICE_UNAVAILABLE, message, options, lang);
	}

	GatewayTimeoutException(
		message: ExceptionMessage,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): never {
		return this.throwException(HttpStatus.GATEWAY_TIMEOUT, message, options, lang);
	}

	PreconditionFailedException(
		message: ExceptionMessage,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): never {
		return this.throwException(HttpStatus.PRECONDITION_FAILED, message, options, lang);
	}
}
