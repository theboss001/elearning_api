import { IErrorsResponseFormat } from '@interfaces/errors';
import { ArgumentsHost, ExceptionFilter, Catch, HttpException, HttpStatus } from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import * as Sentry from '@sentry/nestjs';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
	constructor(private readonly httpAdapterHost: HttpAdapterHost) {}

	catch(exception: unknown, host: ArgumentsHost) {
		const { httpAdapter } = this.httpAdapterHost;
		const context = host.switchToHttp();
		const request = context.getRequest();

		// Capture exception with Sentry and add contextual information
		Sentry.withScope(scope => {
			// Add request context
			scope.setContext('http', {
				method: request.method,
				url: httpAdapter.getRequestUrl(request),
				headers: request.headers,
				query: request.query,
				body: request.body,
			});

			// Add user context if available
			if (request.user) {
				scope.setUser({
					id: request.user.id,
					username: request.user.username,
					email: request.user.email,
				});
			}

			// Set tags for better filtering in Sentry
			if (exception instanceof HttpException) {
				scope.setTag('http_status', exception.getStatus());
				scope.setTag('exception_type', 'HttpException');
			} else {
				scope.setTag('exception_type', 'UnhandledException');
			}

			// Capture the exception
			Sentry.captureException(exception);
		});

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
				response: "Something went wrong, we're doing our best to resolve the issue.",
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
