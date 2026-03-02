const BasePage = require('../core/BasePage');
const logger = require('../utils/logger');

/**
 * Search Page Object
 */
class SearchPage extends BasePage {
  constructor() {
    super();
    this.pagePath = 'pages/SearchFeature/SearchFeature';
  }

  // Selectors
  get selectors() {
    return {
      searchInput: '.searchInput',
      searchResults: '.search-results-wrapper',
      firstResult: '.search-results-wrapper .list-item',
      loadingSpinner: '.loading-wrapper',
      backButton: '[data-testid="search-modal-back-button"]',
      noResults: '.defTextContainer'
    };
  }

  /**
   * Wait for search page to load
   */
  async waitForPageLoad() {
    logger.step('Waiting for Search page to load');
    await super.waitForPageLoad(this.pagePath);
    await this.waitForElement(this.selectors.searchInput);
  }

  /**
   * Search for a query
   * @param {string} query - Search query
   */
  async searchFor(query) {
    logger.step(`Searching for: ${query}`);
    await this.type(this.selectors.searchInput, query);
    await this.waitForSearchResults();
  }

  /**
   * Wait for search results to appear
   */
  async waitForSearchResults() {
    logger.step('Waiting for search results');
    
    // Wait for loading to disappear
    try {
      await this.waitForElementToDisappear(this.selectors.loadingSpinner, 5000);
    } catch (error) {
      // Loading spinner might not appear for cached results
      logger.debug('Loading spinner not found or already disappeared');
    }
    
    // Wait for results to appear
    await this.waitForElement(this.selectors.searchResults, 10000);
    logger.info('Search results loaded');
  }

  /**
   * Click first search result
   */
  async clickFirstResult() {
    logger.step('Clicking first search result');
    await this.click(this.selectors.firstResult);
  }

  /**
   * Click result by index
   * @param {number} index - Result index (0-based)
   */
  async clickResultByIndex(index) {
    logger.step(`Clicking search result at index: ${index}`);
    const results = await this.getElements(this.selectors.firstResult);
    
    if (results.length <= index) {
      throw new Error(`Result index ${index} out of bounds. Found ${results.length} results.`);
    }
    
    await results[index].tap();
  }

  /**
   * Get search results count
   * @returns {Promise<number>} Number of results
   */
  async getResultsCount() {
    logger.step('Getting search results count');
    const results = await this.getElements(this.selectors.firstResult);
    const count = results.length;
    logger.info(`Found ${count} search results`);
    return count;
  }

  /**
   * Get all result names
   * @returns {Promise<Array<string>>} Array of result names
   */
  async getAllResultNames() {
    logger.step('Getting all result names');
    const results = await this.getElements(this.selectors.firstResult);
    const names = [];
    
    for (const result of results) {
      try {
        const text = await result.text();
        names.push(text);
      } catch (error) {
        logger.warn('Failed to get result text', { error: error.message });
      }
    }
    
    logger.info(`Got ${names.length} result names`);
    return names;
  }

  /**
   * Click back button
   */
  async clickBack() {
    logger.step('Clicking back button');
    await this.click(this.selectors.backButton);
  }

  /**
   * Check if no results message is displayed
   * @returns {Promise<boolean>}
   */
  async isNoResultsDisplayed() {
    return await this.isElementPresent(this.selectors.noResults, 2000);
  }

  /**
   * Verify search page is displayed
   * @returns {Promise<boolean>}
   */
  async isDisplayed() {
    return await this.isOnPage(this.pagePath);
  }
}

module.exports = SearchPage;
