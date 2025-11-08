import { HttpExceptionOptions } from '@nestjs/common';

export interface IHandledExceptions {
	BadRequestException(
		message: string | Record<string, unknown>,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): never;

	UnauthorizedException(
		message: string | Record<string, unknown>,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): never;

	NotFoundException(
		message: string | Record<string, unknown>,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): never;

	ForbiddenException(
		message: string | Record<string, unknown>,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): never;

	NotAcceptableException(
		message: string | Record<string, unknown>,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): never;

	RequestTimeoutException(
		message: string | Record<string, unknown>,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): never;

	ConflictException(
		message: string | Record<string, unknown>,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): never;

	GoneException(
		message: string | Record<string, unknown>,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): never;

	HttpVersionNotSupportedException(
		message: string | Record<string, unknown>,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): never;

	PayloadTooLargeException(
		message: string | Record<string, unknown>,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): never;

	UnsupportedMediaTypeException(
		message: string | Record<string, unknown>,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): never;

	UnprocessableEntityException(
		message: string | Record<string, unknown>,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): never;

	InternalServerErrorException(
		message: string | Record<string, unknown>,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): never;

	NotImplementedException(
		message: string | Record<string, unknown>,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): never;

	ImATeapotException(
		message: string | Record<string, unknown>,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): never;

	MethodNotAllowedException(
		message: string | Record<string, unknown>,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): never;

	BadGatewayException(
		message: string | Record<string, unknown>,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): never;

	ServiceUnavailableException(
		message: string | Record<string, unknown>,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): never;

	GatewayTimeoutException(
		message: string | Record<string, unknown>,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): never;

	PreconditionFailedException(
		message: string | Record<string, unknown>,
		options?: HttpExceptionOptions | string,
		lang?: string,
	): never;
}
