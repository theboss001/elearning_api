import { HttpExceptionOptions } from '@nestjs/common';

export interface IHandledExceptions {
  BadRequestException(
    message: string | Record<string, any>,
    options?: HttpExceptionOptions | string,
  ): any;

  UnauthorizedException(
    message: string | Record<string, any>,
    options?: HttpExceptionOptions | string,
  ): any;

  NotFoundException(
    message: string | Record<string, any>,
    options?: HttpExceptionOptions | string,
  ): any;

  ForbiddenException(
    message: string | Record<string, any>,
    options?: HttpExceptionOptions | string,
  ): any;

  NotAcceptableException(
    message: string | Record<string, any>,
    options?: HttpExceptionOptions | string,
  ): any;

  RequestTimeoutException(
    message: string | Record<string, any>,
    options?: HttpExceptionOptions | string,
  ): any;

  ConflictException(
    message: string | Record<string, any>,
    options?: HttpExceptionOptions | string,
  ): any;

  GoneException(
    message: string | Record<string, any>,
    options?: HttpExceptionOptions | string,
  ): any;

  HttpVersionNotSupportedException(
    message: string | Record<string, any>,
    options?: HttpExceptionOptions | string,
  ): any;

  PayloadTooLargeException(
    message: string | Record<string, any>,
    options?: HttpExceptionOptions | string,
  ): any;

  UnsupportedMediaTypeException(
    message: string,
    options?: HttpExceptionOptions | string,
  ): any;

  UnprocessableEntityException(
    message: string,
    options?: HttpExceptionOptions | string,
  ): any;

  InternalServerErrorException(
    message: string,
    options?: HttpExceptionOptions | string,
  ): any;

  NotImplementedException(
    message: string,
    options?: HttpExceptionOptions | string,
  ): any;

  ImATeapotException(
    message: string,
    options?: HttpExceptionOptions | string,
  ): any;

  MethodNotAllowedException(
    message: string,
    options?: HttpExceptionOptions | string,
  ): any;

  BadGatewayException(
    message: string,
    options?: HttpExceptionOptions | string,
  ): any;

  ServiceUnavailableException(
    message: string,
    options?: HttpExceptionOptions | string,
  ): any;

  GatewayTimeoutException(
    message: string,
    options?: HttpExceptionOptions | string,
  ): any;

  PreconditionFailedException(
    message: string,
    options?: HttpExceptionOptions | string,
  ): any;
}
