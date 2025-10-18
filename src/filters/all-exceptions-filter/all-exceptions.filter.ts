import { IErrorsResponseFormat } from '@interfaces/errors';
import { ArgumentsHost, ExceptionFilter, Catch, HttpException, HttpStatus } from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import * as Sentry from '@sentry/nestjs';
import { sanitizeHeaders, sanitizeBody } from '@utils/sanitize.util';

/**
 * Global exception filter that captures all exceptions and sends them to Sentry
 * with sanitized context to prevent exposure of sensitive data.
 *
 * Security measures:
 * - Redacts authorization tokens and API keys from headers
 * - Removes passwords, secrets, and PII from request bodies
 * - Recursively sanitizes nested objects and arrays
 * - Maintains useful debugging context while protecting sensitive data
 */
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
				headers: sanitizeHeaders(request.headers),
				query: request.query,
				body: sanitizeBody(request.body),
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
