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

		const status =
			exception instanceof HttpException
				? exception.getStatus()
				: HttpStatus.INTERNAL_SERVER_ERROR;

		const shouldReportToSentry =
			status >= HttpStatus.INTERNAL_SERVER_ERROR || status === HttpStatus.UNAUTHORIZED;

		if (shouldReportToSentry) {
			Sentry.withScope(scope => {
				scope.setContext('http', {
					method: request.method,
					url: httpAdapter.getRequestUrl(request),
					headers: sanitizeHeaders(request.headers),
					query: request.query,
					body: sanitizeBody(request.body),
				});

				if (request.user) {
					scope.setUser({
						id: request.user.id,
						username: request.user.username,
						email: request.user.email,
					});
				}

				scope.setTag('http_status', status);
				scope.setTag(
					'exception_type',
					exception instanceof HttpException ? 'HttpException' : 'UnhandledException',
				);

				Sentry.captureException(exception);
			});
		}

		const responseBody = {
			response:
				exception instanceof HttpException
					? exception.getResponse()
					: "Something went wrong, we're doing our best to resolve the issue.",
			status,
			timestamp: new Date().toISOString(),
			path: httpAdapter.getRequestUrl(request),
		};
		httpAdapter.reply(context.getResponse(), responseBody, status);
	}
}
