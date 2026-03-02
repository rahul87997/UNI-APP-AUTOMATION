/**
 * Simple Search Test - Minimal test to verify framework works
 * This test mirrors the automation.poc.js flow
 */

const driver = require('../../../src/core/MiniProgramDriver');
const logger = require('../../../src/utils/logger');

// Helper function
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

describe('Simple Search Test', () => {
  let miniProgram;
  let page;

  beforeAll(async () => {
    // Driver is already launched by test-setup.js
    miniProgram = driver.getInstance();
    logger.info('Test suite starting, miniprogram instance obtained');
  });

  it('should complete full search flow', async () => {
    logger.testStart('Full Search Flow');
    
    try {
      // 1. Get current page
      logger.info('Step 1: Getting current page');
      page = await miniProgram.currentPage();
      logger.info(`Current page: ${page.path}`);
      
      // 2. Wait for page to fully load
      await sleep(3000);
      
      // 3. Close login modal if present
      logger.info('Step 2: Closing login modal');
      const backdrop = await page.$('.bottom-sheet-backdrop');
      if (backdrop) {
        const closeBtn = await page.$('.bottom-sheet-backdrop .close-btn');
        if (closeBtn) {
          await closeBtn.tap();
          logger.info('Login modal closed');
          await sleep(1000);
        }
      } else {
        logger.info('Login modal not present');
      }
      
      // 4. Click search bar
      logger.info('Step 3: Clicking search bar');
      const searchField = await page.$('.search-field');
      expect(searchField).toBeTruthy();
      await searchField.tap();
      await sleep(2000);
      
      // 5. Get search page
      logger.info('Step 4: Getting search page');
      const searchPage = await miniProgram.currentPage();
      logger.info(`Search page: ${searchPage.path}`);
      
      // 6. Type search query
      logger.info('Step 5: Typing search query');
      const searchInput = await searchPage.$('.searchInput');
      expect(searchInput).toBeTruthy();
      await searchInput.input('chapter ealing, london');
      await sleep(2000);
      
      // 7. Click first result
      logger.info('Step 6: Clicking first search result');
      const firstResult = await searchPage.$('.search-results-wrapper .list-item');
      expect(firstResult).toBeTruthy();
      await firstResult.tap();
      await sleep(4000);
      
      // 8. Verify property page
      logger.info('Step 7: Verifying property page');
      const propertyPage = await miniProgram.currentPage();
      logger.info(`Property page: ${propertyPage.path}`);
      expect(propertyPage.path).toBe('pages/PropertyPage/PropertyPage');
      
      // 9. Get property name
      logger.info('Step 8: Getting property name');
      const propertyHeading = await propertyPage.$('.property-heading');
      expect(propertyHeading).toBeTruthy();
      const propertyName = await propertyHeading.text();
      logger.info(`Property name: ${propertyName}`);
      expect(propertyName).toBe('Chapter Ealing, London');
      
      // 10. Get property location
      logger.info('Step 9: Getting property location');
      const propertyLocation = await propertyPage.$('.property-location');
      expect(propertyLocation).toBeTruthy();
      const locationText = await propertyLocation.text();
      logger.info(`Property location: ${locationText}`);
      expect(locationText).toBe('3, Victoria Rd, 伦敦, W3 6UN, 英国');
      
      logger.testEnd('Full Search Flow', 'passed');
      
    } catch (error) {
      logger.error('Test failed', { error: error.message });
      logger.testEnd('Full Search Flow', 'failed');
      throw error;
    }
  }, 180000); // 3 minute timeout for this test
});
