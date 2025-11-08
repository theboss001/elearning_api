import { sanitizeHeaders, sanitizeBody, sanitizeRequest } from './sanitize.util';

describe('Sanitize Utility', () => {
	describe('sanitizeHeaders', () => {
		it('should redact authorization header', () => {
			const headers = {
				authorization: 'Bearer token123',
				'content-type': 'application/json',
			};

			const result = sanitizeHeaders(headers);

			expect(result.authorization).toBe('[REDACTED]');
			expect(result['content-type']).toBe('application/json');
		});

		it('should redact multiple sensitive headers', () => {
			const headers = {
				authorization: 'Bearer token123',
				cookie: 'session=abc123',
				'x-api-key': 'secret-key',
				'content-type': 'application/json',
			};

			const result = sanitizeHeaders(headers);

			expect(result.authorization).toBe('[REDACTED]');
			expect(result.cookie).toBe('[REDACTED]');
			expect(result['x-api-key']).toBe('[REDACTED]');
			expect(result['content-type']).toBe('application/json');
		});

		it('should handle case-insensitive header names', () => {
			const headers = {
				Authorization: 'Bearer token123',
				COOKIE: 'session=abc123',
			};

			const result = sanitizeHeaders(headers);

			expect(result.Authorization).toBe('[REDACTED]');
			expect(result.COOKIE).toBe('[REDACTED]');
		});

		it('should handle empty or null headers', () => {
			expect(sanitizeHeaders(null as any)).toEqual({});
			expect(sanitizeHeaders(undefined as any)).toEqual({});
			expect(sanitizeHeaders({})).toEqual({});
		});
	});

	describe('sanitizeBody', () => {
		it('should redact password field', () => {
			const body = {
				username: 'john.doe',
				password: 'secret123',
				email: 'john@example.com',
			};

			const result = sanitizeBody(body);

			expect(result).toEqual({
				username: 'john.doe',
				password: '[REDACTED]',
				email: 'john@example.com',
			});
		});

		it('should redact multiple sensitive fields', () => {
			const body = {
				username: 'john.doe',
				password: 'secret123',
				token: 'abc123',
				apiKey: 'key123',
				email: 'john@example.com',
			};

			const result = sanitizeBody(body);

			expect(result).toEqual({
				username: 'john.doe',
				password: '[REDACTED]',
				token: '[REDACTED]',
				apiKey: '[REDACTED]',
				email: 'john@example.com',
			});
		});

		it('should recursively sanitize nested objects', () => {
			const body = {
				user: {
					username: 'john.doe',
					password: 'secret123',
					profile: {
						email: 'john@example.com',
						creditCard: '1234-5678-9012-3456',
					},
				},
			};

			const result = sanitizeBody(body);

			expect(result).toEqual({
				user: {
					username: 'john.doe',
					password: '[REDACTED]',
					profile: {
						email: 'john@example.com',
						creditCard: '[REDACTED]',
					},
				},
			});
		});

		it('should sanitize arrays of objects', () => {
			const body = {
				users: [
					{ username: 'john', password: 'pass1' },
					{ username: 'jane', password: 'pass2' },
				],
			};

			const result = sanitizeBody(body);

			expect(result).toEqual({
				users: [
					{
						username: 'john',
						password: '[REDACTED]',
					},
					{
						username: 'jane',
						password: '[REDACTED]',
					},
				],
			});
		});

		it('should handle case-insensitive field names', () => {
			const body = {
				Password: 'secret123',
				AccessToken: 'token123',
			};

			const result = sanitizeBody(body);

			expect(result).toEqual({
				Password: '[REDACTED]',
				AccessToken: '[REDACTED]',
			});
		});

		it('should handle primitive values', () => {
			expect(sanitizeBody('string')).toBe('string');
			expect(sanitizeBody(123)).toBe(123);
			expect(sanitizeBody(null)).toBe(null);
			expect(sanitizeBody(undefined)).toBe(undefined);
		});

		it('should handle empty objects and arrays', () => {
			expect(sanitizeBody({})).toEqual({});
			expect(sanitizeBody([])).toEqual([]);
		});
	});

	describe('sanitizeRequest', () => {
		it('should sanitize both headers and body', () => {
			const request = {
				headers: {
					authorization: 'Bearer token123',
					'content-type': 'application/json',
				},
				body: {
					username: 'john.doe',
					password: 'secret123',
				},
			};

			const result = sanitizeRequest(request);

			expect(result.headers.authorization).toBe('[REDACTED]');
			expect(result.headers['content-type']).toBe('application/json');
			expect(result.body).toEqual({
				username: 'john.doe',
				password: '[REDACTED]',
			});
		});

		it('should handle request with missing headers or body', () => {
			const request = {};

			const result = sanitizeRequest(request);

			expect(result.headers).toEqual({});
			expect(result.body).toBeUndefined();
		});
	});
});
