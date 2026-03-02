const driver = require('./MiniProgramDriver');
const logger = require('../utils/logger');
const { waitForElement, waitForPage, waitForCondition } = require('../utils/waits');
const { takeScreenshot } = require('../utils/screenshot');
const config = require('../../config/default.config');

/**
 * Base Page class with common functionality
 * All page objects should extend this class
 */
class BasePage {
  constructor() {
    this.driver = driver;
    this.defaultTimeout = config.timeouts.default;
    this.pollInterval = config.timeouts.pollInterval;
  }

  /**
   * Get current page instance
   * @returns {Promise<Object>}
   */
  async getPage() {
    return await this.driver.getCurrentPage();
  }

  /**
   * Wait for element to be present
   * @param {string} selector - CSS selector
   * @param {number} timeout - Timeout in milliseconds
   * @returns {Promise<Object>} Element
   */
  async waitForElement(selector, timeout = this.defaultTimeout) {
    logger.debug(`Waiting for element: ${selector}`);
    const page = await this.getPage();
    return await waitForElement(page, selector, timeout);
  }

  /**
   * Wait for page to load
   * @param {string} pagePath - Expected page path
   * @param {number} timeout - Timeout in milliseconds
   * @returns {Promise<Object>} Page instance
   */
  async waitForPageLoad(pagePath, timeout = this.defaultTimeout) {
    logger.debug(`Waiting for page: ${pagePath}`);
    return await waitForPage(this.driver.getInstance(), pagePath, timeout);
  }

  /**
   * Wait for element to disappear
   * @param {string} selector - CSS selector
   * @param {number} timeout - Timeout in milliseconds
   */
  async waitForElementToDisappear(selector, timeout = this.defaultTimeout) {
    logger.debug(`Waiting for element to disappear: ${selector}`);
    const startTime = Date.now();

    while (Date.now() - startTime < timeout) {
      try {
        const page = await this.getPage();
        const element = await page.$(selector);
        
        if (!element) {
          logger.debug(`Element disappeared: ${selector}`);
          return true;
        }
      } catch (error) {
        logger.debug(`Element disappeared: ${selector}`);
        return true;
      }
      
      await this.sleep(this.pollInterval);
    }

    throw new Error(`Element "${selector}" still visible after ${timeout}ms`);
  }

  /**
   * Click element with retry
   * @param {string} selector - CSS selector
   * @param {number} timeout - Timeout in milliseconds
   */
  async click(selector, timeout = this.defaultTimeout) {
    logger.info(`Clicking element: ${selector}`);
    const element = await this.waitForElement(selector, timeout);
    
    try {
      await element.tap();
      await this.sleep(300); // Small delay after click
      logger.debug(`Clicked element: ${selector}`);
    } catch (error) {
      logger.error(`Failed to click element: ${selector}`, { error: error.message });
      await takeScreenshot(`click-failed-${selector.replace(/[^a-z0-9]/gi, '-')}`);
      throw new Error(`Failed to click element "${selector}": ${error.message}`);
    }
  }

  /**
   * Type text into input field
   * @param {string} selector - CSS selector
   * @param {string} text - Text to type
   * @param {number} timeout - Timeout in milliseconds
   */
  async type(selector, text, timeout = this.defaultTimeout) {
    logger.info(`Typing into element: ${selector}`, { text });
    const element = await this.waitForElement(selector, timeout);
    
    try {
      await element.input(text);
      
      // Verify text was entered
      const value = await element.value();
      if (value !== text) {
        throw new Error(`Text verification failed. Expected: "${text}", Got: "${value}"`);
      }
      
      logger.debug(`Typed text into element: ${selector}`);
    } catch (error) {
      logger.error(`Failed to type into element: ${selector}`, { error: error.message });
      await takeScreenshot(`type-failed-${selector.replace(/[^a-z0-9]/gi, '-')}`);
      throw new Error(`Failed to type in element "${selector}": ${error.message}`);
    }
  }

  /**
   * Get text from element
   * @param {string} selector - CSS selector
   * @param {number} timeout - Timeout in milliseconds
   * @returns {Promise<string>} Element text
   */
  async getText(selector, timeout = this.defaultTimeout) {
    logger.debug(`Getting text from element: ${selector}`);
    const element = await this.waitForElement(selector, timeout);
    
    try {
      const text = await element.text();
      logger.debug(`Got text from element: ${selector}`, { text });
      return text || '';
    } catch (error) {
      logger.error(`Failed to get text from element: ${selector}`, { error: error.message });
      throw new Error(`Failed to get text from "${selector}": ${error.message}`);
    }
  }

  /**
   * Get attribute value from element
   * @param {string} selector - CSS selector
   * @param {string} attribute - Attribute name
   * @param {number} timeout - Timeout in milliseconds
   * @returns {Promise<string>} Attribute value
   */
  async getAttribute(selector, attribute, timeout = this.defaultTimeout) {
    logger.debug(`Getting attribute "${attribute}" from element: ${selector}`);
    const element = await this.waitForElement(selector, timeout);
    
    try {
      const value = await element.attribute(attribute);
      logger.debug(`Got attribute from element: ${selector}`, { attribute, value });
      return value;
    } catch (error) {
      logger.error(`Failed to get attribute from element: ${selector}`, { error: error.message });
      throw error;
    }
  }

  /**
   * Check if element exists
   * @param {string} selector - CSS selector
   * @param {number} timeout - Timeout in milliseconds
   * @returns {Promise<boolean>}
   */
  async isElementPresent(selector, timeout = 2000) {
    try {
      await this.waitForElement(selector, timeout);
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Get all elements matching selector
   * @param {string} selector - CSS selector
   * @returns {Promise<Array>} Array of elements
   */
  async getElements(selector) {
    logger.debug(`Getting all elements: ${selector}`);
    const page = await this.getPage();
    
    try {
      const elements = await page.$$(selector);
      logger.debug(`Found ${elements.length} elements: ${selector}`);
      return elements;
    } catch (error) {
      logger.error(`Failed to get elements: ${selector}`, { error: error.message });
      return [];
    }
  }

  /**
   * Scroll to element
   * @param {string} selector - CSS selector
   */
  async scrollTo(selector) {
    logger.info(`Scrolling to element: ${selector}`);
    const page = await this.getPage();
    
    try {
      await page.scrollTo(selector);
      await this.sleep(500); // Wait for scroll animation
      logger.debug(`Scrolled to element: ${selector}`);
    } catch (error) {
      logger.error(`Failed to scroll to element: ${selector}`, { error: error.message });
      throw error;
    }
  }

  /**
   * Wait for condition to be true
   * @param {Function} conditionFn - Condition function
   * @param {number} timeout - Timeout in milliseconds
   * @param {string} errorMessage - Error message if timeout
   */
  async waitForCondition(conditionFn, timeout = this.defaultTimeout, errorMessage = 'Condition not met') {
    return await waitForCondition(conditionFn, timeout, errorMessage);
  }

  /**
   * Take screenshot
   * @param {string} filename - Screenshot filename
   */
  async takeScreenshot(filename) {
    await takeScreenshot(filename);
  }

  /**
   * Navigate to page
   * @param {string} pagePath - Page path
   */
  async navigate(pagePath) {
    logger.info(`Navigating to page: ${pagePath}`);
    await this.driver.reLaunch(pagePath);
  }

  /**
   * Go back
   */
  async goBack() {
    logger.info('Navigating back');
    await this.driver.navigateBack();
  }

  /**
   * Get current page path
   * @returns {Promise<string>} Current page path
   */
  async getCurrentPagePath() {
    const page = await this.getPage();
    return page.path;
  }

  /**
   * Verify current page
   * @param {string} expectedPath - Expected page path
   * @returns {Promise<boolean>}
   */
  async isOnPage(expectedPath) {
    const currentPath = await this.getCurrentPagePath();
    return currentPath === expectedPath;
  }

  /**
   * Sleep utility
   * @param {number} ms - Milliseconds to sleep
   */
  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

module.exports = BasePage;
