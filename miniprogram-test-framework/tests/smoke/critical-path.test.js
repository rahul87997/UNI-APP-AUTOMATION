const HomePage = require('../../src/pages/HomePage');
const SearchPage = require('../../src/pages/SearchPage');
const PropertyPage = require('../../src/pages/PropertyPage');
const testData = require('../../test-data/properties.json');
const logger = require('../../src/utils/logger');

/**
 * Smoke Tests - Critical Path
 * These tests verify the most critical user journeys
 */
describe('Smoke Tests - Critical Path', () => {
  let homePage, searchPage, propertyPage;

  beforeAll(() => {
    homePage = new HomePage();
    searchPage = new SearchPage();
    propertyPage = new PropertyPage();
  });

  it('should complete full property search journey', async () => {
    logger.testStart('Critical Path: Full Property Search Journey');
    
    const property = testData.properties[0];

    // Step 1: Navigate to home page
    logger.step('Step 1: Navigate to home page');
    await homePage.navigate();
    expect(await homePage.isDisplayed()).toBe(true);

    // Step 2: Close login modal
    logger.step('Step 2: Close login modal');
    await homePage.closeLoginModal();

    // Step 3: Open search
    logger.step('Step 3: Open search');
    await homePage.clickSearchBar();
    await searchPage.waitForPageLoad();
    expect(await searchPage.isDisplayed()).toBe(true);

    // Step 4: Search for property
    logger.step(`Step 4: Search for "${property.name}"`);
    await searchPage.searchFor(property.name);
    const resultsCount = await searchPage.getResultsCount();
    expect(resultsCount).toBeGreaterThan(0);

    // Step 5: Open property details
    logger.step('Step 5: Open property details');
    await searchPage.clickFirstResult();
    await propertyPage.waitForPageLoad();
    expect(await propertyPage.isDisplayed()).toBe(true);

    // Step 6: Verify property details
    logger.step('Step 6: Verify property details');
    const propertyName = await propertyPage.getPropertyName();
    const propertyLocation = await propertyPage.getPropertyLocation();
    
    expect(propertyName).toBe(property.expectedName);
    expect(propertyLocation).toBe(property.expectedLocation);

    logger.testEnd('Critical Path: Full Property Search Journey', 'passed');
  });

  it('should handle search with no results gracefully', async () => {
    logger.testStart('Critical Path: No Results Handling');

    // Navigate to search
    await homePage.navigate();
    await homePage.closeLoginModal();
    await homePage.clickSearchBar();
    await searchPage.waitForPageLoad();

    // Search for non-existent property
    await searchPage.searchFor('xyznonexistentproperty123');
    
    // Should either show no results message or have 0 results
    const resultsCount = await searchPage.getResultsCount();
    const noResultsDisplayed = await searchPage.isNoResultsDisplayed();
    
    expect(resultsCount === 0 || noResultsDisplayed).toBe(true);

    logger.testEnd('Critical Path: No Results Handling', 'passed');
  });
});
