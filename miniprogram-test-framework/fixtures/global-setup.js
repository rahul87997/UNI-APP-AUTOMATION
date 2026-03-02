const fs = require('fs');
const path = require('path');
const logger = require('../src/utils/logger');

/**
 * Global setup - runs once before all tests
 */
module.exports = async () => {
  // logger.info('='.repeat(80));
  // logger.info('GLOBAL SETUP: Starting test execution');
  // logger.info('='.repeat(80));

  // // Create necessary directories
  // const directories = [
  //   'reports',
  //   'reports/html',
  //   'reports/junit',
  //   'reports/allure',
  //   'reports/screenshots',
  //   'reports/videos',
  //   'logs'
  // ];

  // directories.forEach(dir => {
  //   const dirPath = path.join(process.cwd(), dir);
  //   if (!fs.existsSync(dirPath)) {
  //     fs.mkdirSync(dirPath, { recursive: true });
  //     logger.info(`Created directory: ${dir}`);
  //   }
  // });

  // // Log environment info
  // logger.info('Environment Information:', {
  //   nodeVersion: process.version,
  //   platform: process.platform,
  //   env: process.env.NODE_ENV || 'dev',
  //   cwd: process.cwd()
  // });

  // logger.info('Global setup completed');
};
