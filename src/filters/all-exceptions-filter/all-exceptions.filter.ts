import { IErrorsResponseFormat } from '@interfaces/errors';
import {
  ArgumentsHost,
  ExceptionFilter,
  Catch,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  constructor(private readonly httpAdapterHost: HttpAdapterHost) {}
  catch(exception: unknown, host: ArgumentsHost) {
    const { httpAdapter } = this.httpAdapterHost;

    const context = host.switchToHttp();
    let payload: IErrorsResponseFormat;

    if (exception instanceof HttpException) {
      payload = {
        response: exception.getResponse(),
        status: exception.getStatus(),
        description: {
          name: exception.name,
          stack: exception.stack,
        },
        cause: exception.cause,
      };
    } else {
      payload = {
        response:
          "Something went wrong, we're doing our best to resolve the issue.",
        status: HttpStatus.INTERNAL_SERVER_ERROR,
      };
    }

    const responseBody = {
      ...payload,
      timestamp: new Date().toISOString(),
      path: httpAdapter.getRequestUrl(context.getRequest()),
    };
    httpAdapter.reply(context.getResponse(), responseBody, payload.status);
  }
}
