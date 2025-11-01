import 'reflect-metadata';
import * as dotenv from 'dotenv';
import * as path from 'path';
import { Client } from 'pg';

// Load test environment variables
dotenv.config({ path: path.resolve(process.cwd(), '.env.test') });

// E2E test setup
beforeAll(async () => {
	process.env.NODE_ENV = 'test';
	process.env.APP_ENV = 'test';

	// Ensure database schemas exist before tests run
	try {
		const client = new Client({
			host: process.env.DATABASE_HOST || 'localhost',
			port: parseInt(process.env.DATABASE_PORT || '5432'),
			database: process.env.DATABASE_NAME || 'elearning_test',
			user: process.env.DATABASE_USERNAME || 'postgres',
			password: process.env.DATABASE_PASSWORD || 'postgres',
		});

		await client.connect();
		await client.query('CREATE SCHEMA IF NOT EXISTS config');
		await client.end();
	} catch (error) {
		// If schema creation fails, log but don't fail the tests
		// (schema might already exist from global setup)
		console.warn(
			'Schema creation in setup-e2e failed:',
			error instanceof Error ? error.message : String(error),
		);
	}
});

afterAll(async () => {
	// Cleanup E2E test environment
});

// E2E test utilities
global.e2eUtils = {
	// API base URL for E2E tests
	baseUrl: 'http://localhost:3001',

	// Common test data
	testData: {
		countries: {
			valid: {
				name: 'Test Country',
				code: 'TC',
				continent: 'Test Continent',
				region: 'Test Region',
				currencyCode: 'TCD',
				isLandlocked: false,
			},
			invalid: {
				name: '',
				code: 'INVALID',
				continent: '',
			},
		},
		paymentMethods: {
			valid: {
				provider: 'TEST_PROVIDER',
				type: 'CARD',
				isActivated: true,
			},
			invalid: {
				provider: '',
				type: '',
			},
		},
		taxes: {
			valid: {
				rate: 0.2,
				countryId: 'test-country-id',
			},
			invalid: {
				rate: -0.1,
				countryId: '',
			},
		},
	},

	// Helper functions
	helpers: {
		// Generate test data
		generateTestCountry: (overrides = {}) => ({
			name: 'Test Country',
			code: 'TC',
			continent: 'Test Continent',
			region: 'Test Region',
			currencyCode: 'TCD',
			isLandlocked: false,
			...overrides,
		}),

		// Wait for condition
		waitFor: async (condition: () => boolean, timeout = 5000) => {
			const start = Date.now();
			while (Date.now() - start < timeout) {
				if (condition()) return true;
				await new Promise(resolve => setTimeout(resolve, 100));
			}
			return false;
		},

		// Clean up test data
		cleanup: async () => {
			// Add cleanup logic here
		},
	},
};

// Declare global types
declare global {
	// eslint-disable-next-line @typescript-eslint/no-namespace
	namespace NodeJS {
		interface Global {
			e2eUtils: {
				baseUrl: string;
				testData: {
					countries: {
						valid: any;
						invalid: any;
					};
					paymentMethods: {
						valid: any;
						invalid: any;
					};
					taxes: {
						valid: any;
						invalid: any;
					};
				};
				helpers: {
					generateTestCountry: (overrides?: any) => any;
					waitFor: (
						condition: () => boolean,
						timeout?: number,
					) => Promise<boolean>;
					cleanup: () => Promise<void>;
				};
			};
		}
	}
}
