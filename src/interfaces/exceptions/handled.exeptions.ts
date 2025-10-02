import { HttpExceptionOptions } from '@nestjs/common';

export interface IHandledExceptions {
  BadRequestException(
    message: string | Record<string, any>,
    options?: HttpExceptionOptions | string,
    lang?: string,
  ): any;

  UnauthorizedException(
    message: string | Record<string, any>,
    options?: HttpExceptionOptions | string,
    lang?: string,
  ): any;

  NotFoundException(
    message: string | Record<string, any>,
    options?: HttpExceptionOptions | string,
    lang?: string,
  ): any;

  ForbiddenException(
    message: string | Record<string, any>,
    options?: HttpExceptionOptions | string,
    lang?: string,
  ): any;

  NotAcceptableException(
    message: string | Record<string, any>,
    options?: HttpExceptionOptions | string,
    lang?: string,
  ): any;

  RequestTimeoutException(
    message: string | Record<string, any>,
    options?: HttpExceptionOptions | string,
    lang?: string,
  ): any;

  ConflictException(
    message: string | Record<string, any>,
    options?: HttpExceptionOptions | string,
    lang?: string,
  ): any;

  GoneException(
    message: string | Record<string, any>,
    options?: HttpExceptionOptions | string,
    lang?: string,
  ): any;

  HttpVersionNotSupportedException(
    message: string | Record<string, any>,
    options?: HttpExceptionOptions | string,
    lang?: string,
  ): any;

  PayloadTooLargeException(
    message: string | Record<string, any>,
    options?: HttpExceptionOptions | string,
    lang?: string,
  ): any;

  UnsupportedMediaTypeException(
    message: string,
    options?: HttpExceptionOptions | string,
    lang?: string,
  ): any;

  UnprocessableEntityException(
    message: string,
    options?: HttpExceptionOptions | string,
    lang?: string,
  ): any;

  InternalServerErrorException(
    message: string,
    options?: HttpExceptionOptions | string,
    lang?: string,
  ): any;

  NotImplementedException(
    message: string,
    options?: HttpExceptionOptions | string,
    lang?: string,
  ): any;

  ImATeapotException(
    message: string,
    options?: HttpExceptionOptions | string,
    lang?: string,
  ): any;

  MethodNotAllowedException(
    message: string,
    options?: HttpExceptionOptions | string,
    lang?: string,
  ): any;

  BadGatewayException(
    message: string,
    options?: HttpExceptionOptions | string,
    lang?: string,
  ): any;

  ServiceUnavailableException(
    message: string,
    options?: HttpExceptionOptions | string,
    lang?: string,
  ): any;

  GatewayTimeoutException(
    message: string,
    options?: HttpExceptionOptions | string,
    lang?: string,
  ): any;

  PreconditionFailedException(
    message: string,
    options?: HttpExceptionOptions | string,
    lang?: string,
  ): any;
}
