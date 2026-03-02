# WeChat Miniprogram Test Automation Framework

A scalable, production-ready test automation framework for WeChat miniprograms using miniprogram-automator and Jest.

## 🚀 Features

- ✅ Page Object Model (POM) architecture
- ✅ Smart waits and retry mechanisms
- ✅ Comprehensive reporting (HTML, JUnit, Allure)
- ✅ Screenshot on failure
- ✅ Video recording support
- ✅ Parallel test execution
- ✅ Environment-based configuration
- ✅ Test data management
- ✅ Custom assertions
- ✅ Logging and debugging
- ✅ CI/CD ready

## 📁 Project Structure

```
miniprogram-test-framework/
├── config/                      # Configuration files
│   ├── default.config.js       # Default configuration
│   ├── dev.config.js           # Development environment
│   ├── staging.config.js       # Staging environment
│   └── prod.config.js          # Production environment
│
├── src/                        # Framework source code
│   ├── core/                   # Core framework components
│   │   ├── BasePage.js        # Base page class with common methods
│   │   ├── MiniProgramDriver.js # Wrapper for miniprogram-automator
│   │   └── TestContext.js     # Test context management
│   │
│   ├── pages/                  # Page Object Models
│   │   ├── HomePage.js
│   │   ├── SearchPage.js
│   │   ├── PropertyPage.js
│   │   └── ProfilePage.js
│   │
│   ├── utils/                  # Utility functions
│   │   ├── waits.js           # Smart wait utilities
│   │   ├── assertions.js      # Custom assertions
│   │   ├── logger.js          # Logging utility
│   │   ├── screenshot.js      # Screenshot utility
│   │   └── helpers.js         # General helpers
│   │
│   └── constants/              # Constants and enums
│       ├── selectors.js       # Common selectors
│       ├── messages.js        # Error/success messages
│       └── timeouts.js        # Timeout configurations
│
├── tests/                      # Test files
│   ├── e2e/                   # End-to-end tests
│   │   ├── search/
│   │   │   ├── property-search.test.js
│   │   │   └── city-search.test.js
│   │   ├── property/
│   │   │   ├── property-details.test.js
│   │   │   └── property-booking.test.js
│   │   └── user/
│   │       ├── login.test.js
│   │       └── profile.test.js
│   │
│   ├── integration/           # Integration tests
│   │   └── navigation.test.js
│   │
│   └── smoke/                 # Smoke tests
│       └── critical-path.test.js
│
├── test-data/                 # Test data files
│   ├── properties.json
│   ├── users.json
│   └── search-queries.json
│
├── fixtures/                  # Test fixtures
│   ├── global-setup.js       # Global setup before all tests
│   ├── global-teardown.js    # Global teardown after all tests
│   └── test-setup.js         # Setup for each test file
│
├── reports/                   # Test reports (generated)
│   ├── html/
│   ├── junit/
│   ├── allure/
│   └── screenshots/
│
├── logs/                      # Test logs (generated)
│   └── test-execution.log
│
├── .env.example              # Environment variables template
├── .gitignore
├── jest.config.js            # Jest configuration
├── package.json
└── README.md
```

## 🛠️ Installation

```bash
# Clone the repository
git clone <repository-url>
cd miniprogram-test-framework

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Update .env with your configuration
```

## 📝 Configuration

Edit `.env` file:

```env
# WeChat DevTools CLI Path
WECHAT_CLI_PATH=/Applications/wechatwebdevtools.app/Contents/MacOS/cli

# Miniprogram Project Path
MP_PROJECT_PATH=/path/to/your/miniprogram/dist/build/mp-weixin

# Automation Port
MP_PORT=13186

# Environment
NODE_ENV=dev

# Test Configuration
TEST_TIMEOUT=30000
RETRY_ATTEMPTS=2
SCREENSHOT_ON_FAILURE=true
VIDEO_RECORDING=false
```

## 🧪 Running Tests

```bash
# Run all tests
npm test

# Run specific test suite
npm run test:e2e
npm run test:smoke
npm run test:integration

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage

# Run tests in specific environment
npm run test:dev
npm run test:staging
npm run test:prod

# Run specific test file
npm test -- tests/e2e/search/property-search.test.js

# Run tests matching pattern
npm test -- --testNamePattern="should search"

# Debug tests
npm run test:debug
```

## 📊 Viewing Reports

```bash
# Open HTML report
npm run report:html

# Generate and open Allure report
npm run report:allure

# View test coverage
npm run report:coverage
```

## 🔧 Writing Tests

### Example Test

```javascript
const { HomePage, SearchPage, PropertyPage } = require('../../src/pages');
const testData = require('../../test-data/properties.json');

describe('Property Search Flow', () => {
  let homePage, searchPage, propertyPage;

  beforeAll(async () => {
    homePage = new HomePage();
    searchPage = new SearchPage();
    propertyPage = new PropertyPage();
    
    await homePage.navigate();
  });

  it('should search and view property details', async () => {
    await homePage.closeLoginModal();
    await homePage.clickSearchBar();
    
    await searchPage.searchFor(testData.properties[0].name);
    await searchPage.clickFirstResult();
    
    const propertyName = await propertyPage.getPropertyName();
    expect(propertyName).toBe(testData.properties[0].expectedName);
  });
});
```

## 🎯 Best Practices

1. **Use Page Objects** - Keep selectors and page logic in page objects
2. **Use Test Data Files** - Externalize test data in JSON files
3. **Use Smart Waits** - Avoid hardcoded sleeps, use smart waits
4. **Take Screenshots** - Automatically capture on failures
5. **Write Descriptive Tests** - Clear test names and descriptions
6. **Keep Tests Independent** - Each test should run independently
7. **Use Proper Assertions** - Use Jest matchers for better error messages

## 🐛 Debugging

```bash
# Run with verbose logging
npm test -- --verbose

# Run single test in debug mode
node --inspect-brk node_modules/.bin/jest tests/e2e/search/property-search.test.js

# Enable debug logs
DEBUG=true npm test
```

## 📈 CI/CD Integration

### GitHub Actions Example

```yaml
name: Miniprogram Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: macos-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '18'
      - run: npm install
      - run: npm test
      - uses: actions/upload-artifact@v2
        if: failure()
        with:
          name: test-reports
          path: reports/
```

## 📚 Documentation

- [Page Object Model Guide](docs/page-object-model.md)
- [Writing Tests Guide](docs/writing-tests.md)
- [Configuration Guide](docs/configuration.md)
- [Troubleshooting Guide](docs/troubleshooting.md)

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch
3. Write tests for your changes
4. Ensure all tests pass
5. Submit a pull request

## 📄 License

MIT
