# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: ui/searchPage.test.js >> Search Page UI Tests >> Search Page: Enquire Now -> Lead Form Tests >> TC_SEARCH_001 - Enquire Now -> Lead Form group tests @Regression
- Location: tests/ui/searchPage.test.js:47:10

# Error details

```
TypeError: Cannot read properties of null (reading 'tap')
```

# Test source

```ts
  1   | const driver = require('../core/MiniProgramDriver');
  2   | const logger = require('../utils/logger');
  3   | 
  4   | const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
  5   | 
  6   | class HomePage {
  7   |   constructor() {
  8   |     this.miniProgram = null;
  9   |     this.page = null;
  10  |   }
  11  | 
  12  |   selectors = {
  13  |     searchField: '.search-field',
  14  |     loginModalBackdrop: '.bottom-sheet-backdrop',
  15  |     loginModalCloseBtn: '.bottom-sheet-backdrop .close-btn',
  16  |     bottomNav: '.sticky-bar',
  17  |     bottomNavIcons: '.sticky-bar .icon-button',
  18  |     countryPills: ".popularCitiesSection .pill",
  19  |     cityCards: '.popular-cities-section .city-card',
  20  |     cityCardName: '.popular-cities-section .city-card .city-name',
  21  |     searchInput: '.searchInput',
  22  |     searchInputCityCountry: 'input[placeholder="选择国家/城市"]',
  23  |     searchResults: '.search-results-wrapper',
  24  |     searchResultItem: '.listItem',
  25  |     searchResultItemValue: '.search-results-wrapper .listItem .primaryName',
  26  |     searchResultCity: '.search-results-wrapper .list-item.city',
  27  |     searchResultUniversity: '.search-results-wrapper .list-item.university',
  28  |     searchResultLocality: '.search-results-wrapper .list-item.locality',
  29  |     searchResultProperty: '.search-results-wrapper .list-item.property',
  30  |     searchIcon: '.search-icon',
  31  |     topCitiesSection: '[id*="popular-cities-section"]',
  32  |     topCitiesHeading: '[id*="popular-cities-title"]',
  33  |     popularCitySearchItem: 'view.panel:not([hidden]) .panelText text',
  34  |     searchbarCrossButton: '.search-clear-btn',
  35  |     searchSuggestions: '.search-suggestions',
  36  |     allOptionTab: '[data-value="ALL"]',
  37  |     recentlySearchedSection: '.recently-searched',
  38  |     recentlySearchedCity: '.recently-searched .city-item',
  39  |     searchMessage: 'text',
  40  |     popularCitiesHeading: '.popularCitiesSection .title',
  41  |     popularCitiesSubHeading: '.popularCitiesSection .subtitle',
  42  |     popularCitiesPillText: '.popularCitiesSection .pill text',
  43  |     popularCitiesCityCard: '.popularCitiesSection .cityTile',
  44  |     popularCitiesCityNameEn: '.popularCitiesSection .cityTile .cityName',
  45  |     popularCitiesCityNameCn: '.popularCitiesSection .cityTile .cityNameZh',
  46  |     popularCitiesCountryList: '.popularCitiesSection .countryIcon',
  47  |     popularCitiesCarousel: '.popularCitiesSection .carousel',
  48  |     popularCitiesCarouselArrow: '.popularCitiesSection .carousel-arrow',
  49  |   };
  50  | 
  51  |   async init() {
  52  |     this.miniProgram = driver.getInstance();
  53  |     this.page = await this.miniProgram.currentPage();
  54  |     return this;
  55  |   }
  56  | 
  57  |   async closeLoginModalIfPresent() {
  58  |     try {
  59  |       const backdrop = await this.page.$(this.selectors.loginModalBackdrop);
  60  |       if (backdrop) {
  61  |         const closeBtn = await this.page.$(this.selectors.loginModalCloseBtn);
  62  |         if (closeBtn) {
  63  |           await closeBtn.tap();
  64  |           await sleep(1000);
  65  |         }
  66  |       }
  67  |     } catch (e) {}
  68  |   }
  69  | 
  70  |   async navigateToHome() {
  71  |     this.page = await this.miniProgram.currentPage();
  72  |     if (this.page.path !== 'pages/Home/Home') {
  73  |       await this.miniProgram.reLaunch('/pages/Home/Home');
  74  |       await sleep(2000);
  75  |       this.page = await this.miniProgram.currentPage();
  76  |     }
  77  |     await this.closeLoginModalIfPresent();
  78  |     return this.page;
  79  |   }
  80  | 
  81  |   async relaunchHome() {
  82  |     await this.miniProgram.reLaunch('/pages/Home/Home');
  83  |     await sleep(2000);
  84  |     this.page = await this.miniProgram.currentPage();
  85  |     return this.page;
  86  |   }
  87  | 
  88  |   async performSearch(searchTerm) {
  89  |     const searchField = await this.page.$(this.selectors.searchField);
> 90  |     await searchField.tap();
      |                       ^ TypeError: Cannot read properties of null (reading 'tap')
  91  |     await sleep(2000);
  92  |     const searchPage = await this.miniProgram.currentPage();
  93  |     const searchInput = await searchPage.$(this.selectors.searchInput);
  94  |     await searchInput.input(searchTerm);
  95  |     await sleep(2000);
  96  |     return searchPage;
  97  |   }
  98  | 
  99  |   async enterSearchString(searchTerm) {
  100 |     const searchField = await this.page.$(this.selectors.searchField);
  101 |     await searchField.tap();
  102 |     await sleep(1500);
  103 |     const searchPage = await this.miniProgram.currentPage();
  104 |     const searchInput = await searchPage.$(this.selectors.searchInput);
  105 |     await searchInput.input(searchTerm);
  106 |     await sleep(1500);
  107 |     return searchPage;
  108 |   }
  109 | 
  110 |   async clearSearchString(searchPage) {
  111 |     const searchInput = await searchPage.$(this.selectors.searchInput);
  112 |     if (searchInput) {
  113 |       await searchInput.input('');
  114 |     }
  115 |   }
  116 | 
  117 |   async getListOfPopularCities() {
  118 |     const cityItems = await this.page.$$(this.selectors.popularCitiesPillText);
  119 |     const cityNames = [];
  120 |     for (const item of cityItems) {
  121 |       const name = await item.text();
  122 |       cityNames.push(name);
  123 |     }
  124 |     return cityNames;
  125 |   }
  126 | 
  127 |   verifyCityListIsUnique(cityArray) {
  128 |     const uniqueCities = [...new Set(cityArray)];
  129 |     return uniqueCities.length === cityArray.length;
  130 |   }
  131 | 
  132 |   async redirectToHomepage() {
  133 |     await this.miniProgram.reLaunch('/pages/Home/Home');
  134 |     await sleep(2000);
  135 |     this.page = await this.miniProgram.currentPage();
  136 |     await this.closeLoginModalIfPresent();
  137 |     return this.page;
  138 |   }
  139 | 
  140 |   async scrollUntilSearchBarHides() {
  141 |    const section = await this.page.$(this.selectors.popularCitiesSection);  
  142 |     if (section) {
  143 |       await section.scrollIntoView(); // if supported
  144 |     }
  145 |     await sleep(1000);
  146 |   }
  147 | 
  148 |   async clickAndGetPopularCitiesRandomText() {
  149 |     const cityCards = await this.page.$$(this.selectors.popularCitiesCityCard);
  150 |     if (cityCards.length === 0) return '';
  151 |     const randomIndex = Math.floor(Math.random() * cityCards.length);
  152 |     const selectedCard = cityCards[randomIndex];
  153 |     const cityNameEl = await selectedCard.$(this.selectors.popularCitiesCityNameEn.split(' ').pop());
  154 |     const cityName = cityNameEl ? await cityNameEl.text() : '';
  155 |     await selectedCard.tap();
  156 |     await sleep(2000);
  157 |     return cityName;
  158 |   }
  159 | 
  160 |   async getListOfPopularCitiesHome() {
  161 |     const cityCards = await this.page.$$(this.selectors.popularCitiesCityNameEn);
  162 |     const cityNames = [];
  163 |     for (const card of cityCards) {
  164 |       const name = await card.text();
  165 |       cityNames.push(name);
  166 |     }
  167 |     console.log("Rahul city names",cityNames)
  168 |     return cityNames;
  169 |   }
  170 | 
  171 |   async verifySearchFor(cityName) {
  172 |     const currentPage = await this.miniProgram.currentPage();
  173 |     return currentPage.path.includes('Search') || currentPage.path.includes('Listing');
  174 |   }
  175 | 
  176 | 
  177 |   async getElement(selector) {
  178 |     return await this.page.$(selector);
  179 |   }
  180 | 
  181 |   async getElements(selector) {
  182 |     return await this.page.$$(selector);
  183 |   }
  184 | 
  185 |   async getCurrentPage() {
  186 |     return await this.miniProgram.currentPage();
  187 |   }
  188 | 
  189 |   async tapElement(selector) {
  190 |     const element = await this.page.$(selector);
```