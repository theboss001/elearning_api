import { Test, TestingModule } from '@nestjs/testing';
import { UserLogInEventHandler } from './user-login.event.handler';
import { ResendEmailService } from '@modules/email';
import { EnvironmentConfigService } from '@config/environment-config';
import { AppTranslationService } from '@services/i18n';
import { UserLogInEvent } from '../cmd/user-login.event';

describe('UserLogInEventHandler', () => {
	let handler: UserLogInEventHandler;
	let emailService: ResendEmailService;

	const mockEmailService = {
		send: jest.fn().mockResolvedValue(undefined),
	} as unknown as ResendEmailService;

	const mockEnvConfig = {
		getFrontendBaseUrl: jest.fn().mockReturnValue('https://app.example.com'),
	} as unknown as EnvironmentConfigService;

	const mockTranslation = {
		translate: jest.fn().mockImplementation((key: string) => Promise.resolve(`[${key}]`)),
	} as unknown as AppTranslationService;

	beforeEach(async () => {
		const module: TestingModule = await Test.createTestingModule({
			providers: [
				UserLogInEventHandler,
				{ provide: ResendEmailService, useValue: mockEmailService },
				{ provide: EnvironmentConfigService, useValue: mockEnvConfig },
				{ provide: AppTranslationService, useValue: mockTranslation },
			],
		}).compile();

		handler = module.get<UserLogInEventHandler>(UserLogInEventHandler);
		emailService = module.get<ResendEmailService>(ResendEmailService);

		jest.clearAllMocks();
	});

	it('should send login notification email', async () => {
		const user = {
			id: 'user-1',
			email: 'test@example.com',
			preferredLanguage: 'en',
			country: { id: 'cty-1', name: 'Country' },
		} as any;

		const event = new UserLogInEvent(user, 'en', '1.2.3.4', 'UA', 'device-123');

		await handler.handle(event);

		expect(emailService.send).toHaveBeenCalledWith(
			expect.objectContaining({
				to: 'test@example.com',
				template: 'new-connection',
				lang: 'en',
			}),
			expect.objectContaining({
				ipAddress: '1.2.3.4',
				userAgent: 'UA',
				deviceId: 'device-123',
			}),
		);
	});
});
