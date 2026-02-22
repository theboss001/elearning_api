import { Test, TestingModule } from '@nestjs/testing';
import { ResendEmailService } from './resend-email.service';

describe('ResendEmailService', () => {
	let service: ResendEmailService;

	beforeEach(async () => {
		const module: TestingModule = await Test.createTestingModule({
			providers: [ResendEmailService],
		}).compile();

		service = module.get<ResendEmailService>(ResendEmailService);
	});

	it('should be defined', () => {
		expect(service).toBeDefined();
	});
});
