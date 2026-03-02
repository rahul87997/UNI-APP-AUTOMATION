/**
 * WeChat Mini Program Automation Test
 * 
 * Test Flow:
 * 1. Launch the mini program
 * 2. Wait for the home page to load
 * 3. Close the login bottom sheet
 * 4. Click on the search bar
 * 5. Type "chapter ealing, london" in the search input
 * 6. Click on the first search suggestion
 * 7. Assert property details:
 *    - Property name: "Chapter Ealing, London"
 *    - Property location: "3, Victoria Rd, 伦敦, W3 6UN, 英国"
 */

const automator = require('miniprogram-automator');

// Helper function for delays
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

(async () => {
  let miniProgram;
  let page;

  try {
    console.log('🚀 Starting automation...\n');

    // 1. Launch Mini Program
    console.log('📱 Launching mini program...');
    miniProgram = await automator.launch({
      cliPath: '/Applications/wechatwebdevtools.app/Contents/MacOS/cli',
      projectPath: '/Users/amberuser/Desktop/uni-app-automation/amber-uni-app/dist/build/mp-weixin',
      port: 13186
    });
    console.log('✅ Mini program launched successfully\n');
    await sleep(300000);

    // 2. Wait for home page to load
    console.log('⏳ Waiting for home page to load...');
    await sleep(3000); // Give time for initial load
    
    page = await miniProgram.currentPage();
    const pagePath = page.path; // It's a property, not a function
    console.log(`✅ Current page: ${pagePath}\n`);

    // 3. Close the login bottom sheet
    console.log('🔍 Looking for login bottom sheet...');
    
    // Wait a bit more for the bottom sheet to appear (it shows after 1 second)
    await sleep(2000);
    
    // Try to find the bottom sheet backdrop first
    const backdrop = await page.$('.bottom-sheet-backdrop');
    
    if (backdrop) {
      console.log('✅ Found bottom sheet backdrop');
      
      // Find the close button within the bottom sheet
      const closeBtn = await page.$('.bottom-sheet-backdrop .close-btn');
      
      if (closeBtn) {
        console.log('✅ Found close button');
        await closeBtn.tap();
        console.log('✅ Closed login bottom sheet\n');
        await sleep(1000); // Wait for animation
      } else {
        console.log('❌ Close button not found in bottom sheet');
      }
    } else {
      console.log('⚠️  Login bottom sheet not found (might be disabled)\n');
    }

    // 4. Click on the search bar
    console.log('🔍 Looking for search bar...');
    const searchField = await page.$('.search-field');
    
    if (searchField) {
      console.log('✅ Found search bar');
      await searchField.tap();
      console.log('✅ Clicked on search bar\n');
      await sleep(2000); // Wait for navigation
      
      // Check if we navigated to search page
      let searchPage = await miniProgram.currentPage();
      console.log(`📍 Current page after click: ${searchPage.path}\n`);
      
      // 5. Type in search bar and search for "chapter ealing, london"
      console.log('⌨️  Typing in search bar...');
      
      // Find the search input field
      const searchInput = await searchPage.$('.searchInput');
      
      if (searchInput) {
        console.log('✅ Found search input field');
        
        // Type the search query
        const searchQuery = 'chapter ealing, london';
        console.log(`   Query: "${searchQuery}"`);
        
        await searchInput.input(searchQuery);
        console.log('✅ Search query entered\n');
        
        // Wait for search results to load
        console.log('⏳ Waiting for search results...');
        await sleep(2000);
        
        // 6. Click on the first search suggestion
        console.log('🔍 Looking for first search result...');
        
        // The search results are in SearchResultList component
        // Find the first list item
        const firstResult = await searchPage.$('.search-results-wrapper .list-item');
        // const firstResult = true;
        if (firstResult) {
          console.log('✅ Found first search result');
          await firstResult.tap();
          console.log('✅ Clicked on first search result\n');
          
          // Wait for property page to load
          console.log('⏳ Waiting for property page to load...');
          await sleep(4000);
          
          // 7. Assert property details
          console.log('🔍 Verifying property details...\n');
          
          const propertyPage = await miniProgram.currentPage();
          console.log(`📍 Current page: ${propertyPage.path}`);
          
          if (propertyPage.path === 'pages/PropertyPage/PropertyPage') {
            console.log('✅ Successfully navigated to PropertyPage\n');
            
            // Get property name using the .property-heading locator
            console.log('🔍 Finding property heading element...');
            const propertyHeadingElement = await propertyPage.$('.property-heading');
            
            let propertyName = '';
            if (propertyHeadingElement) {
              console.log('✅ Found property heading element');
              propertyName = await propertyHeadingElement.text();
              console.log(`   Text: "${propertyName}"`);
            } else {
              console.log('❌ Property heading element not found');
            }
            
            // Get property location using the .property-location locator
            console.log('\n🔍 Finding property location element...');
            const propertyLocationElement = await propertyPage.$('.property-location');
            
            let propertyLocation = '';
            if (propertyLocationElement) {
              console.log('✅ Found property location element');
              propertyLocation = await propertyLocationElement.text();
              console.log(`   Text: "${propertyLocation}"`);
            } else {
              console.log('❌ Property location element not found');
            }
            
            console.log('\n📊 Extracted Property Details:');
            console.log(`   Name: ${propertyName}`);
            console.log(`   Location: ${propertyLocation}\n`);
            
            // Assertions
            const expectedName = 'Chapter Ealing, London';
            const expectedLocation = '2, Victoria Rd, 伦敦, W3 6UN, 英国';
            
            let allTestsPassed = true;
            
            // Assert property name
            console.log('🧪 Running Assertions...\n');
            if (propertyName === expectedName) {
              console.log(`✅ PASS: Property name matches`);
              console.log(`   Expected: "${expectedName}"`);
              console.log(`   Actual:   "${propertyName}"`);
            } else {
              console.log(`❌ FAIL: Property name mismatch`);
              console.log(`   Expected: "${expectedName}"`);
              console.log(`   Actual:   "${propertyName}"`);
              allTestsPassed = false;
            }
            
            console.log('');
            
            // Assert property location
            if (propertyLocation === expectedLocation) {
              console.log(`✅ PASS: Property location matches`);
              console.log(`   Expected: "${expectedLocation}"`);
              console.log(`   Actual:   "${propertyLocation}"`);
            } else {
              console.log(`❌ FAIL: Property location mismatch`);
              console.log(`   Expected: "${expectedLocation}"`);
              console.log(`   Actual:   "${propertyLocation}"`);
              allTestsPassed = false;
            }
            
            console.log('\n' + '='.repeat(60));
            if (allTestsPassed) {
              console.log('✅ ALL TESTS PASSED');
            } else {
              console.log('❌ SOME TESTS FAILED');
            }
            console.log('='.repeat(60) + '\n');
            
            // Keep the program open for visual inspection
            console.log('⏸️  Keeping mini program open for 10 seconds for inspection...');
            await sleep(10000);
            
          } else {
            console.log('❌ Failed to navigate to PropertyPage');
            console.log(`   Current page: ${propertyPage.path}`);
          }
          
        } else {
          console.log('❌ First search result not found');
          console.log('💡 Search results might still be loading or query returned no results');
        }
        
      } else {
        console.log('❌ Search input field not found');
      }
      
    } else {
      console.log('❌ Search bar not found');
    }

    console.log('\n✅ Automation completed!');

  } catch (error) {
    console.error('\n❌ Automation failed:', error.message);
    console.error('Stack trace:', error.stack);
  } finally {
    // Close the mini program
    if (miniProgram) {
      await miniProgram.close();
      console.log('\n🛑 Mini program closed');
    }
  }
})();
