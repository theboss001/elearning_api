import { Test, TestingModule } from '@nestjs/testing';
import { HttpAdapterHost } from '@nestjs/core';
import { AllExceptionsFilter } from './all-exceptions.filter';
import { BadRequestException, HttpStatus } from '@nestjs/common';
import * as Sentry from '@sentry/nestjs';

// Mock Sentry
jest.mock('@sentry/nestjs', () => ({
	withScope: jest.fn((callback: (scope: any) => void) => {
		const mockScope = {
			setContext: jest.fn(),
			setUser: jest.fn(),
			setTag: jest.fn(),
		};
		callback(mockScope);
	}),
	captureException: jest.fn(),
}));

describe('AllExceptionsFilter', () => {
	let filter: AllExceptionsFilter;
	let mockHttpAdapterHost: HttpAdapterHost;

	beforeEach(async () => {
		mockHttpAdapterHost = {
			httpAdapter: {
				getRequestUrl: jest.fn().mockReturnValue('/test-url'),
				reply: jest.fn(),
			},
		} as any;

		const module: TestingModule = await Test.createTestingModule({
			providers: [
				AllExceptionsFilter,
				{
					provide: HttpAdapterHost,
					useValue: mockHttpAdapterHost,
				},
			],
		}).compile();

		filter = module.get<AllExceptionsFilter>(AllExceptionsFilter);
	});

	afterEach(() => {
		jest.clearAllMocks();
	});

	describe('Sensitive Data Sanitization', () => {
		it('should sanitize authorization headers', () => {
			const mockRequest = {
				method: 'POST',
				headers: {
					authorization: 'Bearer secret-token',
					'content-type': 'application/json',
				},
				query: {},
				body: {},
			};

			const mockHost = createMockArgumentsHost(mockRequest);
			const exception = new BadRequestException('Test error');

			filter.catch(exception, mockHost);

			// Verify Sentry.withScope was called
			expect(Sentry.withScope).toHaveBeenCalled();

			// Get the callback that was passed to withScope
			const withScopeCallback = (Sentry.withScope as jest.Mock).mock.calls[0][0];
			const mockScope = {
				setContext: jest.fn(),
				setUser: jest.fn(),
				setTag: jest.fn(),
			};

			withScopeCallback(mockScope);

			// Verify that setContext was called with sanitized headers
			expect(mockScope.setContext).toHaveBeenCalledWith(
				'http',
				expect.objectContaining({
					headers: expect.objectContaining({
						authorization: '[REDACTED]',
						'content-type': 'application/json',
					}),
				}),
			);
		});

		it('should sanitize password fields in request body', () => {
			const mockRequest = {
				method: 'POST',
				headers: {},
				query: {},
				body: {
					username: 'testuser',
					password: 'super-secret-password',
					email: 'test@example.com',
				},
			};

			const mockHost = createMockArgumentsHost(mockRequest);
			const exception = new BadRequestException('Test error');

			filter.catch(exception, mockHost);

			const withScopeCallback = (Sentry.withScope as jest.Mock).mock.calls[0][0];
			const mockScope = {
				setContext: jest.fn(),
				setUser: jest.fn(),
				setTag: jest.fn(),
			};

			withScopeCallback(mockScope);

			expect(mockScope.setContext).toHaveBeenCalledWith(
				'http',
				expect.objectContaining({
					body: expect.objectContaining({
						username: 'testuser',
						password: '[REDACTED]',
						email: 'test@example.com',
					}),
				}),
			);
		});

		it('should sanitize nested sensitive fields', () => {
			const mockRequest = {
				method: 'POST',
				headers: {},
				query: {},
				body: {
					user: {
						name: 'John Doe',
						credentials: {
							password: 'secret123',
							apiKey: 'key-123-456',
						},
					},
				},
			};

			const mockHost = createMockArgumentsHost(mockRequest);
			const exception = new BadRequestException('Test error');

			filter.catch(exception, mockHost);

			const withScopeCallback = (Sentry.withScope as jest.Mock).mock.calls[0][0];
			const mockScope = {
				setContext: jest.fn(),
				setUser: jest.fn(),
				setTag: jest.fn(),
			};

			withScopeCallback(mockScope);

			expect(mockScope.setContext).toHaveBeenCalledWith(
				'http',
				expect.objectContaining({
					body: expect.objectContaining({
						user: expect.objectContaining({
							name: 'John Doe',
							credentials: expect.objectContaining({
								password: '[REDACTED]',
								apiKey: '[REDACTED]',
							}),
						}),
					}),
				}),
			);
		});

		it('should sanitize sensitive fields in arrays', () => {
			const mockRequest = {
				method: 'POST',
				headers: {},
				query: {},
				body: {
					users: [
						{
							username: 'user1',
							password: 'pass1',
						},
						{
							username: 'user2',
							password: 'pass2',
						},
					],
				},
			};

			const mockHost = createMockArgumentsHost(mockRequest);
			const exception = new BadRequestException('Test error');

			filter.catch(exception, mockHost);

			const withScopeCallback = (Sentry.withScope as jest.Mock).mock.calls[0][0];
			const mockScope = {
				setContext: jest.fn(),
				setUser: jest.fn(),
				setTag: jest.fn(),
			};

			withScopeCallback(mockScope);

			expect(mockScope.setContext).toHaveBeenCalledWith(
				'http',
				expect.objectContaining({
					body: expect.objectContaining({
						users: expect.arrayContaining([
							expect.objectContaining({
								username: 'user1',
								password: '[REDACTED]',
							}),
							expect.objectContaining({
								username: 'user2',
								password: '[REDACTED]',
							}),
						]),
					}),
				}),
			);
		});

		it('should sanitize multiple sensitive headers', () => {
			const mockRequest = {
				method: 'POST',
				headers: {
					authorization: 'Bearer token',
					cookie: 'session=123',
					'x-api-key': 'api-key-123',
					'content-type': 'application/json',
				},
				query: {},
				body: {},
			};

			const mockHost = createMockArgumentsHost(mockRequest);
			const exception = new BadRequestException('Test error');

			filter.catch(exception, mockHost);

			const withScopeCallback = (Sentry.withScope as jest.Mock).mock.calls[0][0];
			const mockScope = {
				setContext: jest.fn(),
				setUser: jest.fn(),
				setTag: jest.fn(),
			};

			withScopeCallback(mockScope);

			expect(mockScope.setContext).toHaveBeenCalledWith(
				'http',
				expect.objectContaining({
					headers: expect.objectContaining({
						authorization: '[REDACTED]',
						cookie: '[REDACTED]',
						'x-api-key': '[REDACTED]',
						'content-type': 'application/json',
					}),
				}),
			);
		});
	});

	describe('Exception Handling', () => {
		it('should capture HttpException with correct status and tags', () => {
			const mockRequest = {
				method: 'GET',
				headers: {},
				query: {},
				body: {},
			};

			const mockHost = createMockArgumentsHost(mockRequest);
			const exception = new BadRequestException('Bad request error');

			filter.catch(exception, mockHost);

			const withScopeCallback = (Sentry.withScope as jest.Mock).mock.calls[0][0];
			const mockScope = {
				setContext: jest.fn(),
				setUser: jest.fn(),
				setTag: jest.fn(),
			};

			withScopeCallback(mockScope);

			expect(mockScope.setTag).toHaveBeenCalledWith(
				'http_status',
				HttpStatus.BAD_REQUEST,
			);
			expect(mockScope.setTag).toHaveBeenCalledWith(
				'exception_type',
				'HttpException',
			);
		});

		it('should handle non-HTTP exceptions', () => {
			const mockRequest = {
				method: 'GET',
				headers: {},
				query: {},
				body: {},
			};

			const mockHost = createMockArgumentsHost(mockRequest);
			const exception = new Error('Unexpected error');

			filter.catch(exception, mockHost);

			const withScopeCallback = (Sentry.withScope as jest.Mock).mock.calls[0][0];
			const mockScope = {
				setContext: jest.fn(),
				setUser: jest.fn(),
				setTag: jest.fn(),
			};

			withScopeCallback(mockScope);

			expect(mockScope.setTag).toHaveBeenCalledWith(
				'exception_type',
				'UnhandledException',
			);
		});

		it('should add user context when user is present in request', () => {
			const mockRequest = {
				method: 'GET',
				headers: {},
				query: {},
				body: {},
				user: {
					id: '123',
					username: 'testuser',
					email: 'test@example.com',
				},
			};

			const mockHost = createMockArgumentsHost(mockRequest);
			const exception = new BadRequestException('Test error');

			filter.catch(exception, mockHost);

			const withScopeCallback = (Sentry.withScope as jest.Mock).mock.calls[0][0];
			const mockScope = {
				setContext: jest.fn(),
				setUser: jest.fn(),
				setTag: jest.fn(),
			};

			withScopeCallback(mockScope);

			expect(mockScope.setUser).toHaveBeenCalledWith({
				id: '123',
				username: 'testuser',
				email: 'test@example.com',
			});
		});
	});

	// Helper function to create mock ArgumentsHost
	function createMockArgumentsHost(request: any) {
		return {
			switchToHttp: () => ({
				getRequest: () => request,
				getResponse: () => ({}),
			}),
		} as any;
	}
});
