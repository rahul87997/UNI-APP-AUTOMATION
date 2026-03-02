const logger = require('../src/utils/logger');

/**
 * Global teardown - runs once after all tests
 */
module.exports = async () => {
  // logger.info('='.repeat(80));
  // logger.info('GLOBAL TEARDOWN: Test execution completed');
  // logger.info('='.repeat(80));

  // Add any cleanup logic here
  // For example: close database connections, cleanup temp files, etc.

  logger.info('Global teardown completed');
};
