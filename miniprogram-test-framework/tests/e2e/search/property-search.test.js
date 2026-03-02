const HomePage = require('../../../src/pages/HomePage');
const SearchPage = require('../../../src/pages/SearchPage');
const PropertyPage = require('../../../src/pages/PropertyPage');
const testData = require('../../../test-data/properties.json');
const logger = require('../../../src/utils/logger');

describe('Property Search E2E Tests', () => {
  let homePage;
  let searchPage;
  let propertyPage;

  beforeAll(async () => {
    homePage = new HomePage();
    searchPage = new SearchPage();
    propertyPage = new PropertyPage();
  });

  describe('Search Flow - Chapter Ealing, London', () => {
    const property = testData.properties[0];

    it('should load home page successfully', async () => {
      logger.testStart('Load Home Page');
      
      try {
        await homePage.navigate();
        const isDisplayed = await homePage.isDisplayed();
        
        expect(isDisplayed).toBe(true);
        logger.testEnd('Load Home Page', 'passed');
      } catch (error) {
        logger.error('Test failed', { error: error.message });
        await homePage.takeScreenshot('load-home-page-failed');
        throw error;
      }
    });

    it('should close login modal if present', async () => {
      logger.testStart('Close Login Modal');
      
      try {
        const wasClosed = await homePage.closeLoginModal();
        const isModalVisible = await homePage.isLoginModalVisible();
        
        expect(isModalVisible).toBe(false);
        logger.testEnd('Close Login Modal', 'passed');
      } catch (error) {
        logger.error('Test failed', { error: error.message });
        await homePage.takeScreenshot('close-login-modal-failed');
        throw error;
      }
    });

    it('should navigate to search page when clicking search bar', async () => {
      logger.testStart('Navigate to Search Page');
      
      try {
        await homePage.clickSearchBar();
        await searchPage.waitForPageLoad();
        
        const isDisplayed = await searchPage.isDisplayed();
        expect(isDisplayed).toBe(true);
        
        logger.testEnd('Navigate to Search Page', 'passed');
      } catch (error) {
        logger.error('Test failed', { error: error.message });
        await searchPage.takeScreenshot('navigate-to-search-failed');
        throw error;
      }
    });

    it('should display search results for property query', async () => {
      logger.testStart('Search for Property');
      
      try {
        await searchPage.searchFor(property.name);
        
        const resultsCount = await searchPage.getResultsCount();
        expect(resultsCount).toBeGreaterThan(0);
        
        logger.info(`Found ${resultsCount} search results`);
        logger.testEnd('Search for Property', 'passed');
      } catch (error) {
        logger.error('Test failed', { error: error.message });
        await searchPage.takeScreenshot('search-for-property-failed');
        throw error;
      }
    });

    it('should navigate to property page when clicking first result', async () => {
      logger.testStart('Navigate to Property Page');
      
      try {
        await searchPage.clickFirstResult();
        await propertyPage.waitForPageLoad();
        
        const isDisplayed = await propertyPage.isDisplayed();
        expect(isDisplayed).toBe(true);
        
        logger.testEnd('Navigate to Property Page', 'passed');
      } catch (error) {
        logger.error('Test failed', { error: error.message });
        await propertyPage.takeScreenshot('navigate-to-property-failed');
        throw error;
      }
    });

    it('should display correct property name', async () => {
      logger.testStart('Verify Property Name');
      
      try {
        const propertyName = await propertyPage.getPropertyName();
        
        expect(propertyName).toBe(property.expectedName);
        expect(propertyName).toBeValidPropertyName();
        
        logger.info(`Property name verified: ${propertyName}`);
        logger.testEnd('Verify Property Name', 'passed');
      } catch (error) {
        logger.error('Test failed', { error: error.message });
        await propertyPage.takeScreenshot('verify-property-name-failed');
        throw error;
      }
    });

    it('should display correct property location', async () => {
      logger.testStart('Verify Property Location');
      
      try {
        const propertyLocation = await propertyPage.getPropertyLocation();
        
        expect(propertyLocation).toBe(property.expectedLocation);
        
        logger.info(`Property location verified: ${propertyLocation}`);
        logger.testEnd('Verify Property Location', 'passed');
      } catch (error) {
        logger.error('Test failed', { error: error.message });
        await propertyPage.takeScreenshot('verify-property-location-failed');
        throw error;
      }
    });

    it('should verify all property details at once', async () => {
      logger.testStart('Verify All Property Details');
      
      try {
        const verificationResult = await propertyPage.verifyPropertyDetails({
          name: property.expectedName,
          location: property.expectedLocation
        });
        
        expect(verificationResult.nameMatches).toBe(true);
        expect(verificationResult.locationMatches).toBe(true);
        
        logger.testEnd('Verify All Property Details', 'passed');
      } catch (error) {
        logger.error('Test failed', { error: error.message });
        await propertyPage.takeScreenshot('verify-all-details-failed');
        throw error;
      }
    });
  });

  describe('Property Page Interactions', () => {
    it('should scroll to amenities section', async () => {
      logger.testStart('Scroll to Amenities');
      
      try {
        await propertyPage.scrollToAmenities();
        
        // Verify amenities section is visible
        const isPresent = await propertyPage.isElementPresent(
          propertyPage.selectors.amenitiesSection,
          2000
        );
        expect(isPresent).toBe(true);
        
        logger.testEnd('Scroll to Amenities', 'passed');
      } catch (error) {
        logger.error('Test failed', { error: error.message });
        await propertyPage.takeScreenshot('scroll-to-amenities-failed');
        throw error;
      }
    });

    it('should scroll to room types section', async () => {
      logger.testStart('Scroll to Room Types');
      
      try {
        await propertyPage.scrollToRoomTypes();
        
        // Verify room types section is visible
        const isPresent = await propertyPage.isElementPresent(
          propertyPage.selectors.roomTypeSection,
          2000
        );
        expect(isPresent).toBe(true);
        
        logger.testEnd('Scroll to Room Types', 'passed');
      } catch (error) {
        logger.error('Test failed', { error: error.message });
        await propertyPage.takeScreenshot('scroll-to-room-types-failed');
        throw error;
      }
    });
  });
});
