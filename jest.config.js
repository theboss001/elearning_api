module.exports = {
  // Test environment
  testEnvironment: 'node',
  
  // Module file extensions
  moduleFileExtensions: ['js', 'json', 'ts'],
  
  // Root directory for tests
  rootDir: 'src',
  
  // Test file patterns
  testRegex: '.*\\.spec\\.ts$',
  
  // Transform files
  transform: {
    '^.+\\.(t|j)s$': 'ts-jest',
  },
  
  // Coverage configuration
  collectCoverageFrom: [
    '**/*.(t|j)s',
    '!**/*.spec.ts',
    '!**/*.interface.ts',
    '!**/*.dto.ts',
    '!**/*.entity.ts',
    '!**/*.enum.ts',
    '!**/index.ts',
    '!**/main.ts',
    '!**/seeder.ts',
  ],
  
  // Coverage thresholds
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80,
    },
    // Per-module thresholds
    './modules/countries/': {
      branches: 85,
      functions: 85,
      lines: 85,
      statements: 85,
    },
    './modules/payment-methods/': {
      branches: 85,
      functions: 85,
      lines: 85,
      statements: 85,
    },
    './modules/taxes/': {
      branches: 85,
      functions: 85,
      lines: 85,
      statements: 85,
    },
  },
  
  // Coverage directory
  coverageDirectory: '../coverage',
  
  // Coverage reporters
  coverageReporters: [
    'text',
    'text-summary',
    'html',
    'lcov',
    'json',
  ],
  
  // Setup files
  setupFilesAfterEnv: ['<rootDir>/../test/setup.ts'],
  
  // Module name mapping for path aliases
  moduleNameMapper: {
    '^@app-types/(.*)$': '<rootDir>/types/$1',
    '^@common/(.*)$': '<rootDir>/common/$1',
    '^@config/(.*)$': '<rootDir>/config/$1',
    '^@guards/(.*)$': '<rootDir>/guards/$1',
    '^@middlewares/(.*)$': '<rootDir>/middlewares/$1',
    '^@utils/(.*)$': '<rootDir>/utils/$1',
    '^@validators/(.*)$': '<rootDir>/validators/$1',
    '^@filters/(.*)$': '<rootDir>/filters/$1',
    '^@interfaces/(.*)$': '<rootDir>/interfaces/$1',
    '^@repositories/(.*)$': '<rootDir>/repositories/$1',
    '^@controllers/(.*)$': '<rootDir>/controllers/$1',
    '^@entities/(.*)$': '<rootDir>/entities/$1',
    '^@enums/(.*)$': '<rootDir>/enums/$1',
    '^@exceptions/(.*)$': '<rootDir>/exceptions/$1',
    '^@app/(.*)$': '<rootDir>/app/$1',
    '^@modules/(.*)$': '<rootDir>/modules/$1',
    '^@services/(.*)$': '<rootDir>/services/$1',
  },
  
  // Test timeout
  testTimeout: 10000,
  
  // Verbose output
  verbose: true,
  
  // Clear mocks between tests
  clearMocks: true,
  
  // Restore mocks between tests
  restoreMocks: true,
  
  // Detect open handles
  detectOpenHandles: true,
  
  // Force exit
  forceExit: true,
  
  // Max workers
  maxWorkers: '50%',
  
  // Cache directory
  cacheDirectory: '<rootDir>/../.jest-cache',
  
  // Global setup
  globalSetup: '<rootDir>/../test/global-setup.ts',
  
  // Global teardown
  globalTeardown: '<rootDir>/../test/global-teardown.ts',
};
