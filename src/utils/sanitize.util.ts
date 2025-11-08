/**
 * Utility functions for sanitizing sensitive data before logging or sending to external services.
 * Helps prevent exposure of sensitive information like passwords, tokens, and PII.
 */

/**
 * Sensitive header fields that should be redacted
 */
const SENSITIVE_HEADER_FIELDS = [
	'authorization',
	'cookie',
	'set-cookie',
	'x-api-key',
	'api-key',
	'x-auth-token',
	'x-csrf-token',
	'x-xsrf-token',
];

/**
 * Sensitive body fields that should be redacted
 */
const SENSITIVE_BODY_FIELDS = [
	'password',
	'passwordConfirm',
	'currentPassword',
	'newPassword',
	'token',
	'accessToken',
	'refreshToken',
	'apiKey',
	'secret',
	'creditCard',
	'cardNumber',
	'cvv',
	'ssn',
	'socialSecurityNumber',
];

/**
 * Sanitize headers by removing or masking sensitive fields
 * @param headers - The headers object to sanitize
 * @returns Sanitized headers with sensitive fields redacted
 */
export function sanitizeHeaders(headers: Record<string, unknown>): Record<string, unknown> {
	if (!headers || typeof headers !== 'object') {
		return {};
	}

	const sanitized = { ...headers };

	for (const key of Object.keys(sanitized)) {
		const lowerKey = key.toLowerCase();
		if (SENSITIVE_HEADER_FIELDS.includes(lowerKey)) {
			sanitized[key] = '[REDACTED]';
		}
	}

	return sanitized;
}

/**
 * Sanitize body by removing or masking sensitive fields
 * Recursively sanitizes nested objects and arrays
 * @param body - The body object to sanitize
 * @returns Sanitized body with sensitive fields redacted
 */
export function sanitizeBody(body: unknown): unknown {
	if (!body || typeof body !== 'object') {
		return body;
	}

	// Handle arrays
	if (Array.isArray(body)) {
		return body.map(item => sanitizeBody(item));
	}

	const sanitized = { ...(body as Record<string, unknown>) };

	for (const key of Object.keys(sanitized)) {
		const lowerKey = key.toLowerCase();

		// Check if field name matches sensitive patterns
		const isSensitive = SENSITIVE_BODY_FIELDS.some(sensitiveField =>
			lowerKey.includes(sensitiveField.toLowerCase()),
		);

		if (isSensitive) {
			sanitized[key] = '[REDACTED]';
		} else if (typeof sanitized[key] === 'object' && sanitized[key] !== null) {
			// Recursively sanitize nested objects
			sanitized[key] = sanitizeBody(sanitized[key]);
		}
	}

	return sanitized;
}

/**
 * Sanitize an entire request object including headers and body
 * @param request - The request object with headers and body
 * @returns Sanitized request object
 */
export function sanitizeRequest(request: { headers?: Record<string, unknown>; body?: unknown }): {
	headers: Record<string, unknown>;
	body: unknown;
} {
	return {
		headers: sanitizeHeaders(request.headers || {}),
		body: sanitizeBody(request.body),
	};
}
