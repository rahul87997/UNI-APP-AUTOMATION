module.exports = {
  // Test environment
  testEnvironment: 'node',

  // Test match patterns
  testMatch: [
    '**/tests/**/*.test.js',
    '**/tests/**/*.spec.js'
  ],

  // Setup files
  setupFilesAfterEnv: ['<rootDir>/fixtures/test-setup.js'],
  globalSetup: '<rootDir>/fixtures/global-setup.js',
  globalTeardown: '<rootDir>/fixtures/global-teardown.js',

  // Timeout - increased for WeChat DevTools stability
  testTimeout: 120000,

  // Coverage
  collectCoverage: false,
  collectCoverageFrom: [
    'src/**/*.js',
    '!src/**/*.test.js',
    '!**/node_modules/**'
  ],
  coverageDirectory: 'coverage',
  coverageReporters: ['html', 'text', 'lcov', 'json'],

  // Reporters
  reporters: [
    'default'
  ],

  // Verbose output
  verbose: true,

  // Bail on first failure (set to false for CI)
  bail: false,

  // Run tests serially to avoid connection conflicts
  maxWorkers: 1,

  // Module paths
  moduleDirectories: ['node_modules', 'src'],

  // Clear mocks between tests
  clearMocks: true,
  resetMocks: true,
  restoreMocks: true,

  // Error on deprecated APIs
  errorOnDeprecated: true,

  // Detect open handles
  detectOpenHandles: false,

  // Force exit after tests complete
  forceExit: true
};
