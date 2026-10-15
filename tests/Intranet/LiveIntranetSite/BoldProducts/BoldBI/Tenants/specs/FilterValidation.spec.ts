
// import { test, expect, Page, Locator } from '@playwright/test';
// import { site } from "../Utils/weblink"
// import { DBDateFormat, defaultBrowser, siteDateFormat } from '../helpers/GlobalSetup'
// import * as XLSX from 'xlsx';
// import * as path from 'path';
// import console from 'console';
// import Filter from '../helpers/filter';
// import Tab from '../helpers/tab';
// import { doesNotThrow } from 'assert';
// import { on } from 'cluster';
// import { stringify } from 'querystring';



// let browser: any;
// let page: any;
// let table: any;
// let filter: any;
// let tab: any;
// let pagination: any;
// let moreLocators: any;
// let functions: any;

// test.beforeAll(async () => {
    
//     const setup = await defaultBrowser();
//     browser = setup.browser;
//     page = setup.page;
//     table = setup.table;
//     filter = setup.filter;
//     tab = setup.tab;
//     pagination = setup.pagination;
//     moreLocators = setup.moreLocators;
//     functions = setup.functions;

//     await page.goto(site.BoldBI_TenantList);
//     await page.locator('.body-section').first().waitFor({ state: 'visible' });
//     await page.waitForLoadState('networkidle').catch(() => { });
//     await page.waitForTimeout(5000);
// });

// test.afterEach(async () => {


//     const isAllTab = await page.locator('.e-active').getByText('All').isVisible();

//         if (!isAllTab) {
//             await functions.clickAndWait(tab.AllTab);
//             await functions.waitForProcessing();
//         }

//     const isFirstPage = await page.locator('.e-currentitem').first().getByText('1').isVisible();

//         if (!isFirstPage) {
//             await functions.navigateToFirstPage();
//         }

//     await functions.fullReload();

// });


// test.afterAll(async () => {
//     await page.close();
//     await browser.close();
// });




// test('TC_Verify_ProductType_Dropdown_Filter_All_Tab', async ({ }) => {
// test.setTimeout(2000000);
//     const nthFilter = 0;
//     const ColumnNo = 8;

//     const allRecords: string[] = [];

//     // Get full dataset
//     await functions.dataContainsInColumn( ColumnNo, allRecords );


//     // Fetch dropdown values
//     const options = await functions.fetchFilterOptions( nthFilter );

//     // Validate each dropdown option
//     for (const currentOption of options.slice(1)) {

//         await test.step(`Validate Product Type Filter : ${currentOption}`, async () => {

//             await functions.navigateToFirstPage();

//             // Calculate expected count
//             const expectedCount = allRecords.filter( value => value === currentOption ).length;

//             // Apply filter
//             await functions.applyDropdownFilter( nthFilter, currentOption );

//             // Get filtered data
//             const filteredRecords: string[] = [];
//             await functions.dataContainsInColumn( ColumnNo, filteredRecords );

//             // Validate values
//             for (const value of filteredRecords) {

//                 if (value !== currentOption) {
//                     console.log(`Selected Filter: "${currentOption}" | Expected Value: "${currentOption}" | Actual Value: "${value}"`);
//                 }
//                 expect(value).toBe(currentOption);
//             }

//             // Validate count
//             if (filteredRecords.length !== expectedCount) {

//                 console.log(`Selected Filter: "${currentOption}" | Expected Count: ${expectedCount} | Actual Count: ${filteredRecords.length}`);
//             }

//             expect(filteredRecords.length).toBe(expectedCount);

//         });

//     }
        

// });






// test('TC_Verify_Provisional_Dropdown_Filter_All_Tab', async ({ }) => {
// test.setTimeout(2000000);
//     const nthFilter = 1;
//     const ColumnNo = 9;

//     const allRecords: string[] = [];

//     // Get complete dataset before filtering
//     await functions.dataContainsInColumn(ColumnNo,allRecords);

//     // Fetch dropdown values
//     const options: string[] = (await functions.fetchFilterOptions(nthFilter)).slice(1);

//     // Validate each dropdown option
//     for (const option of options) {

//         await test.step(`Validate Provisional Filter : ${option}`, async () => {

//             await functions.navigateToFirstPage();

//             // Calculate expected count
//             const expectedCount = allRecords.filter(value => value === option).length;

//             // Apply filter
//             await functions.applyDropdownFilter(nthFilter, option);

//             // Get filtered data
//             const filteredRecords: string[] = [];

//             await functions.dataContainsInColumn(ColumnNo,filteredRecords);

//             // Validate values
//             for (const value of filteredRecords) {

//                 if (value !== option) {
//                     console.log(`Selected Filter: "${option}" | Expected Value: "${option}" | Actual Value: "${value}"`);
//                 }

//                 expect(value).toBe(option);
//             }

//             // Validate count
//             if (filteredRecords.length !== expectedCount) {
//                 console.log(`Selected Filter: "${option}" | Expected Count: ${expectedCount} | Actual Count: ${filteredRecords.length}`);
//             }

//             expect(filteredRecords.length).toBe(expectedCount);

//         });

//     }


// });









// test('TC_Verify_Plan_Dropdown_Filter_All_Tab', async ({ }) => {


//     test.setTimeout(2000000);

// const nthFilter = 2;
// const ColumnNo = 5;


// let allRecords: string[] = [];

// // Get full dataset
// await functions.dataContainsInColumn(ColumnNo,allRecords);

// // Normalize records
// const cleanedRecords = await functions.filterPlanNameFromPlanColumn(allRecords)

// // Get unique plans available in grid data
// const availablePlans = [...new Set(cleanedRecords)];

// // Fetch dropdown options and remove unwanted options
// const options: string[] = (await functions.fetchFilterOptions(nthFilter)).slice(1).filter((option: string) =>!['Active', 'Archived'].includes(option));

// // Keep only plans that actually exist in the grid data
// const filteredOptions = options.filter((option: string) =>availablePlans.includes(option));



// await functions.navigateToFirstPage();

// // Validate each available plan
// for (const option of filteredOptions) {

//     await test.step(`Validate Plan Filter : ${option}`, async () => {

//             await functions.navigateToFirstPage();

//             // Calculate expected count
//             const expectedCount = cleanedRecords.filter((value: string) => value === option ).length;

//             // Apply filter
//             await functions.applyDropdownFilter(nthFilter, option);

//             // Get filtered data
//             const filteredRecords: string[] = [];

//             await functions.dataContainsInColumn(ColumnNo,filteredRecords);

//             const cleanedFiltered = await functions.filterPlanNameFromPlanColumn(filteredRecords);

//             // Validate values
//             for (const value of cleanedFiltered) {

//                 if (value !== option)
//                      {
//                     console.log(`Selected Filter: "${option}" | Expected Value: "${option}" | Actual Value: "${value}"`);
//                      }

//                 expect(value).toBe(option);
//             }

//             // Validate count
//             if (cleanedFiltered.length !== expectedCount) {

//                 console.log(
//                     `Selected Filter: "${option}" | Expected Count: ${expectedCount} | Actual Count: ${cleanedFiltered.length}`
//                 );
//             }

//             expect(cleanedFiltered.length).toBe(expectedCount);

//         }
//     );

    
// }

// // Reset page before next option
    

// });







// test('TC_Verify_PaymentInterval_Dropdown_Filter_All_Tab', async ({ }) => {

//     test.setTimeout(1000000);

//     const nthFilter = 3;
//     const ColumnNo = 5;

//     const allRecords: string[] = [];

//     // Get full dataset
//     await functions.dataContainsInColumn(ColumnNo,allRecords);


//     // Fetch dropdown values
//     const options: string[] = (await functions.fetchFilterOptions(nthFilter)).slice(1);

//     // Validate each dropdown option
//     for (const currentOption of options) {

//         await test.step( `Validate Payment Interval Filter : ${currentOption}`, async () => {

//                 await functions.navigateToFirstPage();

//                 // Calculate expected count
//                 const expectedCount = allRecords.filter(value => value.includes(`(${currentOption})`)).length;

//                 // Apply filter
//                 await functions.applyDropdownFilter(nthFilter,currentOption);

//                 // Get filtered data
//                 const filteredRecords: string[] = [];

//                 await functions.dataContainsInColumn(ColumnNo,filteredRecords);

//                 // Validate values
//                 for (const value of filteredRecords) {

//                     if (!value.includes(`(${currentOption})`)) {
//                         console.log(`Selected Filter: "${currentOption}" | Actual Value: "${value}"`);
//                     }

//                     expect(value).toContain(`(${currentOption})`);
//                 }

//                 // Validate count
//                 if ( filteredRecords.length !== expectedCount)

//                      {
//                         console.log(`Selected Filter: "${currentOption}" | Expected Count: ${expectedCount} | Actual Count: ${filteredRecords.length}`);
//                      }

//                 expect(filteredRecords.length).toBe(expectedCount);

//             }
//         );
//     }

//     // Reload page 
    

// });





// test('TC_Verify_TenantStatus_Dropdown_Filter_All_Tab', async ({ }) => {

//     test.setTimeout(1000000);

//     const nthFilter = 4;
//     const ColumnNo = 4;

//     const allRecords: string[] = [];

//     // Get full dataset
//     await functions.dataContainsInColumn( ColumnNo, allRecords );

//     // Fetch dropdown values
//     const options = await functions.fetchFilterOptions( nthFilter );

//     // Validate each dropdown option
//     for (const currentOption of options.slice(1)) {

//         await test.step(`Validate Product Type Filter : ${currentOption}`, async () => {

//             await functions.navigateToFirstPage();

//             // Calculate expected count
//             const expectedCount = allRecords.filter( value => value === currentOption ).length;

//             // Apply filter
//             await functions.applyDropdownFilter( nthFilter, currentOption );

//             // Get filtered data
//             const filteredRecords: string[] = [];
//             await functions.dataContainsInColumn( ColumnNo, filteredRecords );

//             // Validate values
//             for (const value of filteredRecords) {

//                 if (value !== currentOption) {

//                     console.log(
//                         `Selected Filter: "${currentOption}" | Expected Value: "${currentOption}" | Actual Value: "${value}"`
//                     );
//                 }

//                 expect(value).toBe(currentOption);
//             }

//             // Validate count
//             if (filteredRecords.length !== expectedCount) {

//                 console.log(
//                     `Selected Filter: "${currentOption}" | Expected Count: ${expectedCount} | Actual Count: ${filteredRecords.length}`
//                 );
//             }

//             expect(filteredRecords.length).toBe(expectedCount);

//         });

//     }


        

// });












// test('TC_Verify_ServiceType_Dropdown_Filter_All_Tab', async ({ }) => {
// test.setTimeout(2000000);
//     const nthFilter = 5;
//     const ColumnNo = 10;

//    const allRecords: string[] = [];

//     // Get full dataset
//     await functions.dataContainsInColumn( ColumnNo, allRecords );

//     // Fetch dropdown values
//     const options = await functions.fetchFilterOptions( nthFilter );

//     // Validate each dropdown option
//     for (const currentOption of options.slice(1)) {

//         await test.step(`Validate Product Type Filter : ${currentOption}`, async () => {

//             await functions.navigateToFirstPage();

//             // Calculate expected count
//             const expectedCount = allRecords.filter( value => value === currentOption ).length;

//             // Apply filter
//             await functions.applyDropdownFilter( nthFilter, currentOption );

//             // Get filtered data
//             const filteredRecords: string[] = [];
//             await functions.dataContainsInColumn( ColumnNo, filteredRecords );

//             // Validate values
//             for (const value of filteredRecords) {

//                 if (value !== currentOption) {

//                     console.log(
//                         `Selected Filter: "${currentOption}" | Expected Value: "${currentOption}" | Actual Value: "${value}"`
//                     );
//                 }

//                 expect(value).toBe(currentOption);
//             }

//             // Validate count
//             if (filteredRecords.length !== expectedCount) {

//                 console.log(
//                     `Selected Filter: "${currentOption}" | Expected Count: ${expectedCount} | Actual Count: ${filteredRecords.length}`
//                 );
//             }

//             expect(filteredRecords.length).toBe(expectedCount);

//         });

//     }


        
// });





// test('TC_Verify_ProductType_Dropdown_Filter_Trail_Tab', async ({ }) => {
// test.setTimeout(2000000);
//     await functions.switchTab(tab.TrialTab);

//    const nthFilter = 0;
//     const ColumnNo = 8;

//     const allRecords: string[] = [];

//     // Get full dataset
//     await functions.dataContainsInColumn( ColumnNo, allRecords );

//     // Fetch dropdown values
//     const options = await functions.fetchFilterOptions( nthFilter );

//     // Validate each dropdown option
//     for (const currentOption of options.slice(1)) {

//         await test.step(`Validate Product Type Filter : ${currentOption}`, async () => {

//             await functions.navigateToFirstPage();

//             // Calculate expected count
//             const expectedCount = allRecords.filter( value => value === currentOption ).length;

//             // Apply filter
//             await functions.applyDropdownFilter( nthFilter, currentOption );

//             // Get filtered data
//             const filteredRecords: string[] = [];
//             await functions.dataContainsInColumn( ColumnNo, filteredRecords );

//             // Validate values
//             for (const value of filteredRecords) {

//                 if (value !== currentOption) {
//                     console.log(`Selected Filter: "${currentOption}" | Expected Value: "${currentOption}" | Actual Value: "${value}"`);
//                 }
//                 expect(value).toBe(currentOption);
//             }

//             // Validate count
//             if (filteredRecords.length !== expectedCount) {

//                 console.log(`Selected Filter: "${currentOption}" | Expected Count: ${expectedCount} | Actual Count: ${filteredRecords.length}`);
//             }

//             expect(filteredRecords.length).toBe(expectedCount);

//         });

//     }
        
// });


// test('TC_Verify_Provisional_Dropdown_Filter_Trail_Tab', async ({ }) => {


// test.setTimeout(2000000);
//     await functions.switchTab(tab.TrialTab);

//     const nthFilter = 1;
//     const ColumnNo = 9;

//     const allRecords: string[] = [];

//     // Get complete dataset before filtering
//     await functions.dataContainsInColumn(ColumnNo,allRecords);


//     // Fetch dropdown values
//     const options: string[] = (await functions.fetchFilterOptions(nthFilter)).slice(1);

//     // Validate each dropdown option
//     for (const option of options) {

//         await test.step(`Validate Provisional Filter : ${option}`, async () => {

//             await functions.navigateToFirstPage();

//             // Calculate expected count
//             const expectedCount = allRecords.filter(value => value === option).length;

//             // Apply filter
//             await functions.applyDropdownFilter(nthFilter, option);

//             // Get filtered data
//             const filteredRecords: string[] = [];

//             await functions.dataContainsInColumn(ColumnNo,filteredRecords);

//             // Validate values
//             for (const value of filteredRecords) {

//                 if (value !== option) {
//                     console.log(`Selected Filter: "${option}" | Expected Value: "${option}" | Actual Value: "${value}"`);
//                 }

//                 expect(value).toBe(option);
//             }

//             // Validate count
//             if (filteredRecords.length !== expectedCount) {
//                 console.log(`Selected Filter: "${option}" | Expected Count: ${expectedCount} | Actual Count: ${filteredRecords.length}`);
//             }

//             expect(filteredRecords.length).toBe(expectedCount);

//         });

//     }

        

// });


// test('TC_Verify_Plan_Dropdown_Filter_Trail_Tab', async ({ }) => {

//     test.setTimeout(2000000);

//     await functions.switchTab(tab.TrialTab);

   
// const nthFilter = 2;
// const ColumnNo = 5;


// let allRecords: string[] = [];

// // Get full dataset
// await functions.dataContainsInColumn(ColumnNo,allRecords);

// // Normalize records
// const cleanedRecords = await functions.filterPlanNameFromPlanColumn(allRecords)

// // Get unique plans available in grid data
// const availablePlans = [...new Set(cleanedRecords)];

// // Fetch dropdown options and remove unwanted options
// const options: string[] = (await functions.fetchFilterOptions(nthFilter)).slice(1).filter((option: string) =>!['Active', 'Archived'].includes(option));

// // Keep only plans that actually exist in the grid data
// const filteredOptions = options.filter((option: string) =>availablePlans.includes(option));



// await functions.navigateToFirstPage();

// // Validate each available plan
// for (const option of filteredOptions) {

//     await test.step(`Validate Plan Filter : ${option}`, async () => {

//             await functions.navigateToFirstPage();

//             // Calculate expected count
//             const expectedCount = cleanedRecords.filter((value: string) => value === option ).length;

//             // Apply filter
//             await functions.applyDropdownFilter(nthFilter, option);

//             // Get filtered data
//             const filteredRecords: string[] = [];

//             await functions.dataContainsInColumn(ColumnNo,filteredRecords);

//             const cleanedFiltered = await functions.filterPlanNameFromPlanColumn(filteredRecords);

//             // Validate values
//             for (const value of cleanedFiltered) {

//                 if (value !== option)
//                      {
//                     console.log(`Selected Filter: "${option}" | Expected Value: "${option}" | Actual Value: "${value}"`);
//                      }

//                 expect(value).toBe(option);
//             }

//             // Validate count
//             if (cleanedFiltered.length !== expectedCount) {

//                 console.log(
//                     `Selected Filter: "${option}" | Expected Count: ${expectedCount} | Actual Count: ${cleanedFiltered.length}`
//                 );
//             }

//             expect(cleanedFiltered.length).toBe(expectedCount);

//         }
//     );

    
// }

// // Reset page before next option
    
// });


// test('TC_Verify_PaymentInterval_Dropdown_Filter_Trail_Tab', async ({ }) => {

// test.setTimeout(2000000);
//     await functions.switchTab(tab.TrialTab);

//    const nthFilter = 3;
//     const ColumnNo = 5;

//     const allRecords: string[] = [];

//     // Get full dataset
//     await functions.dataContainsInColumn(ColumnNo,allRecords);


//     // Fetch dropdown values
//     const options: string[] = (await functions.fetchFilterOptions(nthFilter)).slice(1);

//     // Validate each dropdown option
//     for (const currentOption of options) {

//         await test.step( `Validate Payment Interval Filter : ${currentOption}`, async () => {

//                 await functions.navigateToFirstPage();

//                 // Calculate expected count
//                 const expectedCount = allRecords.filter(value => value.includes(`(${currentOption})`)).length;

//                 // Apply filter
//                 await functions.applyDropdownFilter(nthFilter,currentOption);

//                 // Get filtered data
//                 const filteredRecords: string[] = [];

//                 await functions.dataContainsInColumn(ColumnNo,filteredRecords);

//                 // Validate values
//                 for (const value of filteredRecords) {

//                     if (!value.includes(`(${currentOption})`)) {
//                         console.log(`Selected Filter: "${currentOption}" | Actual Value: "${value}"`);
//                     }

//                     expect(value).toContain(`(${currentOption})`);
//                 }

//                 // Validate count
//                 if ( filteredRecords.length !== expectedCount)

//                      {
//                         console.log(`Selected Filter: "${currentOption}" | Expected Count: ${expectedCount} | Actual Count: ${filteredRecords.length}`);
//                      }

//                 expect(filteredRecords.length).toBe(expectedCount);

//             }
//         );
//     }

//     // Reload page 
    
// });


// test('TC_Verify_TenantStatus_Dropdown_Filter_Trail_Tab', async ({ }) => {
// test.setTimeout(2000000);
//     await functions.switchTab(tab.TrialTab);

//     const nthFilter = 4;
//     const ColumnNo = 4;

//     const allRecords: string[] = [];

//     // Get full dataset
//     await functions.dataContainsInColumn( ColumnNo, allRecords );

//     // Fetch dropdown values
//     const options = await functions.fetchFilterOptions( nthFilter );

//     // Validate each dropdown option
//     for (const currentOption of options.slice(1)) {

//         await test.step(`Validate Product Type Filter : ${currentOption}`, async () => {

//             await functions.navigateToFirstPage();

//             // Calculate expected count
//             const expectedCount = allRecords.filter( value => value === currentOption ).length;

//             // Apply filter
//             await functions.applyDropdownFilter( nthFilter, currentOption );

//             // Get filtered data
//             const filteredRecords: string[] = [];
//             await functions.dataContainsInColumn( ColumnNo, filteredRecords );

//             // Validate values
//             for (const value of filteredRecords) {

//                 if (value !== currentOption) {

//                     console.log(
//                         `Selected Filter: "${currentOption}" | Expected Value: "${currentOption}" | Actual Value: "${value}"`
//                     );
//                 }

//                 expect(value).toBe(currentOption);
//             }

//             // Validate count
//             if (filteredRecords.length !== expectedCount) {

//                 console.log(
//                     `Selected Filter: "${currentOption}" | Expected Count: ${expectedCount} | Actual Count: ${filteredRecords.length}`
//                 );
//             }

//             expect(filteredRecords.length).toBe(expectedCount);

//         });

//     }


        
// });


// test('TC_Verify_ServiceType_Dropdown_Filter_Trail_Tab', async ({ }) => {
// test.setTimeout(2000000);
//     await functions.switchTab(tab.TrialTab);

//     const nthFilter = 5;
//     const ColumnNo = 10;

//    const allRecords: string[] = [];

//     // Get full dataset
//     await functions.dataContainsInColumn( ColumnNo, allRecords );

//     // Fetch dropdown values
//     const options = await functions.fetchFilterOptions( nthFilter );

//     // Validate each dropdown option
//     for (const currentOption of options.slice(1)) {

//         await test.step(`Validate Product Type Filter : ${currentOption}`, async () => {

//             await functions.navigateToFirstPage();

//             // Calculate expected count
//             const expectedCount = allRecords.filter( value => value === currentOption ).length;

//             // Apply filter
//             await functions.applyDropdownFilter( nthFilter, currentOption );

//             // Get filtered data
//             const filteredRecords: string[] = [];
//             await functions.dataContainsInColumn( ColumnNo, filteredRecords );

//             // Validate values
//             for (const value of filteredRecords) {

//                 if (value !== currentOption) {

//                     console.log(
//                         `Selected Filter: "${currentOption}" | Expected Value: "${currentOption}" | Actual Value: "${value}"`
//                     );
//                 }

//                 expect(value).toBe(currentOption);
//             }

//             // Validate count
//             if (filteredRecords.length !== expectedCount) {

//                 console.log(
//                     `Selected Filter: "${currentOption}" | Expected Count: ${expectedCount} | Actual Count: ${filteredRecords.length}`
//                 );
//             }

//             expect(filteredRecords.length).toBe(expectedCount);

//         });

//     }


        
// });




// test('TC_Verify_ProductType_Dropdown_Filter_Active_Tab', async ({ }) => {
// test.setTimeout(2000000);
//     await functions.switchTab(tab.ActiveTab);

//     const nthFilter = 0;
//     const ColumnNo = 8;

//     const allRecords: string[] = [];

//     // Get full dataset
//     await functions.dataContainsInColumn( ColumnNo, allRecords );

//     // Fetch dropdown values
//     const options = await functions.fetchFilterOptions( nthFilter );

//     // Validate each dropdown option
//     for (const currentOption of options.slice(1)) {

//         await test.step(`Validate Product Type Filter : ${currentOption}`, async () => {

//             await functions.navigateToFirstPage();

//             // Calculate expected count
//             const expectedCount = allRecords.filter( value => value === currentOption ).length;

//             // Apply filter
//             await functions.applyDropdownFilter( nthFilter, currentOption );

//             // Get filtered data
//             const filteredRecords: string[] = [];
//             await functions.dataContainsInColumn( ColumnNo, filteredRecords );

//             // Validate values
//             for (const value of filteredRecords) {

//                 if (value !== currentOption) {
//                     console.log(`Selected Filter: "${currentOption}" | Expected Value: "${currentOption}" | Actual Value: "${value}"`);
//                 }
//                 expect(value).toBe(currentOption);
//             }

//             // Validate count
//             if (filteredRecords.length !== expectedCount) {

//                 console.log(`Selected Filter: "${currentOption}" | Expected Count: ${expectedCount} | Actual Count: ${filteredRecords.length}`);
//             }

//             expect(filteredRecords.length).toBe(expectedCount);

//         });

//     }
        
// });


// test('TC_Verify_Provisional_Dropdown_Filter_Active_Tab', async ({ }) => {

// test.setTimeout(2000000);
//     await functions.switchTab(tab.ActiveTab);

//      const nthFilter = 1;
//     const ColumnNo = 9;

//     const allRecords: string[] = [];

//     // Get complete dataset before filtering
//     await functions.dataContainsInColumn(ColumnNo,allRecords);

//     // Fetch dropdown values
//     const options: string[] = (await functions.fetchFilterOptions(nthFilter)).slice(1);

//     // Validate each dropdown option
//     for (const option of options) {

//         await test.step(`Validate Provisional Filter : ${option}`, async () => {

//             await functions.navigateToFirstPage();

//             // Calculate expected count
//             const expectedCount = allRecords.filter(value => value === option).length;

//             // Apply filter
//             await functions.applyDropdownFilter(nthFilter, option);

//             // Get filtered data
//             const filteredRecords: string[] = [];

//             await functions.dataContainsInColumn(ColumnNo,filteredRecords);

//             // Validate values
//             for (const value of filteredRecords) {

//                 if (value !== option) {
//                     console.log(`Selected Filter: "${option}" | Expected Value: "${option}" | Actual Value: "${value}"`);
//                 }

//                 expect(value).toBe(option);
//             }

//             // Validate count
//             if (filteredRecords.length !== expectedCount) {
//                 console.log(`Selected Filter: "${option}" | Expected Count: ${expectedCount} | Actual Count: ${filteredRecords.length}`);
//             }

//             expect(filteredRecords.length).toBe(expectedCount);

//         });

//     }

        

// });


// test('TC_Verify_Plan_Dropdown_Filter_Active_Tab', async ({ }) => {


//     test.setTimeout(2000000);

//     await functions.switchTab(tab.ActiveTab);

    
// const nthFilter = 2;
// const ColumnNo = 5;


// let allRecords: string[] = [];

// // Get full dataset
// await functions.dataContainsInColumn(ColumnNo,allRecords);

// // Normalize records
// const cleanedRecords = await functions.filterPlanNameFromPlanColumn(allRecords)

// // Get unique plans available in grid data
// const availablePlans = [...new Set(cleanedRecords)];

// // Fetch dropdown options and remove unwanted options
// const options: string[] = (await functions.fetchFilterOptions(nthFilter)).slice(1).filter((option: string) =>!['Active', 'Archived'].includes(option));

// // Keep only plans that actually exist in the grid data
// const filteredOptions = options.filter((option: string) =>availablePlans.includes(option));



// await functions.navigateToFirstPage();

// // Validate each available plan
// for (const option of filteredOptions) {

//     await test.step(`Validate Plan Filter : ${option}`, async () => {

//             await functions.navigateToFirstPage();

//             // Calculate expected count
//             const expectedCount = cleanedRecords.filter((value: string) => value === option ).length;

//             // Apply filter
//             await functions.applyDropdownFilter(nthFilter, option);

//             // Get filtered data
//             const filteredRecords: string[] = [];

//             await functions.dataContainsInColumn(ColumnNo,filteredRecords);

//             const cleanedFiltered = await functions.filterPlanNameFromPlanColumn(filteredRecords);

//             // Validate values
//             for (const value of cleanedFiltered) {

//                 if (value !== option)
//                      {
//                     console.log(`Selected Filter: "${option}" | Expected Value: "${option}" | Actual Value: "${value}"`);
//                      }

//                 expect(value).toBe(option);
//             }

//             // Validate count
//             if (cleanedFiltered.length !== expectedCount) {

//                 console.log(
//                     `Selected Filter: "${option}" | Expected Count: ${expectedCount} | Actual Count: ${cleanedFiltered.length}`
//                 );
//             }

//             expect(cleanedFiltered.length).toBe(expectedCount);

//         }
//     );

    
// }

// // Reset page before next option
    
// });


// test('TC_Verify_PaymentInterval_Dropdown_Filter_Active_Tab', async ({ }) => {

// test.setTimeout(2000000);

//     await functions.switchTab(tab.ActiveTab);

//    const nthFilter = 3;
//     const ColumnNo = 5;

//     const allRecords: string[] = [];

//     // Get full dataset
//     await functions.dataContainsInColumn(ColumnNo,allRecords);

//     await functions.navigateToFirstPage();

//     // Fetch dropdown values
//     const options: string[] = (await functions.fetchFilterOptions(nthFilter)).slice(1);

//     // Validate each dropdown option
//     for (const currentOption of options) {

//         await test.step( `Validate Payment Interval Filter : ${currentOption}`, async () => {

//                 await functions.navigateToFirstPage();

//                 // Calculate expected count
//                 const expectedCount = allRecords.filter(value => value.includes(`(${currentOption})`)).length;

//                 // Apply filter
//                 await functions.applyDropdownFilter(nthFilter,currentOption);

//                 // Get filtered data
//                 const filteredRecords: string[] = [];

//                 await functions.dataContainsInColumn(ColumnNo,filteredRecords);

//                 // Validate values
//                 for (const value of filteredRecords) {

//                     if (!value.includes(`(${currentOption})`)) {
//                         console.log(`Selected Filter: "${currentOption}" | Actual Value: "${value}"`);
//                     }

//                     expect(value).toContain(`(${currentOption})`);
//                 }

//                 // Validate count
//                 if ( filteredRecords.length !== expectedCount)

//                      {
//                         console.log(`Selected Filter: "${currentOption}" | Expected Count: ${expectedCount} | Actual Count: ${filteredRecords.length}`);
//                      }

//                 expect(filteredRecords.length).toBe(expectedCount);

//             }
//         );
//     }

//     // Reload page 
    

// });


// test('TC_Verify_TenantStatus_Dropdown_Filter_Active_Tab', async ({ }) => {


// test.setTimeout(2000000);
//     await functions.switchTab(tab.ActiveTab);

//     const nthFilter = 4;
//     const ColumnNo = 4;

//     const allRecords: string[] = [];

//     // Get full dataset
//     await functions.dataContainsInColumn( ColumnNo, allRecords );

//     // Fetch dropdown values
//     const options = await functions.fetchFilterOptions( nthFilter );

//     // Validate each dropdown option
//     for (const currentOption of options.slice(1)) {

//         await test.step(`Validate Product Type Filter : ${currentOption}`, async () => {

//             await functions.navigateToFirstPage();

//             // Calculate expected count
//             const expectedCount = allRecords.filter( value => value === currentOption ).length;

//             // Apply filter
//             await functions.applyDropdownFilter( nthFilter, currentOption );

//             // Get filtered data
//             const filteredRecords: string[] = [];
//             await functions.dataContainsInColumn( ColumnNo, filteredRecords );

//             // Validate values
//             for (const value of filteredRecords) {

//                 if (value !== currentOption) {

//                     console.log(
//                         `Selected Filter: "${currentOption}" | Expected Value: "${currentOption}" | Actual Value: "${value}"`
//                     );
//                 }

//                 expect(value).toBe(currentOption);
//             }

//             // Validate count
//             if (filteredRecords.length !== expectedCount) {

//                 console.log(
//                     `Selected Filter: "${currentOption}" | Expected Count: ${expectedCount} | Actual Count: ${filteredRecords.length}`
//                 );
//             }

//             expect(filteredRecords.length).toBe(expectedCount);

//         });

//     }


        
// });


// test('TC_Verify_ServiceType_Dropdown_Filter_Active_Tab', async ({ }) => {

// test.setTimeout(2000000);
//     await functions.switchTab(tab.ActiveTab);

//     const nthFilter = 5;
//     const ColumnNo = 10;

//    const allRecords: string[] = [];

//     // Get full dataset
//     await functions.dataContainsInColumn( ColumnNo, allRecords );


//     // Fetch dropdown values
//     const options = await functions.fetchFilterOptions( nthFilter );

//     // Validate each dropdown option
//     for (const currentOption of options.slice(1)) {

//         await test.step(`Validate Product Type Filter : ${currentOption}`, async () => {

//             await functions.navigateToFirstPage();

//             // Calculate expected count
//             const expectedCount = allRecords.filter( value => value === currentOption ).length;

//             // Apply filter
//             await functions.applyDropdownFilter( nthFilter, currentOption );

//             // Get filtered data
//             const filteredRecords: string[] = [];
//             await functions.dataContainsInColumn( ColumnNo, filteredRecords );

//             // Validate values
//             for (const value of filteredRecords) {

//                 if (value !== currentOption) {

//                     console.log(
//                         `Selected Filter: "${currentOption}" | Expected Value: "${currentOption}" | Actual Value: "${value}"`
//                     );
//                 }

//                 expect(value).toBe(currentOption);
//             }

//             // Validate count
//             if (filteredRecords.length !== expectedCount) {

//                 console.log(
//                     `Selected Filter: "${currentOption}" | Expected Count: ${expectedCount} | Actual Count: ${filteredRecords.length}`
//                 );
//             }

//             expect(filteredRecords.length).toBe(expectedCount);

//         });

//     }


        
// });




// test('TC_Verify_ProductType_Dropdown_Filter_Suspended_Tab', async ({ }) => {
// test.setTimeout(2000000);
//     await functions.switchTab(tab.SuspendedTab);

//   const nthFilter = 0;
//     const ColumnNo = 8;

//     const allRecords: string[] = [];

//     // Get full dataset
//     await functions.dataContainsInColumn( ColumnNo, allRecords );


//     // Fetch dropdown values
//     const options = await functions.fetchFilterOptions( nthFilter );

//     // Validate each dropdown option
//     for (const currentOption of options.slice(1)) {

//         await test.step(`Validate Product Type Filter : ${currentOption}`, async () => {

//             await functions.navigateToFirstPage();

//             // Calculate expected count
//             const expectedCount = allRecords.filter( value => value === currentOption ).length;

//             // Apply filter
//             await functions.applyDropdownFilter( nthFilter, currentOption );

//             // Get filtered data
//             const filteredRecords: string[] = [];
//             await functions.dataContainsInColumn( ColumnNo, filteredRecords );

//             // Validate values
//             for (const value of filteredRecords) {

//                 if (value !== currentOption) {
//                     console.log(`Selected Filter: "${currentOption}" | Expected Value: "${currentOption}" | Actual Value: "${value}"`);
//                 }
//                 expect(value).toBe(currentOption);
//             }

//             // Validate count
//             if (filteredRecords.length !== expectedCount) {

//                 console.log(`Selected Filter: "${currentOption}" | Expected Count: ${expectedCount} | Actual Count: ${filteredRecords.length}`);
//             }

//             expect(filteredRecords.length).toBe(expectedCount);

//         });

//     }
        
// });


// test('TC_Verify_Provisional_Dropdown_Filter_Suspended_Tab', async ({ }) => {

// test.setTimeout(2000000);

//     await functions.switchTab(tab.SuspendedTab);

//      const nthFilter = 1;
//     const ColumnNo = 9;

//     const allRecords: string[] = [];

//     // Get complete dataset before filtering
//     await functions.dataContainsInColumn(ColumnNo,allRecords);


//     // Fetch dropdown values
//     const options: string[] = (await functions.fetchFilterOptions(nthFilter)).slice(1);

//     // Validate each dropdown option
//     for (const option of options) {

//         await test.step(`Validate Provisional Filter : ${option}`, async () => {

//             await functions.navigateToFirstPage();

//             // Calculate expected count
//             const expectedCount = allRecords.filter(value => value === option).length;

//             // Apply filter
//             await functions.applyDropdownFilter(nthFilter, option);

//             // Get filtered data
//             const filteredRecords: string[] = [];

//             await functions.dataContainsInColumn(ColumnNo,filteredRecords);

//             // Validate values
//             for (const value of filteredRecords) {

//                 if (value !== option) {
//                     console.log(`Selected Filter: "${option}" | Expected Value: "${option}" | Actual Value: "${value}"`);
//                 }

//                 expect(value).toBe(option);
//             }

//             // Validate count
//             if (filteredRecords.length !== expectedCount) {
//                 console.log(`Selected Filter: "${option}" | Expected Count: ${expectedCount} | Actual Count: ${filteredRecords.length}`);
//             }

//             expect(filteredRecords.length).toBe(expectedCount);

//         });

//     }

        

// });


// test('TC_Verify_Plan_Dropdown_Filter_Suspended_Tab', async ({ }) => {

// test.setTimeout(2000000);
//     test.setTimeout(2000000);

//     await functions.switchTab(tab.SuspendedTab);

    
// const nthFilter = 2;
// const ColumnNo = 5;


// let allRecords: string[] = [];

// // Get full dataset
// await functions.dataContainsInColumn(ColumnNo,allRecords);

// // Normalize records
// const cleanedRecords = await functions.filterPlanNameFromPlanColumn(allRecords)

// // Get unique plans available in grid data
// const availablePlans = [...new Set(cleanedRecords)];

// // Fetch dropdown options and remove unwanted options
// const options: string[] = (await functions.fetchFilterOptions(nthFilter)).slice(1).filter((option: string) =>!['Active', 'Archived'].includes(option));

// // Keep only plans that actually exist in the grid data
// const filteredOptions = options.filter((option: string) =>availablePlans.includes(option));



// await functions.navigateToFirstPage();

// // Validate each available plan
// for (const option of filteredOptions) {

//     await test.step(`Validate Plan Filter : ${option}`, async () => {

//             await functions.navigateToFirstPage();

//             // Calculate expected count
//             const expectedCount = cleanedRecords.filter((value: string) => value === option ).length;

//             // Apply filter
//             await functions.applyDropdownFilter(nthFilter, option);

//             // Get filtered data
//             const filteredRecords: string[] = [];

//             await functions.dataContainsInColumn(ColumnNo,filteredRecords);

//             const cleanedFiltered = await functions.filterPlanNameFromPlanColumn(filteredRecords);

//             // Validate values
//             for (const value of cleanedFiltered) {

//                 if (value !== option)
//                      {
//                     console.log(`Selected Filter: "${option}" | Expected Value: "${option}" | Actual Value: "${value}"`);
//                      }

//                 expect(value).toBe(option);
//             }

//             // Validate count
//             if (cleanedFiltered.length !== expectedCount) {

//                 console.log(
//                     `Selected Filter: "${option}" | Expected Count: ${expectedCount} | Actual Count: ${cleanedFiltered.length}`
//                 );
//             }

//             expect(cleanedFiltered.length).toBe(expectedCount);

//         }
//     );

    
// }

// // Reset page before next option
    
// });


// test('TC_Verify_PaymentInterval_Dropdown_Filter_Suspended_Tab', async ({ }) => {

// test.setTimeout(2000000);
//     await functions.switchTab(tab.SuspendedTab);

//     const nthFilter = 3;
//     const ColumnNo = 5;

//     const allRecords: string[] = [];

//     // Get full dataset
//     await functions.dataContainsInColumn(ColumnNo,allRecords);

//     // Fetch dropdown values
//     const options: string[] = (await functions.fetchFilterOptions(nthFilter)).slice(1);

//     // Validate each dropdown option
//     for (const currentOption of options) {

//         await test.step( `Validate Payment Interval Filter : ${currentOption}`, async () => {

//                 await functions.navigateToFirstPage();

//                 // Calculate expected count
//                 const expectedCount = allRecords.filter(value => value.includes(`(${currentOption})`)).length;

//                 // Apply filter
//                 await functions.applyDropdownFilter(nthFilter,currentOption);

//                 // Get filtered data
//                 const filteredRecords: string[] = [];

//                 await functions.dataContainsInColumn(ColumnNo,filteredRecords);

//                 // Validate values
//                 for (const value of filteredRecords) {

//                     if (!value.includes(`(${currentOption})`)) {
//                         console.log(`Selected Filter: "${currentOption}" | Actual Value: "${value}"`);
//                     }

//                     expect(value).toContain(`(${currentOption})`);
//                 }

//                 // Validate count
//                 if ( filteredRecords.length !== expectedCount)

//                      {
//                         console.log(`Selected Filter: "${currentOption}" | Expected Count: ${expectedCount} | Actual Count: ${filteredRecords.length}`);
//                      }

//                 expect(filteredRecords.length).toBe(expectedCount);

//             }
//         );
//     }

//     // Reload page 
    
// });


// test('TC_Verify_TenantStatus_Dropdown_Filter_Suspended_Tab', async ({ }) => {

//     test.setTimeout(2000000);

//     await functions.switchTab(tab.SuspendedTab);

//     const nthFilter = 4;
//     const ColumnNo = 4;

//     const allRecords: string[] = [];

//     // Get full dataset
//     await functions.dataContainsInColumn( ColumnNo, allRecords );

//     // Fetch dropdown values
//     const options = await functions.fetchFilterOptions( nthFilter );

//     // Validate each dropdown option
//     for (const currentOption of options.slice(1)) {

//         await test.step(`Validate Product Type Filter : ${currentOption}`, async () => {

//             await functions.navigateToFirstPage();

//             // Calculate expected count
//             const expectedCount = allRecords.filter( value => value === currentOption ).length;

//             // Apply filter
//             await functions.applyDropdownFilter( nthFilter, currentOption );

//             // Get filtered data
//             const filteredRecords: string[] = [];
//             await functions.dataContainsInColumn( ColumnNo, filteredRecords );

//             // Validate values
//             for (const value of filteredRecords) {

//                 if (value !== currentOption) {

//                     console.log(
//                         `Selected Filter: "${currentOption}" | Expected Value: "${currentOption}" | Actual Value: "${value}"`
//                     );
//                 }

//                 expect(value).toBe(currentOption);
//             }

//             // Validate count
//             if (filteredRecords.length !== expectedCount) {

//                 console.log(
//                     `Selected Filter: "${currentOption}" | Expected Count: ${expectedCount} | Actual Count: ${filteredRecords.length}`
//                 );
//             }

//             expect(filteredRecords.length).toBe(expectedCount);

//         });

//     }


        
// });


// test('TC_Verify_ServiceType_Dropdown_Filter_Suspended_Tab', async ({ }) => {

// test.setTimeout(2000000);
//     await functions.switchTab(tab.SuspendedTab);

//     const nthFilter = 5;
//     const ColumnNo = 10;

//    const allRecords: string[] = [];

//     // Get full dataset
//     await functions.dataContainsInColumn( ColumnNo, allRecords );

//     // Fetch dropdown values
//     const options = await functions.fetchFilterOptions( nthFilter );

//     // Validate each dropdown option
//     for (const currentOption of options.slice(1)) {

//         await test.step(`Validate Product Type Filter : ${currentOption}`, async () => {

//             await functions.navigateToFirstPage();

//             // Calculate expected count
//             const expectedCount = allRecords.filter( value => value === currentOption ).length;

//             // Apply filter
//             await functions.applyDropdownFilter( nthFilter, currentOption );

//             // Get filtered data
//             const filteredRecords: string[] = [];
//             await functions.dataContainsInColumn( ColumnNo, filteredRecords );

//             // Validate values
//             for (const value of filteredRecords) {

//                 if (value !== currentOption) {

//                     console.log(
//                         `Selected Filter: "${currentOption}" | Expected Value: "${currentOption}" | Actual Value: "${value}"`
//                     );
//                 }

//                 expect(value).toBe(currentOption);
//             }

//             // Validate count
//             if (filteredRecords.length !== expectedCount) {

//                 console.log(
//                     `Selected Filter: "${currentOption}" | Expected Count: ${expectedCount} | Actual Count: ${filteredRecords.length}`
//                 );
//             }

//             expect(filteredRecords.length).toBe(expectedCount);

//         });

//     }


        
// });





// test('TC_Verify_ProductType_Dropdown_Filter_Deleted_Tab', async ({ }) => {

//     test.setTimeout(2000000);
//     await functions.switchTab(tab.DeletedTab);

//     const nthFilter = 0;
//     const ColumnNo = 8;

//     const allRecords: string[] = [];

//     // Get full dataset
//     await functions.dataContainsInColumn( ColumnNo, allRecords );

//     // Fetch dropdown values
//     const options = await functions.fetchFilterOptions( nthFilter );

//     // Validate each dropdown option
//     for (const currentOption of options.slice(1)) {

//         await test.step(`Validate Product Type Filter : ${currentOption}`, async () => {

//             await functions.navigateToFirstPage();

//             // Calculate expected count
//             const expectedCount = allRecords.filter( value => value === currentOption ).length;

//             // Apply filter
//             await functions.applyDropdownFilter( nthFilter, currentOption );

//             // Get filtered data
//             const filteredRecords: string[] = [];
//             await functions.dataContainsInColumn( ColumnNo, filteredRecords );

//             // Validate values
//             for (const value of filteredRecords) {

//                 if (value !== currentOption) {
//                     console.log(`Selected Filter: "${currentOption}" | Expected Value: "${currentOption}" | Actual Value: "${value}"`);
//                 }
//                 expect(value).toBe(currentOption);
//             }

//             // Validate count
//             if (filteredRecords.length !== expectedCount) {

//                 console.log(`Selected Filter: "${currentOption}" | Expected Count: ${expectedCount} | Actual Count: ${filteredRecords.length}`);
//             }

//             expect(filteredRecords.length).toBe(expectedCount);

//         });

//     }
        

// });


// test('TC_Verify_Provisional_Dropdown_Filter_Deleted_Tab', async ({ }) => {


// test.setTimeout(2000000);
//     await functions.switchTab(tab.DeletedTab);

//     const nthFilter = 1;
//     const ColumnNo = 9;

//     const allRecords: string[] = [];

//     // Get complete dataset before filtering
//     await functions.dataContainsInColumn(ColumnNo,allRecords);

//     // Fetch dropdown values
//     const options: string[] = (await functions.fetchFilterOptions(nthFilter)).slice(1);

//     // Validate each dropdown option
//     for (const option of options) {

//         await test.step(`Validate Provisional Filter : ${option}`, async () => {

//             await functions.navigateToFirstPage();

//             // Calculate expected count
//             const expectedCount = allRecords.filter(value => value === option).length;

//             // Apply filter
//             await functions.applyDropdownFilter(nthFilter, option);

//             // Get filtered data
//             const filteredRecords: string[] = [];

//             await functions.dataContainsInColumn(ColumnNo,filteredRecords);

//             // Validate values
//             for (const value of filteredRecords) {

//                 if (value !== option) {
//                     console.log(`Selected Filter: "${option}" | Expected Value: "${option}" | Actual Value: "${value}"`);
//                 }

//                 expect(value).toBe(option);
//             }

//             // Validate count
//             if (filteredRecords.length !== expectedCount) {
//                 console.log(`Selected Filter: "${option}" | Expected Count: ${expectedCount} | Actual Count: ${filteredRecords.length}`);
//             }

//             expect(filteredRecords.length).toBe(expectedCount);

//         });

//     }

        

// });


// test('TC_Verify_Plan_Dropdown_Filter_Deleted_Tab', async ({ }) => {


//     test.setTimeout(2000000);

//     await functions.switchTab(tab.DeletedTab)

    
// const nthFilter = 2;
// const ColumnNo = 5;


// let allRecords: string[] = [];

// // Get full dataset
// await functions.dataContainsInColumn(ColumnNo,allRecords);

// // Normalize records
// const cleanedRecords = await functions.filterPlanNameFromPlanColumn(allRecords)

// // Get unique plans available in grid data
// const availablePlans = [...new Set(cleanedRecords)];

// // Fetch dropdown options and remove unwanted options
// const options: string[] = (await functions.fetchFilterOptions(nthFilter)).slice(1).filter((option: string) =>!['Active', 'Archived'].includes(option));

// // Keep only plans that actually exist in the grid data
// const filteredOptions = options.filter((option: string) =>availablePlans.includes(option));



// await functions.navigateToFirstPage();

// // Validate each available plan
// for (const option of filteredOptions) {

//     await test.step(`Validate Plan Filter : ${option}`, async () => {

//             await functions.navigateToFirstPage();

//             // Calculate expected count
//             const expectedCount = cleanedRecords.filter((value: string) => value === option ).length;

//             // Apply filter
//             await functions.applyDropdownFilter(nthFilter, option);

//             // Get filtered data
//             const filteredRecords: string[] = [];

//             await functions.dataContainsInColumn(ColumnNo,filteredRecords);

//             const cleanedFiltered = await functions.filterPlanNameFromPlanColumn(filteredRecords);

//             // Validate values
//             for (const value of cleanedFiltered) {

//                 if (value !== option)
//                      {
//                     console.log(`Selected Filter: "${option}" | Expected Value: "${option}" | Actual Value: "${value}"`);
//                      }

//                 expect(value).toBe(option);
//             }

//             // Validate count
//             if (cleanedFiltered.length !== expectedCount) {

//                 console.log(
//                     `Selected Filter: "${option}" | Expected Count: ${expectedCount} | Actual Count: ${cleanedFiltered.length}`
//                 );
//             }

//             expect(cleanedFiltered.length).toBe(expectedCount);

//         }
//     );

    
// }

// // Reset page before next option
    
// });


// test('TC_Verify_PaymentInterval_Dropdown_Filter_Deleted_Tab', async ({ }) => {


//     test.setTimeout(2000000);
//     await functions.switchTab(tab.DeletedTab);

//     const nthFilter = 3;
//     const ColumnNo = 5;

//     const allRecords: string[] = [];

//     // Get full dataset
//     await functions.dataContainsInColumn(ColumnNo,allRecords);


//     // Fetch dropdown values
//     const options: string[] = (await functions.fetchFilterOptions(nthFilter)).slice(1);

//     // Validate each dropdown option
//     for (const currentOption of options) {

//         await test.step( `Validate Payment Interval Filter : ${currentOption}`, async () => {

//                 await functions.navigateToFirstPage();

//                 // Calculate expected count
//                 const expectedCount = allRecords.filter(value => value.includes(`(${currentOption})`)).length;

//                 // Apply filter
//                 await functions.applyDropdownFilter(nthFilter,currentOption);

//                 // Get filtered data
//                 const filteredRecords: string[] = [];

//                 await functions.dataContainsInColumn(ColumnNo,filteredRecords);

//                 // Validate values
//                 for (const value of filteredRecords) {

//                     if (!value.includes(`(${currentOption})`)) {
//                         console.log(`Selected Filter: "${currentOption}" | Actual Value: "${value}"`);
//                     }

//                     expect(value).toContain(`(${currentOption})`);
//                 }

//                 // Validate count
//                 if ( filteredRecords.length !== expectedCount)

//                      {
//                         console.log(`Selected Filter: "${currentOption}" | Expected Count: ${expectedCount} | Actual Count: ${filteredRecords.length}`);
//                      }

//                 expect(filteredRecords.length).toBe(expectedCount);

//             }
//         );
//     }

//     // Reload page 
    
// });


// test('TC_Verify_TenantStatus_Dropdown_Filter_Deleted_Tab', async ({ }) => {


//     test.setTimeout(2000000);
//     await functions.switchTab(tab.DeletedTab);

//     const nthFilter = 4;
//     const ColumnNo = 4;

//     const allRecords: string[] = [];

//     // Get full dataset
//     await functions.dataContainsInColumn( ColumnNo, allRecords );

//     // Fetch dropdown values
//     const options = await functions.fetchFilterOptions( nthFilter );

//     // Validate each dropdown option
//     for (const currentOption of options.slice(1)) {

//         await test.step(`Validate Product Type Filter : ${currentOption}`, async () => {

//             await functions.navigateToFirstPage();

//             // Calculate expected count
//             const expectedCount = allRecords.filter( value => value === currentOption ).length;

//             // Apply filter
//             await functions.applyDropdownFilter( nthFilter, currentOption );

//             // Get filtered data
//             const filteredRecords: string[] = [];
//             await functions.dataContainsInColumn( ColumnNo, filteredRecords );

//             // Validate values
//             for (const value of filteredRecords) {

//                 if (value !== currentOption) {

//                     console.log(
//                         `Selected Filter: "${currentOption}" | Expected Value: "${currentOption}" | Actual Value: "${value}"`
//                     );
//                 }

//                 expect(value).toBe(currentOption);
//             }

//             // Validate count
//             if (filteredRecords.length !== expectedCount) {

//                 console.log(
//                     `Selected Filter: "${currentOption}" | Expected Count: ${expectedCount} | Actual Count: ${filteredRecords.length}`
//                 );
//             }

//             expect(filteredRecords.length).toBe(expectedCount);

//         });

//     }


        
// });




// test('TC_Verify_ServiceType_Dropdown_Filter_Deleted_Tab', async ({ }) => {


//     test.setTimeout(2000000);
//     await functions.switchTab(tab.DeletedTab);

//     const nthFilter = 5;
//     const ColumnNo = 10;

//    const allRecords: string[] = [];

//     // Get full dataset
//     await functions.dataContainsInColumn( ColumnNo, allRecords );

//     // Fetch dropdown values
//     const options = await functions.fetchFilterOptions( nthFilter );

//     // Validate each dropdown option
//     for (const currentOption of options.slice(1)) {

//         await test.step(`Validate Product Type Filter : ${currentOption}`, async () => {

//             await functions.navigateToFirstPage();

//             // Calculate expected count
//             const expectedCount = allRecords.filter( value => value === currentOption ).length;

//             // Apply filter
//             await functions.applyDropdownFilter( nthFilter, currentOption );

//             // Get filtered data
//             const filteredRecords: string[] = [];
//             await functions.dataContainsInColumn( ColumnNo, filteredRecords );

//             // Validate values
//             for (const value of filteredRecords) {

//                 if (value !== currentOption) {

//                     console.log(
//                         `Selected Filter: "${currentOption}" | Expected Value: "${currentOption}" | Actual Value: "${value}"`
//                     );
//                 }

//                 expect(value).toBe(currentOption);
//             }

//             // Validate count
//             if (filteredRecords.length !== expectedCount) {

//                 console.log(
//                     `Selected Filter: "${currentOption}" | Expected Count: ${expectedCount} | Actual Count: ${filteredRecords.length}`
//                 );
//             }

//             expect(filteredRecords.length).toBe(expectedCount);

//         });

//     }

// });




// test('TC_Verify_Search_Bar_Filter_All_Columns', async ({ }) => {

//     test.setTimeout(2000000);

//     await filter.SetOneYearRange();
//     // Major operation - filter range applied
//     await page.waitForLoadState('networkidle').catch(() => { });
//     await page.waitForTimeout(2000);

//     // Capture keywords from table
//     const keywords: string[] = await table.columnCells.allInnerTexts();
//     const columnNames: string[] = await table.columnHeader.allInnerTexts();

//     let failedColumns = 0;

//     for (let i = 0; i < keywords.length; i++) {

//         let keyword = keywords[i];

//         // Handle special column formats
//         if (i === 0) {
//             keyword = keywords[i].split('(')[1]?.replace(')', '').trim();
//         }

//         if (i === 4) {
//             keyword = keywords[i].split('(')[0].trim();
//         }

//         if (i === 5) {
//             keyword = keywords[i].split('$')[1]?.trim();
//         }

//         // Apply search
//         const searchBox = page.getByPlaceholder('Search').nth(1);
//         await searchBox.waitFor({ state: 'visible' });
//         await searchBox.fill(keyword);
//         await page.keyboard.press('Enter');
//         // Search is a major operation - prefer networkidle
//         await page.waitForLoadState('networkidle').catch(() => { });
//         await page.waitForTimeout(5000);

//         const isNoRecord = await page.getByText('No records to display').isVisible();

//         // Validate: search should return results
//         if (isNoRecord) {
//             console.log(`Search failed for column: ${columnNames[i]}`);
//             failedColumns++;
//         }

//         expect(isNoRecord).toBe(false);

//         let totalRecords = Number(await page.locator('#record-total').first().innerText());

//         // Validate all pages
//         while (totalRecords > 0) {

//             const rows = await page.locator('//*[@id="gridcollection_content_table"]/tbody/tr').all();

//             for (const row of rows) {

//                 const cells = await row.allTextContents();

//                 const present = cells.some((cell: string) => cell.includes(keyword));

//                 // Each row must contain keyword
//                 if (!present) {
//                     console.log(`Keyword "${keyword}" missing in filtered row`);
//                 }

//                 expect(present).toBe(true);
//             }

//             await pagination.goToNextPageBtn.waitFor({ state: 'visible' });
//             await pagination.goToNextPageBtn.click();
//             await page.waitForTimeout(500);
//             // Pagination requires processing time
//             await page.waitForLoadState('networkidle').catch(() => { });
//             await page.waitForTimeout(2000);

//             totalRecords -= 50;
//         }

//         // Reset
//         await pagination.FirstPageBtn.waitFor({ state: 'visible' });
//         await pagination.FirstPageBtn.click();
//         await page.waitForTimeout(500);
//         await page.waitForLoadState('networkidle').catch(() => { });
//         await page.waitForTimeout(2000);
//     }

//     if (failedColumns === 0) {
//         console.log('Search filter works across all columns');
//     }
 


// });


// test('TC_Verify_Search_Bar_Partial_And_CaseInsensitive', async ({ }) => {


//     test.setTimeout(2000000);
    
//     const keywords = ['Active', 'aCtIvE', 'a'];

//     for (const keyword of keywords) {

//         let beforeCount = 0;
//         let afterCount = 0;

//         // Initial state sync
//         await page.waitForLoadState('networkidle').catch(() => { });
//         await page.waitForTimeout(2000);

//         let totalRecords = Number(await page.locator('#record-total').first().innerText());


//         // Count records BEFORE search
//         while (totalRecords > 0) {

//             const rows = await page.locator('//*[@id="gridcollection_content_table"]/tbody/tr').all();



//             for (const row of rows) {


//                 const cells = await row.allTextContents();

//                 if (cells.some((cell: string) => cell.toLowerCase().includes(keyword.toLowerCase()))) {
//                     beforeCount++;
//                 }
//             }

//             await pagination.goToNextPageBtn.waitFor({ state: 'visible' });
//             await pagination.goToNextPageBtn.click();
//             await page.waitForTimeout(500);
//             await page.waitForLoadState('networkidle').catch(() => { });
//             await page.waitForTimeout(2000);

//             totalRecords -= 50;
//         }

//         await pagination.FirstPageBtn.waitFor({ state: 'visible' });
//         await pagination.FirstPageBtn.click();
//         await page.waitForTimeout(500);
//         await page.waitForLoadState('networkidle').catch(() => { });
//         await page.waitForTimeout(2000);

//         // Apply search
//         const searchBox = page.getByPlaceholder('Search').nth(1);
//         await searchBox.waitFor({ state: 'visible' });
//         await searchBox.fill(keyword);
//         await page.keyboard.press('Enter');
//         // Search is a major operation
//         await page.waitForLoadState('networkidle').catch(() => { });
//         await page.waitForTimeout(5000);

//         totalRecords = Number(await page.locator('#record-total').first().innerText());

//         // Count records AFTER search
//         while (totalRecords > 0) {

//             const rows = await page.locator('//*[@id="gridcollection_content_table"]/tbody/tr').all();

//             for (const row of rows) {

//                 const cells = await row.allTextContents();

//                 const present = cells.some((c: string) => c.toLowerCase().includes(keyword.toLowerCase()));

//                 // Validate filtered rows
//                 if (!present) {
//                     console.log(`Keyword "${keyword}" missing after filter`);
//                 }

//                 expect(present).toBe(true);

//                 if (present) {
//                     afterCount++;
//                 }
//             }

//             await pagination.goToNextPageBtn.waitFor({ state: 'visible' });
//             await pagination.goToNextPageBtn.click();
//             await page.waitForTimeout(500);
//             await page.waitForLoadState('networkidle').catch(() => { });
//             await page.waitForTimeout(2000);

//             totalRecords -= 50;
//         }

//         // Final count validation
//         if (beforeCount !== afterCount) {
//             console.log(`Count mismatch for keyword "${keyword}"`);
//             console.log(`Before: ${beforeCount}, After: ${afterCount}`);
//         }

//         expect(afterCount).toBe(beforeCount);

//         // Reset search
//         const searchBoxReset = page.getByPlaceholder('Search').nth(1);
//         await searchBoxReset.waitFor({ state: 'visible' });
//         await searchBoxReset.clear();
//         await page.keyboard.press('Enter');
//         // Major operation - search clear refresh
//         await page.waitForLoadState('networkidle').catch(() => { });
//         await page.waitForTimeout(2000);

//         await pagination.FirstPageBtn.waitFor({ state: 'visible' });
//         await pagination.FirstPageBtn.click();
//         await page.waitForTimeout(500);
//         await page.waitForLoadState('networkidle').catch(() => { });
//         await page.waitForTimeout(2000);
//     }
  
// });



