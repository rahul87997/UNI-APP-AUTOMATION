const path = require('path');
const fs = require('fs');
const driver = require('../core/MiniProgramDriver');
const logger = require('./logger');
const config = require('../../config/default.config');

/**
 * Screenshot utility
 */

/**
 * Take screenshot
 * @param {string} filename - Screenshot filename (without extension)
 * @returns {Promise<string>} Screenshot path
 */
async function takeScreenshot(filename) {
  if (!config.screenshot.enabled) {
    logger.debug('Screenshots disabled, skipping');
    return null;
  }

  try {
    // Create screenshots directory if it doesn't exist
    const screenshotDir = path.join(process.cwd(), config.screenshot.directory);
    if (!fs.existsSync(screenshotDir)) {
      fs.mkdirSync(screenshotDir, { recursive: true });
    }

    // Generate filename with timestamp
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const sanitizedFilename = filename.replace(/[^a-z0-9-_]/gi, '-');
    const screenshotPath = path.join(screenshotDir, `${sanitizedFilename}-${timestamp}.${config.screenshot.format}`);

    // Take screenshot
    const page = await driver.getCurrentPage();
    await page.screenshot({ path: screenshotPath });

    logger.info(`Screenshot saved: ${screenshotPath}`);
    return screenshotPath;
  } catch (error) {
    logger.warn(`Failed to take screenshot: ${error.message}`);
    return null;
  }
}

/**
 * Take screenshot on test failure
 * @param {string} testName - Test name
 * @returns {Promise<string>} Screenshot path
 */
async function takeScreenshotOnFailure(testName) {
  const filename = `failed-${testName}`;
  return await takeScreenshot(filename);
}

module.exports = {
  takeScreenshot,
  takeScreenshotOnFailure
};
