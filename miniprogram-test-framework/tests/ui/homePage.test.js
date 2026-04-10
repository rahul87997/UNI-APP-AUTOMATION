const { test, expect } = require('@playwright/test');
const HomePage = require('../../src/pages/HomePage');
const driver = require('../../src/core/MiniProgramDriver');
const logger = require('../../src/utils/logger');
const {
  Cities,
  Universities,
  Localities,
  Properties,
  TextsForTranslation,
  getRandomEnumValue,
  isChinaDomain,
  getTranslationForLocale
} = require('../../test-data/search-data');

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

test.describe('Home Page UI Tests', () => {
  let homePage;

  test.beforeAll(async () => {
    await driver.launch();
    homePage = new HomePage();
    await homePage.init();
    logger.info('Home Page UI Tests starting');
  });

  test.afterAll(async () => {
    await driver.close();
  });

  test.describe('Home Page: Search Bar Tests', () => {

    test.beforeEach(async () => {
      await homePage.navigateToHome();
    });

    //skipped as login modal is closed in before step
    test.skip('TC_HOME_001 - Verify Login Bottom Sheet Appears and Can Be Closed @Smoke @Regression', async () => {
      logger.testStart('TC_HOME_001 - Verify Login Bottom Sheet Appears and Can Be Closed');
      console.log("Before steps are completed Rahull");
      await homePage.relaunchHome();
      console.log("Relaunch Home steps are completed Rahull");
      await sleep(3000);
      // const backdrop = await homePage.getElement(homePage.selectors.loginModalBackdrop);
      console.log("Gt element Home steps are completed Rahull");
      // expect(backdrop).toBeTruthy();
      logger.info('Login bottom sheet appeared');
      
      const closeBtn = await homePage.getElement(homePage.selectors.loginModalCloseBtn);
      expect(closeBtn).toBeTruthy();
      await closeBtn.tap();
      await sleep(1000);

      const backdropAfterClose = await homePage.getElement(homePage.selectors.loginModalBackdrop);
      expect(backdropAfterClose).toBeFalsy();
      logger.info('Login bottom sheet closed successfully');

      logger.testEnd('TC_HOME_001', 'passed');
    });

    test('TC_HOME_002 - Verify Search by City @Smoke @Regression', async () => {
      logger.testStart('TC_HOME_002 - Verify Search by City');
      
      const cityToSearch = getRandomEnumValue(Cities);
      logger.info(`Searching for city: ${cityToSearch}`);

      const searchPage = await homePage.performSearch(cityToSearch);
      const firstResult = await searchPage.$(homePage.selectors.searchResultItem);
      
      const firstResultValue = await searchPage.$(homePage.selectors.searchResultItemValue);
      if (firstResultValue) {
        const resultText = await firstResultValue.text();
        logger.info(`First result value: ${resultText}`);
        expect(resultText).toEqual(cityToSearch);
      }
      
      await firstResult.tap();
      await sleep(2000);

      const currentPage = await homePage.getCurrentPage();
      logger.info(`Navigated to: ${currentPage.path}`);
      expect(currentPage.path.includes('index')).toBeTruthy();

      const cityCountryInput = await currentPage.$(homePage.selectors.searchInputCityCountry);
      if (cityCountryInput) {
        const inputValue = await cityCountryInput.attribute('value');
        logger.info(`City/Country input value: ${inputValue}`);
        expect(inputValue).toEqual(cityToSearch);
      }

      logger.testEnd('TC_HOME_002', 'passed');
    });

    test('TC_HOME_003 - Verify Search by University @Smoke @Regression', async () => {
      logger.testStart('TC_HOME_003 - Verify Search by University');
      
      const universityToSearch = isChinaDomain() ? Universities.UCL : getRandomEnumValue(Universities);
      logger.info(`Searching for university: ${universityToSearch}`);

      const searchPage = await homePage.performSearch(universityToSearch);
      const firstResult = await searchPage.$(homePage.selectors.searchResultItem);
      
      const firstResultValue = await searchPage.$(homePage.selectors.searchResultItemValue);
      if (firstResultValue) {
        const resultText = await firstResultValue.text();
        logger.info(`First result value: ${resultText}`);
        expect(resultText).toEqual(universityToSearch);
      }
      
      await firstResult.tap();
      await sleep(2000);

      const currentPage = await homePage.getCurrentPage();
      logger.info(`Navigated to: ${currentPage.path}`);
      expect(currentPage.path.includes('index')).toBeTruthy();

      const cityCountryInput = await currentPage.$(homePage.selectors.searchInputCityCountry);
      if (cityCountryInput) {
        const inputValue = await cityCountryInput.attribute('value');
        logger.info(`City/Country input value: ${inputValue}`);
        expect(inputValue).toEqual(universityToSearch);
      }

      logger.testEnd('TC_HOME_003', 'passed');
    });

    test('TC_HOME_004 - Verify Search by Locality @Smoke @Regression', async () => {
      logger.testStart('TC_HOME_004 - Verify Search by Locality');
      
      const localityToSearch = isChinaDomain() ? Localities.Ealing : getRandomEnumValue(Localities);
      logger.info(`Searching for locality: ${localityToSearch}`);

      const searchPage = await homePage.performSearch(localityToSearch);
      const firstResult = await searchPage.$(homePage.selectors.searchResultItem);
      
      const firstResultValue = await searchPage.$(homePage.selectors.searchResultItemValue);
      if (firstResultValue) {
        const resultText = await firstResultValue.text();
        logger.info(`First result value: ${resultText}`);
        expect(resultText).toEqual(localityToSearch);
      }
      
      await firstResult.tap();
      await sleep(2000);

      const currentPage = await homePage.getCurrentPage();
      logger.info(`Navigated to: ${currentPage.path}`);
      expect(currentPage.path.includes('index')).toBeTruthy();

      const cityCountryInput = await currentPage.$(homePage.selectors.searchInputCityCountry);
      if (cityCountryInput) {
        const inputValue = await cityCountryInput.attribute('value');
        logger.info(`City/Country input value: ${inputValue}`);
        expect(inputValue).toEqual(localityToSearch);
      }

      logger.testEnd('TC_HOME_004', 'passed');
    });

    test('TC_HOME_005 - Verify Search by Property @Smoke @Regression', async () => {
      logger.testStart('TC_HOME_005 - Verify Search by Property');
      
      const propertyToSearch = isChinaDomain() ? Properties.ChapterEaling : getRandomEnumValue(Properties);
      logger.info(`Searching for property: ${propertyToSearch}`);

      const searchPage = await homePage.performSearch(propertyToSearch);
      const firstResult = await searchPage.$(homePage.selectors.searchResultItem);
      
      const firstResultValue = await searchPage.$(homePage.selectors.searchResultItemValue);
      if (firstResultValue) {
        const resultText = await firstResultValue.text();
        logger.info(`First result value: ${resultText}`);
        expect(resultText).toEqual(propertyToSearch);
      }
      
      await firstResult.tap();
      await sleep(2000);

      const currentPage = await homePage.getCurrentPage();
      logger.info(`Navigated to: ${currentPage.path}`);
      expect(currentPage.path.includes('Property')).toBeTruthy();

      const cityCountryInput = await currentPage.$(homePage.selectors.searchInputCityCountry);
      if (cityCountryInput) {
        const inputValue = await cityCountryInput.attribute('value');
        logger.info(`City/Country input value: ${inputValue}`);
        expect(inputValue).toEqual(propertyToSearch);
      }

      logger.testEnd('TC_HOME_005', 'passed');
    });

    test('TC_HOME_006 - Verify correct text is entered in search bar @Regression', async () => {
      logger.testStart('TC_HOME_006 - Verify correct text is entered');
      
      const cityToSearch = isChinaDomain() ? Cities.London : getRandomEnumValue(Cities);
      logger.info(`Entering search text: ${cityToSearch}`);

      await homePage.tapElement(homePage.selectors.searchField);
      await sleep(2000);

      const searchPage = await homePage.getCurrentPage();
      const searchInput = await searchPage.$(homePage.selectors.searchInput);
      await searchInput.input(cityToSearch);
      await sleep(1000);

      const enteredText = await searchInput.value();
      logger.info(`Entered text: ${enteredText}`);
      expect(enteredText).toContain(cityToSearch);

      logger.testEnd('TC_HOME_006', 'passed');
    });

    test('TC_HOME_007 - Verify search suggestions appear @Regression', async () => {
      logger.testStart('TC_HOME_007 - Verify search suggestions appear');
      
      const searchTerm = 'London';
      logger.info(`Searching for: ${searchTerm}`);

      await homePage.tapElement(homePage.selectors.searchField);
      await sleep(2000);

      const searchPage = await homePage.getCurrentPage();
      const searchInput = await searchPage.$(homePage.selectors.searchInput);
      await searchInput.input(searchTerm);
      await sleep(2000);

      const searchResults = await searchPage.$$(homePage.selectors.searchResultItem);
      console.log("Rahull", searchResults);
      logger.info(`Found ${searchResults.length} search suggestions`);
      expect(searchResults.length).toBeGreaterThan(0);

      let foundMatch = false;
      for (const result of searchResults) {
        const text = await result.text();
        if (text.toLowerCase().includes(searchTerm.toLowerCase())) {
          foundMatch = true;
          break;
        }
      }
      expect(foundMatch).toBeTruthy();

      logger.testEnd('TC_HOME_007', 'passed');
    });

    test('TC_HOME_008 - Verify top cities seen when clicked on search bar @Regression', async () => {
      logger.testStart('TC_HOME_008 - Verify top cities heading');
      
      await homePage.tapElement(homePage.selectors.searchField);
      await sleep(2000);

      const searchPage = await homePage.getCurrentPage();
      const topCitiesHeading = await searchPage.$(homePage.selectors.topCitiesHeading);
      expect(topCitiesHeading).toBeTruthy();
      
      const text = await topCitiesHeading.text();
      logger.info(`Top Cities heading: ${text}`);

      const expectedText = getTranslationForLocale(TextsForTranslation.TopCitiesHeader);
      expect(text).toEqual(expectedText);

      const topCityItems = await searchPage.$$(homePage.selectors.popularCitySearchItem);
      logger.info(`Top cities count: ${topCityItems.length}`);
      expect(topCityItems.length).toBeGreaterThan(0);

      logger.testEnd('TC_HOME_008', 'passed');
    });

    test('TC_HOME_009 - Verify top cities seen when clicked on search icon @Regression', async () => {
      logger.testStart('TC_HOME_009 - Verify top cities via search icon');
      
      const searchIcon = await homePage.getElement(homePage.selectors.searchIcon);
      if (searchIcon) {
        await searchIcon.tap();
      } else {
        await homePage.tapElement(homePage.selectors.searchField);
      }
      await sleep(2000);

      const searchPage = await homePage.getCurrentPage();
      const topCitiesHeading = await searchPage.$(homePage.selectors.topCitiesHeading);
      expect(topCitiesHeading).toBeTruthy();
      
      const text = await topCitiesHeading.text();
      const expectedText = getTranslationForLocale(TextsForTranslation.TopCitiesHeader);
      expect(text).toEqual(expectedText);

      const topCityItems = await searchPage.$$(homePage.selectors.popularCitySearchItem);
      logger.info(`Top cities count: ${topCityItems.length}`);
      expect(topCityItems.length).toBeGreaterThan(0);

      logger.testEnd('TC_HOME_009', 'passed');
    });

    test('TC_HOME_010 - Verify suggestions disappear on clearing text @Regression', async () => {
      logger.testStart('TC_HOME_010 - Verify clearing text removes suggestions');
      
      const city = isChinaDomain() ? Cities.Edinburgh : getRandomEnumValue(Cities);
      const searchPage = await homePage.enterSearchString(city);
      await sleep(1500);

      await homePage.clearSearchString(searchPage);
      await sleep(1000);

      const suggestions = await searchPage.$(homePage.selectors.searchSuggestions);
      expect(suggestions).toBeFalsy();

      logger.testEnd('TC_HOME_010', 'passed');
    });

    test('TC_HOME_011 - Verify by default all option is selected @Regression', async () => {
      logger.testStart('TC_HOME_011 - Verify default all option selected');
      
      await homePage.tapElement(homePage.selectors.searchField);
      await sleep(2000);

      const searchPage = await homePage.getCurrentPage();
      const allOptionTab = await searchPage.$(homePage.selectors.allOptionTab);
      expect(allOptionTab).toBeTruthy();

      const dataActiveValue = await allOptionTab.attribute('data-active');
      logger.info(`All option data-active attribute: ${dataActiveValue}`);
      expect(dataActiveValue).toBeTruthy();

      logger.testEnd('TC_HOME_011', 'passed');
    });

    test('TC_HOME_012 - Verify city in popular cities are unique @Regression', async () => {
      logger.testStart('TC_HOME_012 - Verify popular cities are unique');
      
      const cityNameArray = await homePage.getListOfPopularCities();
      logger.info(`Found ${cityNameArray.length} popular cities`);

      expect(homePage.verifyCityListIsUnique(cityNameArray)).toBeTruthy();

      logger.testEnd('TC_HOME_012', 'passed');
    });

    test('TC_HOME_013 - Verify recently searched functionality @Smoke @Regression', async () => {
      logger.testStart('TC_HOME_013 - Verify recently searched');
      
      const cityToSearch = isChinaDomain() ? Cities.Edinburgh : getRandomEnumValue(Cities);
      const searchPage = await homePage.performSearch(cityToSearch);
      
      const firstResult = await searchPage.$(homePage.selectors.searchResultItem);
      if (firstResult) {
        await firstResult.tap();
        await sleep(2000);
      }

      await homePage.redirectToHomepage();

      const searchBar = await homePage.getElement(homePage.selectors.searchField);
      expect(searchBar).toBeTruthy();

      await searchBar.tap();
      await sleep(2000);

      const newSearchPage = await homePage.getCurrentPage();
      const recentlySearchedCity = await newSearchPage.$(homePage.selectors.recentlySearchedCity);
      if (recentlySearchedCity) {
        const cityNameInRecentlySearched = await recentlySearchedCity.text();
        logger.info(`Recently searched city: ${cityNameInRecentlySearched}`);

        const expectedCity = isChinaDomain() ? getTranslationForLocale(cityToSearch) : cityToSearch;
        expect(cityNameInRecentlySearched.toLowerCase()).toContain(expectedCity.toLowerCase());

        await recentlySearchedCity.tap();
        await sleep(2000);

        const resultPage = await homePage.getCurrentPage();
        expect(resultPage.path.includes('Search') || resultPage.path.includes('Listing')).toBeTruthy();
      }

      logger.testEnd('TC_HOME_013', 'passed');
    });

    test('TC_HOME_014 - Verify popular city(search suggestion) click adds to recently searched @Smoke @Regression', async () => {
      logger.testStart('TC_HOME_014 - Verify top city to recently searched');
      
      await homePage.tapElement(homePage.selectors.searchField);
      await sleep(2000);

      let searchPage = await homePage.getCurrentPage();
      const popularCityItems = await searchPage.$$(homePage.selectors.popularCitySearchItem);
      expect(popularCityItems.length).toBeGreaterThan(0);
      
      const popularCityName = await popularCityItems[0].text();
      logger.info(`Top city name: ${popularCityName}`);

      await popularCityItems[0].tap();
      await sleep(2000);

      await homePage.redirectToHomepage();

      const searchBar = await homePage.getElement(homePage.selectors.searchField);
      expect(searchBar).toBeTruthy();

      await searchBar.tap();
      await sleep(2000);

      searchPage = await homePage.getCurrentPage();
      const recentlySearchedCity = await searchPage.$(homePage.selectors.recentlySearchedCity);
      if (recentlySearchedCity) {
        const recentlySearchedCityName = await recentlySearchedCity.text();
        logger.info(`Recently searched: ${recentlySearchedCityName}`);
        expect(recentlySearchedCityName.toLowerCase()).toContain(topCityName.toLowerCase().split(' ')[0]);
      }

      logger.testEnd('TC_HOME_014', 'passed');
    });

    test('TC_HOME_015 - Verify placeholder for search bar @Smoke @Regression', async () => {
      logger.testStart('TC_HOME_015 - Verify search bar placeholder');
      
      await homePage.tapElement(homePage.selectors.searchField);
      await sleep(2000);

      const searchPage = await homePage.getCurrentPage();
      const searchInput = await searchPage.$(homePage.selectors.searchInput);
      const placeholderText = await searchInput.attribute('placeholder');
      logger.info(`Placeholder text: ${placeholderText}`);

      const expectedPlaceHolderText = getTranslationForLocale(TextsForTranslation.SearchBarPlaceHolder);
      expect(placeholderText).toEqual(expectedPlaceHolderText);

      logger.testEnd('TC_HOME_015', 'passed');
    });

    test('TC_HOME_016 - Verify search message @Regression', async () => {
      logger.testStart('TC_HOME_016 - Verify search message');
      
      const searchPage = await homePage.enterSearchString('L');
      await sleep(1000);

      const expectedSearchMessage = getTranslationForLocale(TextsForTranslation.SearchMessage);
      const searchMessage = await searchPage.$(homePage.selectors.searchMessage);
      if (searchMessage) {
        const messageText = await searchMessage.text();
        logger.info(`Search message: ${messageText}`);
        expect(messageText).toEqual(expectedSearchMessage);
      }

      logger.testEnd('TC_HOME_016', 'passed');
    });

    test('TC_HOME_017 - Verify Popular Cities Across the Globe section @Regression', async () => {
      logger.testStart('TC_HOME_017 - Popular Cities section group tests');
      const softErrors = [];
      
      await homePage.scrollUntilSearchBarHides();

      const headingText = await homePage.getTextFromElement(homePage.selectors.popularCitiesHeading);
      console.log("Rhaul", headingText);
      if (headingText) {
        
        const expectedHeadingText = getTranslationForLocale(TextsForTranslation.PopularCitiesAcrosstheGlobe);
        if (headingText !== expectedHeadingText) {
          softErrors.push(`Expected heading "${expectedHeadingText}" but got "${headingText}"`);
        }
      } else {
        softErrors.push('Popular Cities heading element not found');
      }

      const subHeadingText = await homePage.getTextFromElement(homePage.selectors.popularCitiesSubHeading);
      console.log("Rahul2",subHeadingText);
      if (subHeadingText) {
        const expectedSubHeadingText = getTranslationForLocale(TextsForTranslation.PopularCitiesAcrosstheGlobeSubHeading);
        if (subHeadingText !== expectedSubHeadingText) {
          softErrors.push(`Expected sub-heading "${expectedSubHeadingText}" but got "${subHeadingText}"`);
        }
      } else {
        softErrors.push('Popular Cities sub-heading element not found');
      }

      const popularCityName = await homePage.clickAndGetPopularCitiesRandomText();
      logger.info(`Clicked on popular city: ${popularCityName}`);

      const searchVerified = await homePage.verifySearchFor(popularCityName);
      if (!searchVerified) {
        softErrors.push(`Expected search results for "${popularCityName}" but verification failed`);
      }

      await homePage.redirectToHomepage();
      await homePage.scrollUntilSearchBarHides();


      const cityNameArray = await homePage.getListOfPopularCitiesHome();
      logger.info(`Found ${cityNameArray.length} cities in Popular Cities section`);
      if (!homePage.verifyCityListIsUnique(cityNameArray)) {
        softErrors.push('City names under Popular Cities section are not unique');
      }

      const countryPills = await homePage.getElements(homePage.selectors.countryPills);
      if (countryPills.length > 0) {
       const randomIndex = Math.min(1, countryPills.length - 1);
        const selectedPill = countryPills[randomIndex];
        await selectedPill.tap();
        await sleep(1000);
        const classAttr = selectedPill ? await selectedPill.attribute('class') : '';
        if (!classAttr || !classAttr.includes('activePill')) {
          softErrors.push('Country pill should be active after selection');
        }
      } else {
        softErrors.push('No country pills found');
      }

      if (softErrors.length > 0) {
        logger.warn(`Test completed with ${softErrors.length} soft errors`);
        softErrors.forEach((err, i) => logger.warn(`  ${i + 1}. ${err}`));
        expect(softErrors.length).toBe(0);
      }

      logger.testEnd('TC_HOME_017', 'passed');
    });
  });
});
