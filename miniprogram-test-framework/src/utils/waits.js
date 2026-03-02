const logger = require('./logger');
const config = require('../../config/default.config');

/**
 * Smart wait utilities with retry logic
 */

/**
 * Wait for element to be present and visible
 * @param {Object} page - Page instance
 * @param {string} selector - CSS selector
 * @param {number} timeout - Timeout in milliseconds
 * @returns {Promise<Object>} Element
 */
async function waitForElement(page, selector, timeout = config.timeouts.default) {
  const startTime = Date.now();
  const pollInterval = config.timeouts.pollInterval;
  let lastError;

  while (Date.now() - startTime < timeout) {
    try {
      const element = await page.$(selector);
      
      if (element) {
        // Verify element is actually interactable
        try {
          await element.text(); // Try to access element
          logger.debug(`Element found and interactable: ${selector}`);
          return element;
        } catch (e) {
          // Element exists but not ready yet
          lastError = e;
        }
      }
    } catch (error) {
      lastError = error;
    }
    
    await sleep(pollInterval);
  }

  const elapsed = Date.now() - startTime;
  const errorMsg = `Element "${selector}" not found after ${elapsed}ms. Last error: ${lastError?.message || 'None'}`;
  logger.error(errorMsg);
  throw new Error(errorMsg);
}

/**
 * Wait for page to load
 * @param {Object} miniProgram - MiniProgram instance
 * @param {string} pagePath - Expected page path
 * @param {number} timeout - Timeout in milliseconds
 * @returns {Promise<Object>} Page instance
 */
async function waitForPage(miniProgram, pagePath, timeout = config.timeouts.default) {
  const startTime = Date.now();
  const pollInterval = config.timeouts.pollInterval;

  while (Date.now() - startTime < timeout) {
    try {
      const page = await miniProgram.currentPage();
      if (page.path === pagePath) {
        // Wait a bit more for page to stabilize
        await sleep(500);
        logger.debug(`Page loaded: ${pagePath}`);
        return page;
      }
    } catch (error) {
      // Continue waiting
    }
    
    await sleep(pollInterval);
  }

  const currentPage = await miniProgram.currentPage();
  const elapsed = Date.now() - startTime;
  const errorMsg = `Expected page "${pagePath}" but got "${currentPage.path}" after ${elapsed}ms`;
  logger.error(errorMsg);
  throw new Error(errorMsg);
}

/**
 * Wait for element to disappear
 * @param {Object} page - Page instance
 * @param {string} selector - CSS selector
 * @param {number} timeout - Timeout in milliseconds
 * @returns {Promise<boolean>}
 */
async function waitForElementToDisappear(page, selector, timeout = config.timeouts.default) {
  const startTime = Date.now();
  const pollInterval = config.timeouts.pollInterval;

  while (Date.now() - startTime < timeout) {
    try {
      const element = await page.$(selector);
      
      if (!element) {
        logger.debug(`Element disappeared: ${selector}`);
        return true;
      }
    } catch (error) {
      logger.debug(`Element disappeared: ${selector}`);
      return true;
    }
    
    await sleep(pollInterval);
  }

  const elapsed = Date.now() - startTime;
  const errorMsg = `Element "${selector}" still visible after ${elapsed}ms`;
  logger.error(errorMsg);
  throw new Error(errorMsg);
}

/**
 * Wait for condition to be true
 * @param {Function} conditionFn - Condition function that returns boolean
 * @param {number} timeout - Timeout in milliseconds
 * @param {string} errorMessage - Error message if timeout
 * @returns {Promise<boolean>}
 */
async function waitForCondition(conditionFn, timeout = config.timeouts.default, errorMessage = 'Condition not met') {
  const startTime = Date.now();
  const pollInterval = config.timeouts.pollInterval;

  while (Date.now() - startTime < timeout) {
    try {
      const result = await conditionFn();
      if (result) {
        logger.debug('Condition met');
        return true;
      }
    } catch (error) {
      // Continue waiting
    }
    
    await sleep(pollInterval);
  }

  const elapsed = Date.now() - startTime;
  const errorMsg = `${errorMessage} after ${elapsed}ms`;
  logger.error(errorMsg);
  throw new Error(errorMsg);
}

/**
 * Wait for text to be present in element
 * @param {Object} page - Page instance
 * @param {string} selector - CSS selector
 * @param {string} expectedText - Expected text
 * @param {number} timeout - Timeout in milliseconds
 * @returns {Promise<boolean>}
 */
async function waitForText(page, selector, expectedText, timeout = config.timeouts.default) {
  const startTime = Date.now();
  const pollInterval = config.timeouts.pollInterval;

  while (Date.now() - startTime < timeout) {
    try {
      const element = await page.$(selector);
      if (element) {
        const text = await element.text();
        if (text === expectedText) {
          logger.debug(`Text found in element: ${selector}`, { text });
          return true;
        }
      }
    } catch (error) {
      // Continue waiting
    }
    
    await sleep(pollInterval);
  }

  const elapsed = Date.now() - startTime;
  const errorMsg = `Expected text "${expectedText}" not found in "${selector}" after ${elapsed}ms`;
  logger.error(errorMsg);
  throw new Error(errorMsg);
}

/**
 * Wait for multiple elements
 * @param {Object} page - Page instance
 * @param {string} selector - CSS selector
 * @param {number} minCount - Minimum number of elements expected
 * @param {number} timeout - Timeout in milliseconds
 * @returns {Promise<Array>} Array of elements
 */
async function waitForElements(page, selector, minCount = 1, timeout = config.timeouts.default) {
  const startTime = Date.now();
  const pollInterval = config.timeouts.pollInterval;

  while (Date.now() - startTime < timeout) {
    try {
      const elements = await page.$$(selector);
      if (elements && elements.length >= minCount) {
        logger.debug(`Found ${elements.length} elements: ${selector}`);
        return elements;
      }
    } catch (error) {
      // Continue waiting
    }
    
    await sleep(pollInterval);
  }

  const elapsed = Date.now() - startTime;
  const errorMsg = `Expected at least ${minCount} elements "${selector}" but found none after ${elapsed}ms`;
  logger.error(errorMsg);
  throw new Error(errorMsg);
}

/**
 * Retry function with exponential backoff
 * @param {Function} fn - Function to retry
 * @param {number} maxAttempts - Maximum retry attempts
 * @param {number} delay - Initial delay in milliseconds
 * @returns {Promise<any>} Function result
 */
async function retry(fn, maxAttempts = config.retry.maxAttempts, delay = config.retry.initialDelay) {
  let lastError;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      logger.debug(`Attempt ${attempt}/${maxAttempts}`);
      return await fn();
    } catch (error) {
      lastError = error;
      logger.warn(`Attempt ${attempt} failed: ${error.message}`);
      
      if (attempt < maxAttempts) {
        const waitTime = delay * Math.pow(2, attempt - 1); // Exponential backoff
        logger.debug(`Retrying in ${waitTime}ms...`);
        await sleep(waitTime);
      }
    }
  }

  logger.error(`All ${maxAttempts} attempts failed`);
  throw lastError;
}

/**
 * Sleep utility
 * @param {number} ms - Milliseconds to sleep
 */
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

module.exports = {
  waitForElement,
  waitForPage,
  waitForElementToDisappear,
  waitForCondition,
  waitForText,
  waitForElements,
  retry,
  sleep
};
