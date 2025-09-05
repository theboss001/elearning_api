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

@Injectable()
export class ExceptionsService implements IHandledExceptions {
  BadRequestException(
    message: string | Record<string, any>,
    options?: HttpExceptionOptions | string,
  ) {
    throw new BadRequestException(message, options);
  }

  UnauthorizedException(
    message: string | Record<string, any>,
    options?: HttpExceptionOptions | string,
  ) {
    throw new UnauthorizedException(message, options);
  }

  NotFoundException(
    message: string | Record<string, any>,
    options?: HttpExceptionOptions | string,
  ) {
    throw new NotFoundException(message, options);
  }

  ForbiddenException(
    message: string | Record<string, any>,
    options?: HttpExceptionOptions | string,
  ) {
    throw new ForbiddenException(message, options);
  }

  NotAcceptableException(
    message: string | Record<string, any>,
    options?: HttpExceptionOptions | string,
  ) {
    throw new NotAcceptableException(message, options);
  }

  RequestTimeoutException(
    message: string | Record<string, any>,
    options?: HttpExceptionOptions | string,
  ) {
    throw new RequestTimeoutException(message, options);
  }

  ConflictException(
    message: string | Record<string, any>,
    options?: HttpExceptionOptions | string,
  ) {
    throw new ConflictException(message, options);
  }

  GoneException(
    message: string | Record<string, any>,
    options?: HttpExceptionOptions | string,
  ) {
    throw new GoneException(message, options);
  }

  HttpVersionNotSupportedException(
    message: string | Record<string, any>,
    options?: HttpExceptionOptions | string,
  ) {
    throw new HttpVersionNotSupportedException(message, options);
  }

  PayloadTooLargeException(
    message: string | Record<string, any>,
    options?: HttpExceptionOptions | string,
  ) {
    throw new PayloadTooLargeException(message, options);
  }

  UnsupportedMediaTypeException(
    message: string,
    options?: HttpExceptionOptions | string,
  ) {
    throw new UnsupportedMediaTypeException(message, options);
  }

  UnprocessableEntityException(
    message: string,
    options?: HttpExceptionOptions | string,
  ) {
    throw new UnprocessableEntityException(message, options);
  }

  InternalServerErrorException(
    message: string,
    options?: HttpExceptionOptions | string,
  ) {
    throw new InternalServerErrorException(message, options);
  }

  NotImplementedException(
    message: string,
    options?: HttpExceptionOptions | string,
  ) {
    throw new NotImplementedException(message, options);
  }

  ImATeapotException(message: string, options?: HttpExceptionOptions | string) {
    throw new ImATeapotException(message, options);
  }

  MethodNotAllowedException(
    message: string,
    options?: HttpExceptionOptions | string,
  ) {
    throw new MethodNotAllowedException(message, options);
  }

  BadGatewayException(
    message: string,
    options?: HttpExceptionOptions | string,
  ) {
    throw new BadGatewayException(message, options);
  }

  ServiceUnavailableException(
    message: string,
    options?: HttpExceptionOptions | string,
  ) {
    throw new ServiceUnavailableException(message, options);
  }

  GatewayTimeoutException(
    message: string,
    options?: HttpExceptionOptions | string,
  ) {
    throw new GatewayTimeoutException(message, options);
  }

  PreconditionFailedException(
    message: string,
    options?: HttpExceptionOptions | string,
  ) {
    throw new PreconditionFailedException(message, options);
  }
}
