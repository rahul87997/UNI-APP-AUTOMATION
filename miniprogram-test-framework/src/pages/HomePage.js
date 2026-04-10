const driver = require('../core/MiniProgramDriver');
const logger = require('../utils/logger');

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

class HomePage {
  constructor() {
    this.miniProgram = null;
    this.page = null;
  }

  selectors = {
    searchField: '.search-field',
    loginModalBackdrop: '.bottom-sheet-backdrop',
    loginModalCloseBtn: '.bottom-sheet-backdrop .close-btn',
    bottomNav: '.sticky-bar',
    bottomNavIcons: '.sticky-bar .icon-button',
    countryPills: ".popularCitiesSection .pill",
    cityCards: '.popular-cities-section .city-card',
    cityCardName: '.popular-cities-section .city-card .city-name',
    searchInput: '.searchInput',
    searchInputCityCountry: 'input[placeholder="选择国家/城市"]',
    searchResults: '.search-results-wrapper',
    searchResultItem: '.listItem',
    searchResultItemValue: '.search-results-wrapper .listItem .primaryName',
    searchResultCity: '.search-results-wrapper .list-item.city',
    searchResultUniversity: '.search-results-wrapper .list-item.university',
    searchResultLocality: '.search-results-wrapper .list-item.locality',
    searchResultProperty: '.search-results-wrapper .list-item.property',
    searchIcon: '.search-icon',
    topCitiesSection: '[id*="popular-cities-section"]',
    topCitiesHeading: '[id*="popular-cities-title"]',
    popularCitySearchItem: 'view.panel:not([hidden]) .panelText text',
    searchbarCrossButton: '.search-clear-btn',
    searchSuggestions: '.search-suggestions',
    allOptionTab: '[data-value="ALL"]',
    recentlySearchedSection: '.recently-searched',
    recentlySearchedCity: '.recently-searched .city-item',
    searchMessage: 'text',
    popularCitiesHeading: '.popularCitiesSection .title',
    popularCitiesSubHeading: '.popularCitiesSection .subtitle',
    popularCitiesPillText: '.popularCitiesSection .pill text',
    popularCitiesCityCard: '.popularCitiesSection .cityTile',
    popularCitiesCityNameEn: '.popularCitiesSection .cityTile .cityName',
    popularCitiesCityNameCn: '.popularCitiesSection .cityTile .cityNameZh',
    popularCitiesCountryList: '.popularCitiesSection .countryIcon',
    popularCitiesCarousel: '.popularCitiesSection .carousel',
    popularCitiesCarouselArrow: '.popularCitiesSection .carousel-arrow',
  };

  async init() {
    this.miniProgram = driver.getInstance();
    this.page = await this.miniProgram.currentPage();
    return this;
  }

  async closeLoginModalIfPresent() {
    try {
      const backdrop = await this.page.$(this.selectors.loginModalBackdrop);
      if (backdrop) {
        const closeBtn = await this.page.$(this.selectors.loginModalCloseBtn);
        if (closeBtn) {
          await closeBtn.tap();
          await sleep(1000);
        }
      }
    } catch (e) {}
  }

  async navigateToHome() {
    this.page = await this.miniProgram.currentPage();
    if (this.page.path !== 'pages/Home/Home') {
      await this.miniProgram.reLaunch('/pages/Home/Home');
      await sleep(2000);
      this.page = await this.miniProgram.currentPage();
    }
    await this.closeLoginModalIfPresent();
    return this.page;
  }

  async relaunchHome() {
    await this.miniProgram.reLaunch('/pages/Home/Home');
    await sleep(2000);
    this.page = await this.miniProgram.currentPage();
    return this.page;
  }

  async performSearch(searchTerm) {
    const searchField = await this.page.$(this.selectors.searchField);
    await searchField.tap();
    await sleep(2000);
    const searchPage = await this.miniProgram.currentPage();
    const searchInput = await searchPage.$(this.selectors.searchInput);
    await searchInput.input(searchTerm);
    await sleep(2000);
    return searchPage;
  }

  async enterSearchString(searchTerm) {
    const searchField = await this.page.$(this.selectors.searchField);
    await searchField.tap();
    await sleep(1500);
    const searchPage = await this.miniProgram.currentPage();
    const searchInput = await searchPage.$(this.selectors.searchInput);
    await searchInput.input(searchTerm);
    await sleep(1500);
    return searchPage;
  }

  async clearSearchString(searchPage) {
    const searchInput = await searchPage.$(this.selectors.searchInput);
    if (searchInput) {
      await searchInput.input('');
    }
  }

  async getListOfPopularCities() {
    const cityItems = await this.page.$$(this.selectors.popularCitiesPillText);
    const cityNames = [];
    for (const item of cityItems) {
      const name = await item.text();
      cityNames.push(name);
    }
    return cityNames;
  }

  verifyCityListIsUnique(cityArray) {
    const uniqueCities = [...new Set(cityArray)];
    return uniqueCities.length === cityArray.length;
  }

  async redirectToHomepage() {
    await this.miniProgram.reLaunch('/pages/Home/Home');
    await sleep(2000);
    this.page = await this.miniProgram.currentPage();
    await this.closeLoginModalIfPresent();
    return this.page;
  }

  async scrollUntilSearchBarHides() {
   const section = await this.page.$(this.selectors.popularCitiesSection);  
    if (section) {
      await section.scrollIntoView(); // if supported
    }
    await sleep(1000);
  }

  async clickAndGetPopularCitiesRandomText() {
    const cityCards = await this.page.$$(this.selectors.popularCitiesCityCard);
    if (cityCards.length === 0) return '';
    const randomIndex = Math.floor(Math.random() * cityCards.length);
    const selectedCard = cityCards[randomIndex];
    const cityNameEl = await selectedCard.$(this.selectors.popularCitiesCityNameEn.split(' ').pop());
    const cityName = cityNameEl ? await cityNameEl.text() : '';
    await selectedCard.tap();
    await sleep(2000);
    return cityName;
  }

  async getListOfPopularCitiesHome() {
    const cityCards = await this.page.$$(this.selectors.popularCitiesCityNameEn);
    const cityNames = [];
    for (const card of cityCards) {
      const name = await card.text();
      cityNames.push(name);
    }
    console.log("Rahul city names",cityNames)
    return cityNames;
  }

  async verifySearchFor(cityName) {
    const currentPage = await this.miniProgram.currentPage();
    return currentPage.path.includes('Search') || currentPage.path.includes('Listing');
  }


  async getElement(selector) {
    return await this.page.$(selector);
  }

  async getElements(selector) {
    return await this.page.$$(selector);
  }

  async getCurrentPage() {
    return await this.miniProgram.currentPage();
  }

  async tapElement(selector) {
    const element = await this.page.$(selector);
    if (element) {
      await element.tap();
      await sleep(500);
    }
    return element;
  }

  async getTextFromElement(selector) {
    const element = await this.page.$(selector);
    return element ? await element.text() : '';
  }

  async getAttributeFromElement(selector, attribute) {
    const element = await this.page.$(selector);
    return element ? await element.attribute(attribute) : null;
  }
}

module.exports = HomePage;
