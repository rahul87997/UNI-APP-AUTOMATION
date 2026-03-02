const BasePage = require('../core/BasePage');
const logger = require('../utils/logger');

/**
 * Home Page Object
 */
class HomePage extends BasePage {
  constructor() {
    super();
    this.pagePath = 'pages/Home/Home';
  }

  // Selectors
  get selectors() {
    return {
      loginModalBackdrop: '.bottom-sheet-backdrop',
      loginModalCloseBtn: '.bottom-sheet-backdrop .close-btn',
      searchField: '.search-field',
      searchInput: '.searchInput',
      locationInput: '.search-field input',
      dateField: '.date-field',
      searchButton: '.search-button',
      bottomNav: '.sticky-bar',
      profileButton: '.sticky-bar .icon-button:nth-child(4)'
    };
  }

  /**
   * Navigate to home page
   */
  async navigate() {
    logger.step('Navigating to Home page');
    await super.navigate(`/${this.pagePath}`);
    await this.waitForPageLoad(this.pagePath);
  }

  /**
   * Wait for home page to load
   */
  async waitForPageLoad() {
    logger.step('Waiting for Home page to load');
    await super.waitForPageLoad(this.pagePath);
    await this.waitForElement(this.selectors.searchField);
  }

  /**
   * Close login modal if visible
   * @returns {Promise<boolean>} True if modal was closed
   */
  async closeLoginModal() {
    logger.step('Attempting to close login modal');
    
    try {
      // Wait for modal to appear (max 3 seconds)
      const isPresent = await this.isElementPresent(this.selectors.loginModalBackdrop, 3000);
      
      if (isPresent) {
        await this.click(this.selectors.loginModalCloseBtn);
        await this.waitForElementToDisappear(this.selectors.loginModalBackdrop);
        logger.info('Login modal closed successfully');
        return true;
      } else {
        logger.info('Login modal not present');
        return false;
      }
    } catch (error) {
      logger.warn('Failed to close login modal', { error: error.message });
      return false;
    }
  }

  /**
   * Click search bar
   */
  async clickSearchBar() {
    logger.step('Clicking search bar');
    await this.click(this.selectors.searchField);
  }

  /**
   * Type in location field
   * @param {string} location - Location text
   */
  async typeLocation(location) {
    logger.step(`Typing location: ${location}`);
    await this.type(this.selectors.locationInput, location);
  }

  /**
   * Click search button
   */
  async clickSearchButton() {
    logger.step('Clicking search button');
    await this.click(this.selectors.searchButton);
  }

  /**
   * Click profile button in bottom navigation
   */
  async clickProfileButton() {
    logger.step('Clicking profile button');
    await this.click(this.selectors.profileButton);
  }

  /**
   * Verify home page is displayed
   * @returns {Promise<boolean>}
   */
  async isDisplayed() {
    return await this.isOnPage(this.pagePath);
  }

  /**
   * Check if login modal is visible
   * @returns {Promise<boolean>}
   */
  async isLoginModalVisible() {
    return await this.isElementPresent(this.selectors.loginModalBackdrop, 1000);
  }
}

module.exports = HomePage;
