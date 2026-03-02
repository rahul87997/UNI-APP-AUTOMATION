const driver = require('../src/core/MiniProgramDriver');
const logger = require('../src/utils/logger');
const { takeScreenshotOnFailure } = require('../src/utils/screenshot');

/**
 * Test setup - runs before each test file
 */

// Extend Jest matchers with custom assertions
expect.extend({
  toBeValidPropertyName(received) {
    const pass = typeof received === 'string' && received.length > 0;
    return {
      pass,
      message: () => pass
        ? `Expected ${received} not to be a valid property name`
        : `Expected ${received} to be a valid property name (non-empty string)`
    };
  },

  toContainText(received, expected) {
    const pass = typeof received === 'string' && received.includes(expected);
    return {
      pass,
      message: () => pass
        ? `Expected "${received}" not to contain "${expected}"`
        : `Expected "${received}" to contain "${expected}"`
    };
  }
});

// Global beforeAll hook - launches miniprogram once for all tests
beforeAll(async () => {
  logger.info('='.repeat(60));
  logger.info('LAUNCHING MINIPROGRAM FOR TEST SUITE');
  logger.info('='.repeat(60));
  
  try {
    await driver.launch();
    
    // Additional wait to ensure stability
    logger.info('Waiting for miniprogram to stabilize...');
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    // Verify connection is healthy
    const page = await driver.getCurrentPage();
    logger.info(`Miniprogram ready, current page: ${page.path}`);
    
  } catch (error) {
    logger.error('Failed to launch miniprogram in beforeAll', { error: error.message });
    throw error;
  }
}, 120000); // 2 minute timeout for launch

// Global afterAll hook
afterAll(async () => {
  logger.info('='.repeat(60));
  logger.info('CLOSING MINIPROGRAM AFTER TEST SUITE');
  logger.info('='.repeat(60));
  
  await driver.close();
}, 30000);

// Global afterEach hook - take screenshot on failure
afterEach(async function() {
  // Get test result from Jest's global state
  const state = expect.getState();
  
  // Note: Jest doesn't expose test failure state in afterEach easily
  // Screenshots will be taken manually in tests or via try-catch blocks
});

// Handle uncaught errors
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection:', { reason, promise });
});

process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', { error: error.message, stack: error.stack });
});
