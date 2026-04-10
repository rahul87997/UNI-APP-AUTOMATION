const driver = require('../core/MiniProgramDriver');
const logger = require('../utils/logger');

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

class SearchPage {
  constructor() {
    this.miniProgram = null;
    this.page = null;
  }

  selectors = {
    searchField: '.search-field',
    searchInput: '.searchInput',
    searchResults: '.search-results-wrapper',
    searchResultItem: '.search-results-wrapper .list-item',
    searchResultsHeader: '.search-results-header',
    searchResultsCount: '.search-results-count',
    propertyCard: '.search-card',
    propertyCardName: '.search-card .property-name',
    propertyCardImage: '.property-card .property-image',
    propertyCardAmount: '.property-card .property-price',
    propertyCardLocation: '.property-card .property-location',
    propertyCardDistance: '.property-card .distance-info',
    propertyCardShortlistIcon: '.property-card .shortlist-icon',
    propertyCardWalkingETA: '.property-card .walking-eta',
    propertyCardDrivingETA: '.property-card .driving-eta',
    propertyCardTrainETA: '.property-card .train-eta',
    propertyCardTags: '.property-card .property-tags .tag',
    propertyCardCarousel: '.property-card .carousel',
    propertyCardCarouselIndicator: '.property-card .carousel-indicator',
    propertyCardCarouselArrowLeft: '.property-card .carousel-arrow-left',
    propertyCardCarouselArrowRight: '.property-card .carousel-arrow-right',
    enquireButton: '.property-card .enquire-btn',
    propertyName: '.property-heading',
    propertyAmount: '.property-price',
    propertyAddress: '.property-location',
    propertyDistanceFrom: '.distance-from',
    propertyWalkingETA: '.travel-eta .walking',
    propertyDrivingETA: '.travel-eta .driving',
    propertyTrainETA: '.travel-eta .train',
    propertyTags: '.property-tags .tag',
    backButton: '.back-btn',
    filterUniversity: '.filter-university',
    filterLocality: '.filter-locality',
    quickFilter: '.quick-filter',
    leadForm: '.lead-form',
    leadFormModal: '.lead-form-modal',
    happyFlowLeadForm: '.happy-flow-lead-form',
    leadFormImage: '.lead-form .property-image',
    leadFormCloseBtn: '.lead-form .close-btn',
    leadFormCrossBtn: '.lead-form .cross-btn',
    leadFormNextBtn: '.lead-form .next-btn',
    leadFormSubmitBtn: '.lead-form .submit-btn',
    fullNameInput: '.lead-form input[name="fullName"]',
    emailInput: '.lead-form input[name="email"]',
    countryCodeSelect: '.lead-form .country-code-select',
    phoneInput: '.lead-form input[name="phone"]',
    messageInput: '.lead-form textarea[name="message"]',
    termsLink: '.lead-form .terms-link',
    privacyLink: '.lead-form .privacy-link',
    leadFormError: '.lead-form .error-message',
    leadFormFieldError: '.lead-form .field-error',
    servicesSectionLeadForm: '.services-section .lead-form',
    loginModalBackdrop: '.bottom-sheet-backdrop',
    loginModalCloseBtn: '.bottom-sheet-backdrop .close-btn'
  };

  Filter = {
    University: 'university',
    Locality: 'locality',
    City: 'city'
  };

  FilterType = {
    QuickFilter: 'quickFilter',
    AdvancedFilter: 'advancedFilter'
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
    await this.miniProgram.reLaunch('/pages/Home/Home');
    await sleep(2000);
    this.page = await this.miniProgram.currentPage();
    await this.closeLoginModalIfPresent();
    return this.page;
  }

  async searchAndNavigate(searchTerm) {
    const searchField = await this.page.$(this.selectors.searchField);
    await searchField.tap();
    await sleep(2000);

    const searchPage = await this.miniProgram.currentPage();
    const searchInput = await searchPage.$(this.selectors.searchInput);
    await searchInput.input(searchTerm);
    await sleep(2000);

    const firstResult = await searchPage.$(this.selectors.searchResultItem);
    await firstResult.tap();
    await sleep(2000);

    this.page = await this.miniProgram.currentPage();
    return this.page;
  }

  async getDataFromPropertyCard(index = 0) {
    const propertyCards = await this.page.$$(this.selectors.propertyCard);
    if (propertyCards.length <= index) return null;

    const card = propertyCards[index];
    const nameEl = await card.$(this.selectors.propertyCardName.split(' ').pop());
    const propertyName = nameEl ? await nameEl.text() : '';

    return { propertyName, index };
  }

  async clickEnquireButtonAt(index = 0) {
    const enquireButtons = await this.page.$(this.selectors.enquireButton);
    if (enquireButtons.length > index) {
      await enquireButtons[index].tap();
      await sleep(1500);
    }
  }

  async isLeadFormOpened() {
    const leadForm = await this.page.$(this.selectors.leadForm);
    return leadForm !== null;
  }

  async isHappyFlowLeadForm() {
    const happyFlow = await this.page.$(this.selectors.happyFlowLeadForm);
    return happyFlow !== null;
  }

  async clickCrossButtonLeadForm() {
    const crossBtn = await this.page.$(this.selectors.leadFormCrossBtn);
    if (!crossBtn) {
      const closeBtn = await this.page.$(this.selectors.leadFormCloseBtn);
      if (closeBtn) await closeBtn.tap();
    } else {
      await crossBtn.tap();
    }
    await sleep(1000);
  }

  async clickNextButton() {
    const nextBtn = await this.page.$(this.selectors.leadFormNextBtn);
    if (nextBtn) {
      await nextBtn.tap();
    } else {
      const submitBtn = await this.page.$(this.selectors.leadFormSubmitBtn);
      if (submitBtn) await submitBtn.tap();
    }
    await sleep(1000);
  }

  async getCountOfLeadFormErrors() {
    const errors = await this.page.$(this.selectors.leadFormFieldError);
    return errors.length;
  }

  async fillLeadFormField(selector, value) {
    const field = await this.page.$(selector);
    if (field) {
      await field.input(value);
      await sleep(300);
    }
  }

  async clearLeadFormField(selector) {
    const field = await this.page.$(selector);
    if (field) {
      await field.input('');
      await sleep(300);
    }
  }

  async removeCountryCode() {
    await this.clearLeadFormField(this.selectors.countryCodeSelect);
  }

  async submitIncompleteLeadForm(leadDetails, fieldToSkip) {
    await this.clearLeadFormField(this.selectors.fullNameInput);
    await this.clearLeadFormField(this.selectors.emailInput);
    await this.clearLeadFormField(this.selectors.phoneInput);

    if (fieldToSkip > 0) {
      await this.fillLeadFormField(this.selectors.fullNameInput, leadDetails.fullName);
    }
    if (fieldToSkip > 1) {
      await this.fillLeadFormField(this.selectors.emailInput, leadDetails.email);
    }
    if (fieldToSkip > 2) {
      await this.fillLeadFormField(this.selectors.countryCodeSelect, leadDetails.countryCode);
    }
    if (fieldToSkip > 3) {
      await this.fillLeadFormField(this.selectors.phoneInput, leadDetails.phoneNumber);
    }

    await this.clickNextButton();
  }

  async clickTermsLink() {
    const termsLink = await this.page.$(this.selectors.termsLink);
    if (termsLink) {
      await termsLink.tap();
      await sleep(2000);
    }
  }

  async clickPrivacyLink() {
    const privacyLink = await this.page.$(this.selectors.privacyLink);
    if (privacyLink) {
      await privacyLink.tap();
      await sleep(2000);
    }
  }

  async verifyServicesSectionLeadForm() {
    const servicesForm = await this.page.$(this.selectors.servicesSectionLeadForm);
    return servicesForm !== null;
  }

  isApp() {
    return false;
  }

  async scrollTillLastInventoryCard() {
    let previousCount = 0;
    let currentCount = 0;
    let attempts = 0;
    const maxAttempts = 10;

    do {
      previousCount = currentCount;
      const cards = await this.page.$(this.selectors.propertyCard);
      currentCount = cards.length;
      
      if (currentCount > 0) {
        await this.page.scrollTo(this.selectors.propertyCard + ':last-child');
        await sleep(1500);
      }
      
      attempts++;
    } while (currentCount > previousCount && attempts < maxAttempts);

    logger.info(`Loaded ${currentCount} property cards`);
    return currentCount;
  }

  async getAllPropertyNamesAndLinks() {
    const cards = await this.page.$(this.selectors.propertyCard);
    const properties = [];
    
    for (let i = 0; i < cards.length; i++) {
      const nameEl = await cards[i].$(this.selectors.propertyCardName.split(' ').pop());
      const name = nameEl ? await nameEl.text() : '';
      properties.push({ name, index: i });
    }
    
    return properties;
  }

  async getListedPropertyCount() {
    const countEl = await this.page.$(this.selectors.searchResultsCount);
    if (countEl) {
      const text = await countEl.text();
      const match = text.match(/\d+/);
      return match ? parseInt(match[0]) : 0;
    }
    return 0;
  }

  async getPropertyCardData(index) {
    const cards = await this.page.$(this.selectors.propertyCard);
    if (cards.length <= index) return null;

    const card = cards[index];
    const nameEl = await card.$('.property-name');
    const amountEl = await card.$('.property-price');
    const locationEl = await card.$('.property-location');
    const distanceEl = await card.$('.distance-info');

    return {
      propertyName: nameEl ? await nameEl.text() : '',
      propertyAmount: amountEl ? await amountEl.text() : '',
      propertyLocation: locationEl ? await locationEl.text() : '',
      distanceFromCityCenter: distanceEl ? await distanceEl.text() : ''
    };
  }

  async getTravelETAOnSearchPage(index) {
    const cards = await this.page.$(this.selectors.propertyCard);
    if (cards.length <= index) return null;

    const card = cards[index];
    const walkingEl = await card.$('.walking-eta');
    const drivingEl = await card.$('.driving-eta');
    const trainEl = await card.$('.train-eta');

    return {
      walkingETA: walkingEl ? await walkingEl.text() : '',
      drivingETA: drivingEl ? await drivingEl.text() : '',
      trainETA: trainEl ? await trainEl.text() : ''
    };
  }

  getUniqueRandomIntsFromInterval(min, max, count) {
    const result = [];
    const range = max - min + 1;
    const actualCount = Math.min(count, range);
    
    while (result.length < actualCount) {
      const num = Math.floor(Math.random() * range) + min;
      if (!result.includes(num)) {
        result.push(num);
      }
    }
    
    return result;
  }

  async openPropertyAtPosition(index) {
    const cards = await this.page.$(this.selectors.propertyCard);
    if (cards.length >= index) {
      await cards[index - 1].tap();
      await sleep(2000);
      this.page = await this.miniProgram.currentPage();
      return this.page;
    }
    return null;
  }

  async getTravelETAOnPropertyPage() {
    const walkingEl = await this.page.$(this.selectors.propertyWalkingETA);
    const drivingEl = await this.page.$(this.selectors.propertyDrivingETA);
    const trainEl = await this.page.$(this.selectors.propertyTrainETA);

    return {
      walkingETA: walkingEl ? await walkingEl.text() : '',
      drivingETA: drivingEl ? await drivingEl.text() : '',
      trainETA: trainEl ? await trainEl.text() : ''
    };
  }

  async isElementVisibleAtIndex(selector, index) {
    const cards = await this.page.$(this.selectors.propertyCard);
    if (cards.length <= index) return false;
    
    const card = cards[index];
    const element = await card.$(selector.split(' ').pop());
    return element !== null;
  }

  async getPropertyCardTags(index) {
    const cards = await this.page.$(this.selectors.propertyCard);
    if (cards.length < index) return [];

    const card = cards[index - 1];
    const tagElements = await card.$('.tag');
    const tags = [];
    
    for (const tagEl of tagElements) {
      const text = await tagEl.text();
      tags.push(text);
    }
    
    return tags;
  }

  async applyFilter(filterType, filterMethod) {
    let filterName = '';
    
    if (filterType === this.Filter.University) {
      const filterEl = await this.page.$(this.selectors.filterUniversity);
      if (filterEl) {
        filterName = await filterEl.text();
        await filterEl.tap();
        await sleep(1500);
      }
    } else if (filterType === this.Filter.Locality) {
      const filterEl = await this.page.$(this.selectors.filterLocality);
      if (filterEl) {
        filterName = await filterEl.text();
        await filterEl.tap();
        await sleep(1500);
      }
    }
    
    return filterName;
  }

  async getElement(selector) {
    return await this.page.$(selector);
  }

  async getElements(selector) {
    return await this.page.$$(selector);
  }

  async getCurrentPage() {
    this.page = await this.miniProgram.currentPage();
    return this.page;
  }

  async navigateBack() {
    await this.miniProgram.navigateBack();
    await sleep(1500);
    this.page = await this.miniProgram.currentPage();
    return this.page;
  }
}

module.exports = SearchPage;
