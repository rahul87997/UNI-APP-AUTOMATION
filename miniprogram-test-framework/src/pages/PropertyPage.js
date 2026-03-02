const BasePage = require('../core/BasePage');
const logger = require('../utils/logger');

/**
 * Property Page Object
 */
class PropertyPage extends BasePage {
  constructor() {
    super();
    this.pagePath = 'pages/PropertyPage/PropertyPage';
  }

  // Selectors
  get selectors() {
    return {
      propertyHeading: '.property-heading',
      propertyLocation: '.property-location',
      priceValue: '.price-value',
      amenitiesSection: '#amenities',
      reviewsSection: '#reviews',
      roomTypeSection: '#room_type',
      enquireButton: '.enquire-btn',
      backButton: '.sticky-back-btn',
      shareButton: '.sticky-share-btn',
      propertyImages: '.property-image-carousel'
    };
  }

  /**
   * Wait for property page to load
   */
  async waitForPageLoad() {
    logger.step('Waiting for Property page to load');
    await super.waitForPageLoad(this.pagePath);
    await this.waitForElement(this.selectors.propertyHeading, 15000);
  }

  /**
   * Get property name
   * @returns {Promise<string>} Property name
   */
  async getPropertyName() {
    logger.step('Getting property name');
    const name = await this.getText(this.selectors.propertyHeading);
    logger.info(`Property name: ${name}`);
    return name;
  }

  /**
   * Get property location
   * @returns {Promise<string>} Property location
   */
  async getPropertyLocation() {
    logger.step('Getting property location');
    const location = await this.getText(this.selectors.propertyLocation);
    logger.info(`Property location: ${location}`);
    return location;
  }

  /**
   * Get property price
   * @returns {Promise<string>} Property price
   */
  async getPropertyPrice() {
    logger.step('Getting property price');
    const price = await this.getText(this.selectors.priceValue);
    logger.info(`Property price: ${price}`);
    return price;
  }

  /**
   * Scroll to amenities section
   */
  async scrollToAmenities() {
    logger.step('Scrolling to amenities section');
    await this.scrollTo(this.selectors.amenitiesSection);
  }

  /**
   * Scroll to reviews section
   */
  async scrollToReviews() {
    logger.step('Scrolling to reviews section');
    await this.scrollTo(this.selectors.reviewsSection);
  }

  /**
   * Scroll to room types section
   */
  async scrollToRoomTypes() {
    logger.step('Scrolling to room types section');
    await this.scrollTo(this.selectors.roomTypeSection);
  }

  /**
   * Click enquire button
   */
  async clickEnquire() {
    logger.step('Clicking enquire button');
    await this.click(this.selectors.enquireButton);
  }

  /**
   * Click back button
   */
  async clickBack() {
    logger.step('Clicking back button');
    await this.click(this.selectors.backButton);
  }

  /**
   * Verify property page is displayed
   * @returns {Promise<boolean>}
   */
  async isDisplayed() {
    return await this.isOnPage(this.pagePath);
  }

  /**
   * Verify property details
   * @param {Object} expectedDetails - Expected property details
   * @param {string} expectedDetails.name - Expected property name
   * @param {string} expectedDetails.location - Expected property location
   * @returns {Promise<Object>} Verification result
   */
  async verifyPropertyDetails(expectedDetails) {
    logger.step('Verifying property details');
    
    const actualName = await this.getPropertyName();
    const actualLocation = await this.getPropertyLocation();
    
    const result = {
      nameMatches: actualName === expectedDetails.name,
      locationMatches: actualLocation === expectedDetails.location,
      actualName,
      actualLocation,
      expectedName: expectedDetails.name,
      expectedLocation: expectedDetails.location
    };
    
    if (result.nameMatches && result.locationMatches) {
      logger.info('Property details verification PASSED');
    } else {
      logger.error('Property details verification FAILED', result);
    }
    
    return result;
  }
}

module.exports = PropertyPage;
