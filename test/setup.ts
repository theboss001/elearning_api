import 'reflect-metadata';

// Global test setup
beforeAll(async () => {
  // Setup global test environment
  process.env.NODE_ENV = 'test';
  process.env.APP_ENV = 'test';
  process.env.APP_PORT = '3000';
  process.env.APP_NAME = 'elearning-api-test';
  process.env.APP_DESCRIPTION = 'E-Learning API Test Service';
  process.env.APP_VERSION = '1.0.0';
  process.env.APP_AUTHOR = 'DigitDor Team';
  process.env.APP_LICENSE = 'UNLICENSED';
  process.env.APP_COPYRIGHT = '© 2024 DigitDor';
  process.env.APP_CONTACT = 'contact@digitdor.com';

  // Database configuration
  process.env.DATABASE_HOST = 'localhost';
  process.env.DATABASE_PORT = '5432';
  process.env.DATABASE_USERNAME = 'test_user';
  process.env.DATABASE_PASSWORD = 'test_password';
  process.env.DATABASE_NAME = 'elearning_test';
  process.env.DATABASE_SYNCHRONIZE = 'true';
  process.env.DATABASE_LOGGING = 'false';

  // Redis configuration
  process.env.REDIS_HOST = 'localhost';
  process.env.REDIS_PORT = '6379';
  process.env.REDIS_PASSWORD = '';
  process.env.REDIS_DB = '1';

  // Security
  process.env.JWT_SECRET = 'test-jwt-secret-key';
  process.env.JWT_EXPIRES_IN = '1h';

  // CORS
  process.env.CORS_ORIGIN = 'http://localhost:3000';
  process.env.CORS_METHODS = 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS';
  process.env.CORS_CREDENTIALS = 'true';

  // Swagger
  process.env.SWAGGER_ENABLED = 'false';
  process.env.SWAGGER_PATH = 'docs';
  process.env.SWAGGER_TITLE = 'E-Learning API Test';
  process.env.SWAGGER_DESCRIPTION =
    'API documentation for E-Learning platform (Test)';
  process.env.SWAGGER_VERSION = '1.0.0';
});

afterAll(async () => {
  // Cleanup global test environment
});

// Global test utilities
global.testUtils = {
  // Add global test utilities here
  createMockUser: () => ({
    id: 'test-user-id',
    email: 'test@example.com',
    name: 'Test User',
  }),

  createMockCountry: () => ({
    id: 'test-country-id',
    name: 'Test Country',
    code: 'TC',
    continent: 'Test Continent',
  }),

  createMockPaymentMethod: () => ({
    id: 'test-payment-method-id',
    provider: 'TEST_PROVIDER',
    type: 'CARD',
    isActivated: true,
  }),

  createMockTax: () => ({
    id: 'test-tax-id',
    rate: 0.2,
    countryId: 'test-country-id',
  }),
};

// Extend Jest matchers
expect.extend({
  toBeValidUUID(received: string) {
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    const pass = uuidRegex.test(received);

    return {
      message: () =>
        `expected ${received} ${pass ? 'not ' : ''}to be a valid UUID`,
      pass,
    };
  },

  toBeValidDate(received: string | Date) {
    const date = new Date(received);
    const pass = !isNaN(date.getTime());

    return {
      message: () =>
        `expected ${received} ${pass ? 'not ' : ''}to be a valid date`,
      pass,
    };
  },
});

// Declare global types
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace jest {
    interface Matchers<R> {
      toBeValidUUID(): R;
      toBeValidDate(): R;
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace NodeJS {
    interface Global {
      testUtils: {
        createMockUser: () => any;
        createMockCountry: () => any;
        createMockPaymentMethod: () => any;
        createMockTax: () => any;
      };
    }
  }
}
