const { test, expect } = require('@playwright/test');
const HomePage = require('../../src/pages/HomePage');
const SearchPage = require('../../src/pages/SearchPage');
const driver = require('../../src/core/MiniProgramDriver');
const logger = require('../../src/utils/logger');
const { Cities, isChinaDomain } = require('../../test-data/search-data');

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

const leadDetailsFixture = {
  fullName: 'Test User',
  email: 'testuser@example.com',
  countryCode: '+86',
  phoneNumber: '13800138000',
  message: 'Test enquiry message'
};

test.describe('Search Page UI Tests', () => {
  let searchPage;
  let homePage;

  test.beforeAll(async () => {
    await driver.launch();
    homePage = new HomePage();
    searchPage = new SearchPage();
    await homePage.init();
    await searchPage.init();
    logger.info('Search Page UI Tests starting');
  });

  test.afterAll(async () => {
    await driver.close();
  });

  test.describe('Search Page: Enquire Now -> Lead Form Tests', () => {

    test.beforeEach(async () => {
      await searchPage.navigateToHome();
      const searchResultPage = await homePage.performSearch("Sheffield");
      const firstResult = await searchResultPage.$(homePage.selectors.searchResultItem);
      await firstResult.tap();
      await sleep(2000);
      await searchPage.init();
      logger.info('Navigated to search results page');
    });

    test.only('TC_SEARCH_001 - Enquire Now -> Lead Form group tests @Regression', async () => {
      logger.testStart('TC_SEARCH_001 - Lead Form group tests');
      const softErrors = [];

      const propertyCardData = await searchPage.getDataFromPropertyCard();
      logger.info(`Property card data: ${JSON.stringify(propertyCardData)}`);
      await sleep(5000);
      await searchPage.clickEnquireButtonAt(0);
      logger.info('Clicked enquire button');

      const isHappyFlow = await searchPage.isHappyFlowLeadForm();
      logger.info(`Is happy flow: ${isHappyFlow}`);

      const formOpened = await searchPage.isLeadFormOpened();
      if (!formOpened) {
        softErrors.push('Lead form should be visible after clicking enquire button');
      } else {
        logger.info('Lead form opened successfully');
      }

      const leadFormImage = await searchPage.getElement(searchPage.selectors.leadFormImage);
      if (!leadFormImage) {
        softErrors.push('Lead form should display property image');
      } else {
        logger.info('Lead form image found');
        await leadFormImage.tap();
        await sleep(2000);
        
        const propertyPage = await searchPage.getCurrentPage();
        if (propertyPage.path.includes('PropertyPage')) {
          const propertyName = await propertyPage.$('.property-heading');
          if (propertyName) {
            const name = await propertyName.text();
            if (!name.includes(propertyCardData.propertyName.split(',')[0])) {
              softErrors.push(`Property name mismatch: expected to contain "${propertyCardData.propertyName}"`);
            }
          }
          await searchPage.navigateBack();
        }
      }

      await searchPage.clickEnquireButtonAt(0);
      await searchPage.clickTermsLink();
      
      const currentPageAfterTerms = await searchPage.getCurrentPage();
      if (!currentPageAfterTerms.path.includes('terms') && !currentPageAfterTerms.path.includes('WebView')) {
        softErrors.push('Clicking Terms should redirect to terms page');
      } else {
        logger.info('Terms link redirection verified');
        await searchPage.navigateBack();
      }

      await searchPage.clickEnquireButtonAt(0);
      await searchPage.clickPrivacyLink();
      
      const currentPageAfterPrivacy = await searchPage.getCurrentPage();
      if (!currentPageAfterPrivacy.path.includes('privacy') && !currentPageAfterPrivacy.path.includes('WebView')) {
        softErrors.push('Clicking Privacy should redirect to privacy page');
      } else {
        logger.info('Privacy link redirection verified');
        await searchPage.navigateBack();
      }

      await searchPage.clickEnquireButtonAt(0);
      await searchPage.clickCrossButtonLeadForm();
      
      const isFormStillOpen = await searchPage.isLeadFormOpened();
      if (isFormStillOpen) {
        softErrors.push('Lead form should close after clicking the cross button');
      } else {
        logger.info('Lead form closed successfully');
      }

      if (softErrors.length > 0) {
        logger.warn(`Test completed with ${softErrors.length} soft errors`);
        softErrors.forEach((err, i) => logger.warn(`  ${i + 1}. ${err}`));
        expect(softErrors.length).toBe(0);
      }

      logger.testEnd('TC_SEARCH_001', 'passed');
    });

    test('TC_SEARCH_002 - Verify lead form error validation group tests @Regression', async () => {
      logger.testStart('TC_SEARCH_002 - Lead form error validation');
      
      if (isChinaDomain()) {
        logger.info('Test skipped for China domain');
        return;
      }

      const softErrors = [];

      await searchPage.clickEnquireButtonAt(0);
      logger.info('Opened lead form');

      const isHappyFlow = await searchPage.isHappyFlowLeadForm();
      logger.info(`Is happy flow: ${isHappyFlow}`);

      await searchPage.removeCountryCode();
      await searchPage.clickNextButton();
      
      const errorCountAllBlank = await searchPage.getCountOfLeadFormErrors();
      logger.info(`Error count (all blank): ${errorCountAllBlank}`);
      
      if (errorCountAllBlank !== 4) {
        softErrors.push(`Expected 4 validation errors when all fields are blank, got ${errorCountAllBlank}`);
      }

      await searchPage.submitIncompleteLeadForm(leadDetailsFixture, 1);
      const errorCountNameOnly = await searchPage.getCountOfLeadFormErrors();
      logger.info(`Error count (name only): ${errorCountNameOnly}`);
      
      if (errorCountNameOnly !== 3) {
        softErrors.push(`Expected 3 validation errors when only full name is filled, got ${errorCountNameOnly}`);
      }

      await searchPage.submitIncompleteLeadForm(leadDetailsFixture, 2);
      const errorCountNameEmail = await searchPage.getCountOfLeadFormErrors();
      logger.info(`Error count (name + email): ${errorCountNameEmail}`);
      
      if (errorCountNameEmail !== 2) {
        softErrors.push(`Expected 2 validation errors when only full name and email are filled, got ${errorCountNameEmail}`);
      }

      await searchPage.submitIncompleteLeadForm(leadDetailsFixture, 3);
      const errorCountCountryMissing = await searchPage.getCountOfLeadFormErrors();
      logger.info(`Error count (name + email + country): ${errorCountCountryMissing}`);
      
      if (errorCountCountryMissing !== 1) {
        softErrors.push(`Expected 1 validation error when only full name, email, and country code are filled, got ${errorCountCountryMissing}`);
      }

      if (softErrors.length > 0) {
        logger.warn(`Test completed with ${softErrors.length} soft errors`);
        softErrors.forEach((err, i) => logger.warn(`  ${i + 1}. ${err}`));
        expect(softErrors.length).toBe(0);
      }

      logger.testEnd('TC_SEARCH_002', 'passed');
    });
  });

  test.describe('Verify Property Card Components', () => {

    test.beforeEach(async () => {
      await searchPage.navigateToHome();
      await searchPage.searchAndNavigate(Cities.Birmingham);
      logger.info('Navigated to search results for Birmingham');
    });

    test('TC_SEARCH_003 - Verify property count matches actual properties @Smoke @Regression', async () => {
      logger.testStart('TC_SEARCH_003 - Verify property count');

      await searchPage.scrollTillLastInventoryCard();

      const propertyLinks = await searchPage.getAllPropertyNamesAndLinks();
      logger.info(`Found ${propertyLinks.length} property cards`);

      const numberOfProperties = await searchPage.getListedPropertyCount();
      logger.info(`Listed property count: ${numberOfProperties}`);

      expect(propertyLinks.length).toBe(numberOfProperties);

      logger.testEnd('TC_SEARCH_003', 'passed');
    });

    test('TC_SEARCH_004 - Verify property card components and data @Smoke @Regression', async () => {
      logger.testStart('TC_SEARCH_004 - Verify property card components');

      const softErrors = [];

      await searchPage.scrollTillLastInventoryCard();

      const propertyLinks = await searchPage.getAllPropertyNamesAndLinks();
      const uniqueIndexes = searchPage.getUniqueRandomIntsFromInterval(0, propertyLinks.length - 1, 3);

      for (const index of uniqueIndexes) {
        logger.info(`Checking property at index ${index}`);

        const propertyCardData = await searchPage.getPropertyCardData(index);
        const propertyCardTravelETA = await searchPage.getTravelETAOnSearchPage(index);

        const visibilityChecks = [
          { name: 'Shortlist icon', selector: '.shortlist-icon' },
          { name: 'Image', selector: '.property-image' },
          { name: 'Walking ETA', selector: '.walking-eta' },
          { name: 'Driving ETA', selector: '.driving-eta' },
          { name: 'Train ETA', selector: '.train-eta' }
        ];

        for (const check of visibilityChecks) {
          const isVisible = await searchPage.isElementVisibleAtIndex(check.selector, index);
          if (!isVisible) {
            softErrors.push(`${check.name} is not visible on property card at index ${index}`);
          }
        }

        const dataChecks = [
          { name: 'Property name', value: propertyCardData.propertyName },
          { name: 'Property amount', value: propertyCardData.propertyAmount },
          { name: 'Property location', value: propertyCardData.propertyLocation },
          { name: 'Distance from city center', value: propertyCardData.distanceFromCityCenter }
        ];

        for (const check of dataChecks) {
          if (!check.value) {
            softErrors.push(`${check.name} is missing on property card at index ${index}`);
          }
        }

        const propertyPage = await searchPage.openPropertyAtPosition(index + 1);
        if (!propertyPage) continue;

        const propertyNameEl = await searchPage.getElement(searchPage.selectors.propertyName);
        if (propertyNameEl) {
          const propertyPageName = await propertyNameEl.text();
          if (propertyPageName !== propertyCardData.propertyName) {
            softErrors.push(`Property name mismatch at index ${index}`);
          }
        }

        const addressEl = await searchPage.getElement(searchPage.selectors.propertyAddress);
        if (addressEl) {
          const propertyPageLocation = await addressEl.text();
          if (!propertyPageLocation.includes(propertyCardData.propertyLocation)) {
            softErrors.push(`Location mismatch at index ${index}`);
          }
        }

        const amountEl = await searchPage.getElement(searchPage.selectors.propertyAmount);
        if (amountEl) {
          const propertyPageAmount = await amountEl.text();
          if (propertyPageAmount !== propertyCardData.propertyAmount) {
            softErrors.push(`Price mismatch at index ${index}`);
          }
        }

        await sleep(2000);
        const propertyPageTravelETA = await searchPage.getTravelETAOnPropertyPage();
        
        if (propertyPageTravelETA.walkingETA !== propertyCardTravelETA.walkingETA) {
          softErrors.push(`Walking ETA mismatch at index ${index}`);
        }
        if (propertyPageTravelETA.drivingETA !== propertyCardTravelETA.drivingETA) {
          softErrors.push(`Driving ETA mismatch at index ${index}`);
        }
        if (propertyPageTravelETA.trainETA !== propertyCardTravelETA.trainETA) {
          softErrors.push(`Train ETA mismatch at index ${index}`);
        }

        await searchPage.navigateBack();
      }

      if (softErrors.length > 0) {
        logger.warn(`Test completed with ${softErrors.length} soft errors`);
        softErrors.forEach((err, i) => logger.warn(`  ${i + 1}. ${err}`));
        expect(softErrors.length).toBe(0);
      }

      logger.testEnd('TC_SEARCH_004', 'passed');
    });

    test('TC_SEARCH_005 - Verify property distance from university @Regression', async () => {
      logger.testStart('TC_SEARCH_005 - Verify distance from university');

      const softErrors = [];

      const universityName = await searchPage.applyFilter(searchPage.Filter.University, searchPage.FilterType.QuickFilter);
      logger.info(`Applied university filter: ${universityName}`);

      await searchPage.scrollTillLastInventoryCard();

      const propertyLinks = await searchPage.getAllPropertyNamesAndLinks();
      const uniqueIndexes = searchPage.getUniqueRandomIntsFromInterval(0, propertyLinks.length - 1, 3);

      for (const index of uniqueIndexes) {
        const propertyCardData = await searchPage.getPropertyCardData(index);
        await searchPage.openPropertyAtPosition(index + 1);

        const distanceEl = await searchPage.getElement(searchPage.selectors.propertyDistanceFrom);
        if (distanceEl) {
          const propertyPageDistance = await distanceEl.text();
          if (!propertyPageDistance.includes(propertyCardData.distanceFromCityCenter.replace('University', universityName))) {
            softErrors.push(`Distance from university mismatch at index ${index}`);
          }
        }

        await searchPage.navigateBack();
      }

      if (softErrors.length > 0) {
        logger.warn(`Test completed with ${softErrors.length} soft errors`);
        softErrors.forEach((err, i) => logger.warn(`  ${i + 1}. ${err}`));
        expect(softErrors.length).toBe(0);
      }

      logger.testEnd('TC_SEARCH_005', 'passed');
    });

    test('TC_SEARCH_006 - Verify property distance from locality @Regression', async () => {
      logger.testStart('TC_SEARCH_006 - Verify distance from locality');

      const softErrors = [];

      const localityName = await searchPage.applyFilter(searchPage.Filter.Locality, searchPage.FilterType.QuickFilter);
      logger.info(`Applied locality filter: ${localityName}`);

      await searchPage.scrollTillLastInventoryCard();

      const propertyLinks = await searchPage.getAllPropertyNamesAndLinks();
      const uniqueIndexes = searchPage.getUniqueRandomIntsFromInterval(0, propertyLinks.length - 1, 3);

      for (const index of uniqueIndexes) {
        const propertyCardData = await searchPage.getPropertyCardData(index);
        await searchPage.openPropertyAtPosition(index + 1);

        const distanceEl = await searchPage.getElement(searchPage.selectors.propertyDistanceFrom);
        if (distanceEl) {
          const propertyPageDistance = await distanceEl.text();
          if (propertyPageDistance !== propertyCardData.distanceFromCityCenter) {
            softErrors.push(`Distance from locality mismatch at index ${index}`);
          }
        }

        await searchPage.navigateBack();
      }

      if (softErrors.length > 0) {
        logger.warn(`Test completed with ${softErrors.length} soft errors`);
        softErrors.forEach((err, i) => logger.warn(`  ${i + 1}. ${err}`));
        expect(softErrors.length).toBe(0);
      }

      logger.testEnd('TC_SEARCH_006', 'passed');
    });

    test.skip('TC_SEARCH_007 - Verify tags from property card @Regression', async () => {
      logger.testStart('TC_SEARCH_007 - Verify property tags');

      const softErrors = [];

      const propertyLinks = await searchPage.getAllPropertyNamesAndLinks();
      const uniqueIndexes = searchPage.getUniqueRandomIntsFromInterval(0, propertyLinks.length - 1, 3);

      for (const index of uniqueIndexes) {
        const propertyCardTags = await searchPage.getPropertyCardTags(index + 1);
        logger.info(`Property card tags at index ${index}: ${propertyCardTags.join(', ')}`);

        await searchPage.openPropertyAtPosition(index + 1);

        const propertyPageTagElements = await searchPage.getElement(searchPage.selectors.propertyTags);
        const propertyPageTags = [];
        for (const tagEl of propertyPageTagElements) {
          propertyPageTags.push(await tagEl.text());
        }

        for (const tag of propertyCardTags) {
          if (!propertyPageTags.includes(tag)) {
            softErrors.push(`Tag '${tag}' from card not found on property page at index ${index}`);
          }
        }

        await searchPage.navigateBack();
      }

      if (softErrors.length > 0) {
        logger.warn(`Test completed with ${softErrors.length} soft errors`);
        softErrors.forEach((err, i) => logger.warn(`  ${i + 1}. ${err}`));
        expect(softErrors.length).toBe(0);
      }

      logger.testEnd('TC_SEARCH_007', 'passed');
    });

    test.skip('TC_SEARCH_008 - Verify property card carousel @Regression', async () => {
      logger.testStart('TC_SEARCH_008 - Verify carousel');

      const propertyLinks = await searchPage.getAllPropertyNamesAndLinks();
      const uniqueIndexes = searchPage.getUniqueRandomIntsFromInterval(0, propertyLinks.length - 1, 3);

      for (const index of uniqueIndexes) {
        const cards = await searchPage.getElement(searchPage.selectors.propertyCard);
        if (cards.length <= index) continue;

        const card = cards[index];
        const indicators = await card.$('.carousel-indicator div');
        if (indicators.length === 0) continue;

        let activeIndex = 0;

        for (let clickCount = 0; clickCount < indicators.length; clickCount++) {
          const rightArrow = await card.$(searchPage.selectors.propertyCardCarouselArrowRight.split(' ').pop());
          if (rightArrow) {
            await rightArrow.tap();
            await sleep(500);
          }
          activeIndex = (activeIndex + 1) % indicators.length;
        }
      }

      logger.testEnd('TC_SEARCH_008', 'passed');
    });
  });
});
