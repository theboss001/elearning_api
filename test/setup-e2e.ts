import 'reflect-metadata';

// E2E test setup
beforeAll(async () => {
  // Setup E2E test environment
  process.env.NODE_ENV = 'test';
  process.env.APP_ENV = 'test';
  process.env.DATABASE_SYNCHRONIZE = 'true';
  process.env.DATABASE_LOGGING = 'false';
  process.env.APP_PORT = '3001'; // Use different port for E2E tests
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
