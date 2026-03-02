/**
 * Comprehensive Example Test
 * Demonstrates all framework features and best practices
 */

const { HomePage, SearchPage, PropertyPage } = require('../../../src/pages');
const testData = require('../../../test-data/properties.json');
const logger = require('../../../src/utils/logger');
const { retry } = require('../../../src/utils/waits');
const { assertTextEquals, assertArrayNotEmpty } = require('../../../src/utils/assertions');

describe('Comprehensive Example - All Features', () => {
  let homePage, searchPage, propertyPage;

  beforeAll(() => {
    // Initialize page objects
    homePage = new HomePage();
    searchPage = new SearchPage();
    propertyPage = new PropertyPage();
  });

  describe('Feature 1: Smart Waits and Retries', () => {
    it('should use smart waits for elements', async () => {
      logger.testStart('Smart Waits Example');
      
      await homePage.navigate();
      
      // Smart wait - automatically retries until element appears
      await homePage.waitForElement(homePage.selectors.searchField, 10000);
      
      logger.testEnd('Smart Waits Example', 'passed');
    });

    it('should retry failed operations', async () => {
      logger.testStart('Retry Example');
      
      // Retry with exponential backoff
      const result = await retry(async () => {
        await homePage.closeLoginModal();
        return true;
      }, 3, 1000);
      
      expect(result).toBe(true);
      
      logger.testEnd('Retry Example', 'passed');
    });
  });

  describe('Feature 2: Page Object Model', () => {
    it('should use page objects for clean test code', async () => {
      logger.testStart('Page Object Model Example');
      
      // All selectors and actions are in page objects
      // Tests are readable and maintainable
      await homePage.navigate();
      await homePage.closeLoginModal();
      await homePage.clickSearchBar();
      
      await searchPage.waitForPageLoad();
      expect(await searchPage.isDisplayed()).toBe(true);
      
      logger.testEnd('Page Object Model Example', 'passed');
    });
  });

  describe('Feature 3: Test Data Management', () => {
    it('should use external test data', async () => {
      logger.testStart('Test Data Example');
      
      // Test data from JSON file
      const property = testData.properties[0];
      
      await searchPage.searchFor(property.name);
      await searchPage.clickFirstResult();
      await propertyPage.waitForPageLoad();
      
      const propertyName = await propertyPage.getPropertyName();
      expect(propertyName).toBe(property.expectedName);
      
      logger.testEnd('Test Data Example', 'passed');
    });
  });

  describe('Feature 4: Custom Assertions', () => {
    it('should use custom assertions for better error messages', async () => {
      logger.testStart('Custom Assertions Example');
      
      const propertyName = await propertyPage.getPropertyName();
      const propertyLocation = await propertyPage.getPropertyLocation();
      
      // Custom assertions with descriptive error messages
      assertTextEquals(propertyName, testData.properties[0].expectedName, 'Property Name');
      assertTextEquals(propertyLocation, testData.properties[0].expectedLocation, 'Property Location');
      
      logger.testEnd('Custom Assertions Example', 'passed');
    });
  });

  describe('Feature 5: Logging and Debugging', () => {
    it('should use structured logging', async () => {
      logger.testStart('Logging Example');
      
      // Step-by-step logging
      logger.step('Step 1: Navigate to home');
      await homePage.navigate();
      
      logger.step('Step 2: Open search');
      await homePage.clickSearchBar();
      
      logger.step('Step 3: Verify search page');
      await searchPage.waitForPageLoad();
      
      logger.info('Test completed successfully with detailed logs');
      
      logger.testEnd('Logging Example', 'passed');
    });
  });

  describe('Feature 6: Screenshot on Failure', () => {
    it('should automatically take screenshot on failure', async () => {
      logger.testStart('Screenshot Example');
      
      // This test will pass, but if it fails, screenshot is automatic
      await homePage.navigate();
      const isDisplayed = await homePage.isDisplayed();
      
      expect(isDisplayed).toBe(true);
      
      // Manual screenshot can also be taken
      await homePage.takeScreenshot('manual-screenshot-example');
      
      logger.testEnd('Screenshot Example', 'passed');
    });
  });

  describe('Feature 7: Multiple Assertions', () => {
    it('should verify multiple conditions', async () => {
      logger.testStart('Multiple Assertions Example');
      
      await homePage.navigate();
      await homePage.closeLoginModal();
      await homePage.clickSearchBar();
      await searchPage.waitForPageLoad();
      
      // Multiple assertions in one test
      expect(await searchPage.isDisplayed()).toBe(true);
      expect(await searchPage.isElementPresent(searchPage.selectors.searchInput)).toBe(true);
      expect(await searchPage.getCurrentPagePath()).toBe(searchPage.pagePath);
      
      logger.testEnd('Multiple Assertions Example', 'passed');
    });
  });

  describe('Feature 8: Data-Driven Testing', () => {
    // Test with multiple data sets
    testData.properties.forEach((property, index) => {
      it(`should search for property ${index + 1}: ${property.name}`, async () => {
        logger.testStart(`Data-Driven Test ${index + 1}`);
        
        await homePage.navigate();
        await homePage.closeLoginModal();
        await homePage.clickSearchBar();
        await searchPage.waitForPageLoad();
        
        await searchPage.searchFor(property.name);
        const resultsCount = await searchPage.getResultsCount();
        
        // Verify results exist
        expect(resultsCount).toBeGreaterThan(0);
        assertArrayNotEmpty(await searchPage.getElements(searchPage.selectors.firstResult), 'Search Results');
        
        logger.testEnd(`Data-Driven Test ${index + 1}`, 'passed');
      });
    });
  });

  describe('Feature 9: Conditional Logic', () => {
    it('should handle conditional scenarios', async () => {
      logger.testStart('Conditional Logic Example');
      
      await homePage.navigate();
      
      // Conditional: Close modal only if present
      const isModalPresent = await homePage.isLoginModalVisible();
      if (isModalPresent) {
        logger.info('Login modal is present, closing it');
        await homePage.closeLoginModal();
      } else {
        logger.info('Login modal not present, skipping');
      }
      
      // Continue with test
      await homePage.clickSearchBar();
      await searchPage.waitForPageLoad();
      
      expect(await searchPage.isDisplayed()).toBe(true);
      
      logger.testEnd('Conditional Logic Example', 'passed');
    });
  });

  describe('Feature 10: Error Handling', () => {
    it('should handle errors gracefully', async () => {
      logger.testStart('Error Handling Example');
      
      try {
        await homePage.navigate();
        await homePage.closeLoginModal();
        await homePage.clickSearchBar();
        await searchPage.waitForPageLoad();
        
        // Intentionally search for non-existent element (handled gracefully)
        const isPresent = await searchPage.isElementPresent('.non-existent-element', 1000);
        expect(isPresent).toBe(false);
        
        logger.info('Error handled gracefully');
      } catch (error) {
        logger.error('Test failed with error', { error: error.message });
        throw error;
      }
      
      logger.testEnd('Error Handling Example', 'passed');
    });
  });
});
