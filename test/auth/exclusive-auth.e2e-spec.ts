import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../../src/app.module';

describe('Exclusive Authentication (E2E)', () => {
	let app: INestApplication;
	let validJwt: string;
	let validApiKey: string;

	beforeAll(async () => {
		const moduleFixture: TestingModule = await Test.createTestingModule({
			imports: [AppModule],
		}).compile();

		app = moduleFixture.createNestApplication();
		app.useGlobalPipes(
			new ValidationPipe({
				transform: true,
				whitelist: true,
				forbidNonWhitelisted: true,
			}),
		);

		await app.init();

		// TODO: Generate valid JWT and API key for tests
		validJwt = 'valid_jwt_token_here';
		validApiKey = process.env.INTERNAL_API_KEY || 'test_api_key';
	});

	afterAll(async () => {
		await app.close();
	});

	describe('Option A: Strict Exclusivity (Mutual Exclusion)', () => {
		it('should accept valid JWT without API key', async () => {
			const response = await request(app.getHttpServer())
				.get('/instructors')
				.set('Authorization', `Bearer ${validJwt}`)
				.expect(200);

			expect(response.body).toBeDefined();
		});

		it('should accept valid API key without JWT', async () => {
			const response = await request(app.getHttpServer())
				.get('/instructors')
				.set('x-api-key', validApiKey)
				.expect(200);

			expect(response.body).toBeDefined();
		});

		it('should REJECT request with both JWT and API key (ambiguous auth)', async () => {
			const response = await request(app.getHttpServer())
				.get('/instructors')
				.set('Authorization', `Bearer ${validJwt}`)
				.set('x-api-key', validApiKey)
				.expect(400);

			expect(response.body.message).toContain('Ambiguous authentication');
			expect(response.body.errorCode).toBe('BAD_REQUEST');
		});

		it('should reject request without any credentials', async () => {
			await request(app.getHttpServer()).get('/instructors').expect(401);
		});

		it('should reject invalid JWT even without API key', async () => {
			await request(app.getHttpServer())
				.get('/instructors')
				.set('Authorization', 'Bearer invalid_token')
				.expect(401);
		});

		it('should reject invalid API key even without JWT', async () => {
			await request(app.getHttpServer())
				.get('/instructors')
				.set('x-api-key', 'invalid_key')
				.expect(401);
		});
	});

	describe('Security: Detect suspicious behavior', () => {
		it('should log warning when both credentials are provided', async () => {
			// This should trigger security monitoring
			const response = await request(app.getHttpServer())
				.get('/instructors')
				.set('Authorization', `Bearer ${validJwt}`)
				.set('x-api-key', validApiKey)
				.expect(400);

			expect(response.body.message).toContain('not both');
		});

		it('should reject with clear error message for dual credentials', async () => {
			const response = await request(app.getHttpServer())
				.get('/instructors')
				.set('Authorization', `Bearer ${validJwt}`)
				.set('x-api-key', 'any_key')
				.expect(400);

			expect(response.body.statusCode).toBe(400);
			expect(response.body.message).toBeDefined();
		});
	});

	describe('Public routes bypass authentication', () => {
		it('should allow access to public routes without credentials', async () => {
			await request(app.getHttpServer()).get('/').expect(200);
		});

		it('should allow public routes even with both credentials', async () => {
			// Public routes bypass all authentication logic
			await request(app.getHttpServer())
				.get('/')
				.set('Authorization', `Bearer ${validJwt}`)
				.set('x-api-key', validApiKey)
				.expect(200);
		});
	});
});
