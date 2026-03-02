const winston = require('winston');
const path = require('path');
const fs = require('fs');
const config = require('../../config/default.config');

// Create logs directory if it doesn't exist
const logsDir = path.join(process.cwd(), config.logging.directory);
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// Define log format
const logFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.splat(),
  winston.format.json()
);

// Console format for better readability
const consoleFormat = winston.format.combine(
  winston.format.colorize(),
  winston.format.timestamp({ format: 'HH:mm:ss' }),
  winston.format.printf(({ timestamp, level, message, ...meta }) => {
    let msg = `${timestamp} [${level}]: ${message}`;
    if (Object.keys(meta).length > 0) {
      msg += ` ${JSON.stringify(meta)}`;
    }
    return msg;
  })
);

// Create logger instance
const logger = winston.createLogger({
  level: config.logging.level,
  format: logFormat,
  transports: [
    // File transport for all logs
    new winston.transports.File({
      filename: path.join(logsDir, config.logging.filename),
      maxsize: 10 * 1024 * 1024, // 10MB
      maxFiles: config.logging.maxFiles,
      tailable: true
    }),
    // File transport for errors only
    new winston.transports.File({
      filename: path.join(logsDir, 'error.log'),
      level: 'error',
      maxsize: 10 * 1024 * 1024,
      maxFiles: config.logging.maxFiles
    })
  ]
});

// Add console transport in development
if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: consoleFormat,
    level: process.env.DEBUG === 'true' ? 'debug' : 'info'
  }));
}

// Add custom methods for test logging
logger.testStart = (testName) => {
  logger.info('='.repeat(80));
  logger.info(`TEST STARTED: ${testName}`);
  logger.info('='.repeat(80));
};

logger.testEnd = (testName, status) => {
  logger.info('='.repeat(80));
  logger.info(`TEST ${status.toUpperCase()}: ${testName}`);
  logger.info('='.repeat(80));
};

logger.step = (stepDescription) => {
  logger.info(`STEP: ${stepDescription}`);
};

module.exports = logger;
