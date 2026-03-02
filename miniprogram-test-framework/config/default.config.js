require('dotenv').config();

module.exports = {
  // WeChat DevTools configuration
  wechat: {
  //   cliPath: process.env.WECHAT_CLI_PATH,
  //   projectPath: process.env.MP_PROJECT_PATH ,
  //   port: parseInt(process.env.MP_PORT)
  },

  // Timeout configuration
  timeouts: {
    default: parseInt(process.env.DEFAULT_WAIT_TIMEOUT) || 10000,
    short: 5000,
    medium: 15000,
    long: 30000,
    pollInterval: parseInt(process.env.POLL_INTERVAL) || 100
  },

  // Retry configuration
  retry: {
    maxAttempts: parseInt(process.env.RETRY_ATTEMPTS) || 2,
    initialDelay: 1000
  },

  // Screenshot configuration
  screenshot: {
    enabled: process.env.SCREENSHOT_ON_FAILURE === 'true',
    directory: 'reports/screenshots',
    format: 'png'
  },

  // Video recording configuration
  video: {
    enabled: process.env.VIDEO_RECORDING === 'true',
    directory: 'reports/videos'
  },

  // Logging configuration
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    directory: 'logs',
    filename: 'test-execution.log',
    maxFiles: 5,
    maxSize: '10m'
  },

  // Test configuration
  test: {
    timeout: parseInt(process.env.TEST_TIMEOUT) || 30000,
    maxWorkers: parseInt(process.env.MAX_WORKERS) || 2,
    bail: false
  },

  // Report configuration
  reports: {
    html: process.env.GENERATE_HTML_REPORT === 'true',
    allure: process.env.GENERATE_ALLURE_REPORT === 'true',
    junit: process.env.GENERATE_JUNIT_REPORT === 'true',
    directory: 'reports'
  },

  // Environment
  environment: process.env.NODE_ENV || 'dev'
};
