/**
 * Search Test Data
 * Contains cities, universities, localities, and properties for search tests
 */

const Cities = {
  London: 'London',
  Edinburgh: 'Edinburgh',
  Manchester: 'Manchester',
  Birmingham: 'Birmingham',
  Glasgow: 'Glasgow',
  Liverpool: 'Liverpool',
  Bristol: 'Bristol',
  Leeds: 'Leeds',
  Sheffield: 'Sheffield',
  Newcastle: 'Newcastle'
};

const Universities = {
  UCL: 'University College London',
  KingsCollege: "King's College London",
  ImperialCollege: 'Imperial College London',
  EdinburghUni: 'University of Edinburgh',
  ManchesterUni: 'University of Manchester',
  BirminghamUni: 'University of Birmingham',
  GlasgowUni: 'University of Glasgow',
  LeedsUni: 'University of Leeds',
  BristolUni: 'University of Bristol',
  BostonUniversity: 'Boston University'
};

const Localities = {
  Barking: 'Barking',
  Ealing: 'London - Ealing',
  Camden: 'Camden',
  Greenwich: 'Greenwich',
  Hackney: 'Hackney',
  Islington: 'Islington',
  Kensington: 'Kensington',
  Westminster: 'Westminster'
};

const Properties = {
  ChapterEaling: 'Chapter Ealing, London',
  ChapterKingsCross: 'Chapter Kings Cross',
  ChapterIslington: 'Chapter Islington',
  BouverieResidenceMelbourne: 'Bouverie Residence Melbourne'
};

const SearchFor = {
  City: 'city',
  University: 'university',
  Locality: 'locality',
  Property: 'property'
};

/**
 * Get a random value from an enum/object
 * @param {Object} enumObj - The enum object
 * @returns {string} Random value from the enum
 */
function getRandomEnumValue(enumObj) {
  const values = Object.values(enumObj);
  return values[Math.floor(Math.random() * values.length)];
}

/**
 * Check if running on China domain (for miniprogram, always true)
 * @returns {boolean}
 */
function isChinaDomain() {
  return true; // Miniprogram is always China domain
}

/**
 * Text translations for UI elements
 */
const TextsForTranslation = {
  TopCitiesHeader: 'TopCitiesHeader',
  SearchBarPlaceHolder: 'SearchBarPlaceHolder',
  SearchMessage: 'SearchMessage',
  PopularCitiesAcrosstheGlobe: 'PopularCitiesAcrosstheGlobe',
  PopularCitiesAcrosstheGlobeSubHeading: 'PopularCitiesAcrosstheGlobeSubHeading'
};

/**
 * Home Page Sections enum
 */
const HomePageSections = {
  PopularCityAcrossGlobeSection: 'PopularCityAcrossGlobeSection',
  RecentSearchesSection: 'RecentSearchesSection',
  TopUniversitiesSection: 'TopUniversitiesSection'
};

/**
 * Get translation for locale (Chinese translations)
 * @param {string} text - Text to translate
 * @returns {string} Translated text
 */
function getTranslationForLocale(text) {
  const translations = {
    // Cities
    'London': '伦敦',
    'Edinburgh': '爱丁堡',
    'Manchester': '曼彻斯特',
    'Birmingham': '伯明翰',
    'Glasgow': '格拉斯哥',
    'Liverpool': '利物浦',
    'Bristol': '布里斯托',
    'Leeds': '利兹',
    'Sheffield': '谢菲尔德',
    'Newcastle': '纽卡斯尔',
    // UI Texts
    'TopCitiesHeader': '热门城市 ⚡',
    'SearchBarPlaceHolder': '按城市、大学或房产搜索',
    'SearchMessage': '如果您添加以下内容，就能更轻松地找到住宿: 1 更多字母表',
    'PopularCitiesAcrosstheGlobe': '全球热门城市',
    'PopularCitiesAcrosstheGlobeSubHeading': '预订全球顶级城市和大学附近的学生公寓。'
  };
  return translations[text] || text;
}

module.exports = {
  Cities,
  Universities,
  Localities,
  Properties,
  SearchFor,
  TextsForTranslation,
  HomePageSections,
  getRandomEnumValue,
  isChinaDomain,
  getTranslationForLocale
};
