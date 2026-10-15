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

//     test.setTimeout(1200000)

//     await page.goto(site.BoldReports_TenantList);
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

// });


// test.afterAll(async () => {
//     await page.close();
//     await browser.close();
// });





// test('TC_Verify_CreatedOn_Range_Today', async ({ }) => {


//     // Apply Today Filter
//     await functions.clickAndWait(filter.filterBtn);

//     await functions.clickAndWait(filter.calendarIcon);

//     await functions.clickAndWait(filter.defaultRangeSet.first());

//     const ActualRange = await filter.SelectRange.nth(0).inputValue();

//     await functions.clickAndWait(filter.closeMoreFilterDialog.first());

//     await functions.waitForProcessing();

//     // Calculate expected date range
//     const today = new Date();

//     const rangeStart = new Date(today);
//     rangeStart.setHours(0, 0, 0, 0);

//     const rangeEnd = new Date(today);
//     rangeEnd.setHours(23, 59, 59, 999);

//     const ExpectedRange = `${await siteDateFormat(rangeStart)} - ${await siteDateFormat(rangeEnd)}`;

//     if (ExpectedRange != ActualRange) {
//         console.log(
//             `Created On field | Expected Range: ${ExpectedRange} Actual Range: ${ActualRange}`
//         );
//     }

//     expect(ExpectedRange).toBe(ActualRange);

//     const allDates: string[] = [];

//     // Collect all values from Created On column
//     await functions.dataContainsInColumn(7, allDates);



//     if (allDates.length >= 0) {

//         // Validate all records
//         for (const dateValue of allDates) {

//             const actualDate = new Date(dateValue);

//             const isWithinRange = actualDate.getTime() >= rangeStart.getTime() && actualDate.getTime() <= rangeEnd.getTime();

//             expect(isWithinRange, `Expected Range: ${rangeStart.toLocaleString()} - ${rangeEnd.toLocaleString()}| Actual Date: ${actualDate.toLocaleString()}`).toBeTruthy();
//         }

//         console.log(`Successfully validated the Last 2 Days filter`);

//     }
//     else {
//         console.log('No Records found')
//     }

// });





// test('TC_Verify_CreatedOn_Range_Last2Days', async () => {


//     // Apply Last 2 Days Filter
//     await functions.clickAndWait(filter.filterBtn);
//     await functions.clickAndWait(filter.calendarIcon);
//     await functions.clickAndWait(filter.defaultRangeSet.nth(1));
//     const ActualRange = await filter.SelectRange.nth(0).inputValue();
//     await functions.clickAndWait(filter.closeMoreFilterDialog.first());
//     await functions.waitForProcessing();

//     // Calculate expected date range
//     const today = new Date();

//     const rangeStart = new Date(today);
//     rangeStart.setDate(today.getDate() - 1);
//     rangeStart.setHours(0, 0, 0, 0);

//     const rangeEnd = new Date(today);
//     rangeEnd.setHours(23, 59, 59, 999);

//     const ExpectedRange = `${await siteDateFormat(rangeStart)} - ${await siteDateFormat(rangeEnd)}`;

//     if (ExpectedRange != ActualRange) {
//         console.log(`Created On field | Excepted Range: ${ExpectedRange} Actual Range ${ActualRange}`)
//     }

//     expect(ExpectedRange).toBe(ActualRange)


//     const allDates: string[] = [];

//     // Collect all values from Created On column
//     await functions.dataContainsInColumn(7, allDates);



//     if (allDates.length >= 0) {

//         // Validate all records
//         for (const dateValue of allDates) {

//             const actualDate = new Date(dateValue);

//             expect(isNaN(actualDate.getTime()), `Invalid date format found: ${dateValue}`).toBeFalsy();

//             const isWithinRange = actualDate.getTime() >= rangeStart.getTime() && actualDate.getTime() <= rangeEnd.getTime();

//             expect(isWithinRange, `Expected Range: ${rangeStart.toLocaleString()} - ${rangeEnd.toLocaleString()}| Actual Date: ${actualDate.toLocaleString()}`).toBeTruthy();
//         }

//         console.log(`Successfully validated the Today filter`);

//     }
//     else {
//         console.log('No Records found')
//     }


// });








// test('TC_Verify_CreatedOn_Range_ThisWeek', async ({ }) => {

//     // Apply This Week Filter
//     await functions.clickAndWait(filter.filterBtn);

//     await functions.clickAndWait(filter.calendarIcon);

//     await functions.clickAndWait(filter.defaultRangeSet.nth(2));

//     const ActualRange = await filter.SelectRange.nth(0).inputValue();

//     await functions.clickAndWait(filter.closeMoreFilterDialog.first());

//     await functions.waitForProcessing();

//     // Calculate expected date range
//     const today = new Date();

//     const rangeStart = new Date(today);
//     rangeStart.setDate(today.getDate() - today.getDay());
//     rangeStart.setHours(0, 0, 0, 0);

//     const rangeEnd = new Date(today);
//     rangeEnd.setHours(23, 59, 59, 999);

//     const ExpectedRange = `${await siteDateFormat(rangeStart)} - ${await siteDateFormat(rangeEnd)}`;

//     if (ExpectedRange != ActualRange) {
//         console.log(
//             `Created On field | Expected Range: ${ExpectedRange} Actual Range: ${ActualRange}`
//         );
//     }

//     expect(ExpectedRange).toBe(ActualRange);

//     const allDates: string[] = [];

//     // Collect all values from Created On column
//     await functions.dataContainsInColumn(7, allDates);



//     if (allDates.length >= 0) {

//         // Validate all records
//         for (const dateValue of allDates) {

//             const actualDate = new Date(dateValue);

//             expect(isNaN(actualDate.getTime()), `Invalid date format found: ${dateValue}`).toBeFalsy();

//             const isWithinRange = actualDate.getTime() >= rangeStart.getTime() && actualDate.getTime() <= rangeEnd.getTime();

//             expect(isWithinRange, `Expected Range: ${rangeStart.toLocaleString()} - ${rangeEnd.toLocaleString()}| Actual Date: ${actualDate.toLocaleString()}`).toBeTruthy();
//         }

//         console.log(`Successfully validated this Week filter`);

//     }
//     else {
//         console.log('No Records found')
//     }


// });


// test('TC_Verify_CreatedOn_Range_Last7Days', async ({ }) => {

//     test.setTimeout(2000000)

//     // Apply Last 7 Days Filter
//     await functions.clickAndWait(filter.filterBtn);

//     await functions.clickAndWait(filter.calendarIcon);

//     await functions.clickAndWait(filter.defaultRangeSet.nth(3));

//     const ActualRange = await filter.SelectRange.nth(0).inputValue();

//     await functions.clickAndWait(filter.closeMoreFilterDialog.first());

//     await functions.waitForProcessing();

//     // Calculate expected date range
//     const today = new Date();

//     const rangeStart = new Date(today);
//     rangeStart.setDate(today.getDate() - 6);
//     rangeStart.setHours(0, 0, 0, 0);

//     const rangeEnd = new Date(today);
//     rangeEnd.setHours(23, 59, 59, 999);

//     const ExpectedRange = `${await siteDateFormat(rangeStart)} - ${await siteDateFormat(rangeEnd)}`;

//     if (ExpectedRange != ActualRange) {
//         console.log(`Created On field | Expected Range: ${ExpectedRange} Actual Range: ${ActualRange}`);
//     }

//     expect(ExpectedRange).toBe(ActualRange);

//     const allDates: string[] = [];

//     // Collect all values from Created On column
//     await functions.dataContainsInColumn(7, allDates);



//     if (allDates.length >= 0) {

//         // Validate all records
//         for (const dateValue of allDates) {

//             const actualDate = new Date(dateValue);

//             const isWithinRange = actualDate.getTime() >= rangeStart.getTime() && actualDate.getTime() <= rangeEnd.getTime();

//             expect(isWithinRange, `Expected Range: ${rangeStart.toLocaleString()} - ${rangeEnd.toLocaleString()}| Actual Date: ${actualDate.toLocaleString()}`).toBeTruthy();
//         }

//         console.log(`Successfully validated the Last 7 Days filter`);

//     }
//     else {
//         console.log('No Records found')
//     }

// });


// test('TC_Verify_CreatedOn_Range_ThisMonth', async ({ }) => {


//     // Apply This Month Filter
//     await functions.clickAndWait(filter.filterBtn);

//     await functions.clickAndWait(filter.calendarIcon);

//     await functions.clickAndWait(filter.defaultRangeSet.nth(4));

//     const ActualRange = await filter.SelectRange.nth(0).inputValue();

//     await functions.clickAndWait(filter.closeMoreFilterDialog.first());

//     await functions.waitForProcessing();

//     // Calculate expected date range
//     const today = new Date();

//     const rangeStart = new Date(today.getFullYear(), today.getMonth(), 1);
//     rangeStart.setHours(0, 0, 0, 0);

//     const rangeEnd = new Date(today);
//     rangeEnd.setHours(23, 59, 59, 999);

//     const ExpectedRange = `${await siteDateFormat(rangeStart)} - ${await siteDateFormat(rangeEnd)}`;

//     if (ExpectedRange != ActualRange) {
//         console.log(
//             `Created On field | Expected Range: ${ExpectedRange} Actual Range: ${ActualRange}`
//         );
//     }

//     expect(ExpectedRange).toBe(ActualRange);

//     const allDates: string[] = [];

//     // Collect all values from Created On column
//     await functions.dataContainsInColumn(7, allDates);



//     if (allDates.length >= 0) {

//         // Validate all records
//         for (const dateValue of allDates) {

//             const actualDate = new Date(dateValue);

//             const isWithinRange = actualDate.getTime() >= rangeStart.getTime() && actualDate.getTime() <= rangeEnd.getTime();

//             expect(isWithinRange, `Expected Range: ${rangeStart.toLocaleString()} - ${rangeEnd.toLocaleString()}| Actual Date: ${actualDate.toLocaleString()}`).toBeTruthy();
//         }

//         console.log(`Successfully validated this Month filter`);

//     }
//     else {
//         console.log('No Records found')
//     }
// });


// test('TC_Verify_CreatedOn_Range_Last30Days', async ({ }) => {


//     // Apply This Month Filter
//     await functions.clickAndWait(filter.filterBtn);

//     await functions.clickAndWait(filter.calendarIcon);

//         await functions.clickAndWait(filter.defaultRangeSet.nth(5));


//     const ActualRange = await filter.SelectRange.nth(0).inputValue();

//     await functions.clickAndWait(filter.closeMoreFilterDialog.first());

//     await functions.waitForProcessing();

//      // Calculate expected date range
//          const today = new Date();
     
//         const rangeStart = new Date();
//         rangeStart.setDate(rangeStart.getDate() - 29);
//         rangeStart.setHours(0, 0, 0, 0);

//     const rangeEnd = new Date(today);
//     rangeEnd.setHours(23, 59, 59, 999);

//     const ExpectedRange = `${await siteDateFormat(rangeStart)} - ${await siteDateFormat(rangeEnd)}`;

//     if (ExpectedRange != ActualRange) {
//         console.log(
//             `Created On field | Expected Range: ${ExpectedRange} Actual Range: ${ActualRange}`
//         );
//     }

//     expect(ExpectedRange).toBe(ActualRange);

//     const allDates: string[] = [];

//     // Collect all values from Created On column
//     await functions.dataContainsInColumn(7, allDates);



//     if (allDates.length >= 0) {

//         // Validate all records
//         for (const dateValue of allDates) {

//             const actualDate = new Date(dateValue);

//             const isWithinRange = actualDate.getTime() >= rangeStart.getTime() && actualDate.getTime() <= rangeEnd.getTime();

//             expect(isWithinRange, `Expected Range: ${rangeStart.toLocaleString()} - ${rangeEnd.toLocaleString()}| Actual Date: ${actualDate.toLocaleString()}`).toBeTruthy();
//         }

//         console.log(`Successfully validated the Last 30 Days filter`);

//     }
//     else {
//         console.log('No Records found')
//     }

// });


// test('TC_Verify_CreatedOn_Range_LastMonth', async ({ }) => {


//     // Apply Last Month Filter
//     await functions.clickAndWait(filter.filterBtn);

//     await functions.clickAndWait(filter.calendarIcon);

//     await functions.clickAndWait(filter.defaultRangeSet.nth(6));

//     const ActualRange = await filter.SelectRange.nth(0).inputValue();

//     await functions.clickAndWait(filter.closeMoreFilterDialog.first());

//     await functions.waitForProcessing();

//     // Calculate expected date range
//     const today = new Date();

//     const rangeStart = new Date(
//         today.getFullYear(),
//         today.getMonth() - 1,
//         1
//     );
//     rangeStart.setHours(0, 0, 0, 0);

//     const rangeEnd = new Date(
//         today.getFullYear(),
//         today.getMonth(),
//         0
//     );
//     rangeEnd.setHours(23, 59, 59, 999);

//     const ExpectedRange = `${await siteDateFormat(rangeStart)} - ${await siteDateFormat(rangeEnd)}`;

//     if (ExpectedRange != ActualRange) {
//         console.log(
//             `Created On field | Expected Range: ${ExpectedRange} Actual Range: ${ActualRange}`
//         );
//     }

//     expect(ExpectedRange).toBe(ActualRange);

//     const allDates: string[] = [];

//     // Collect all values from Created On column
//     await functions.dataContainsInColumn(7, allDates);



//     if (allDates.length >= 0) {

//         // Validate all records
//         for (const dateValue of allDates) {

//             const actualDate = new Date(dateValue);

//             const isWithinRange = actualDate.getTime() >= rangeStart.getTime() && actualDate.getTime() <= rangeEnd.getTime();

//             expect(isWithinRange, `Expected Range: ${rangeStart.toLocaleString()} - ${rangeEnd.toLocaleString()}| Actual Date: ${actualDate.toLocaleString()}`).toBeTruthy();
//         }

//         console.log(`Successfully validated the Last Month filter`);

//     }
//     else {
//         console.log('No Records found')
//     }


// });


// test('TC_Verify_CreatedOn_Range_Last90Days', async ({ }) => {


//     // Apply Last 90 Days Filter
//     await functions.clickAndWait(filter.filterBtn);

//     await functions.clickAndWait(filter.calendarIcon);

//     await functions.clickAndWait(filter.defaultRangeSet.nth(7));

//     const ActualRange = await filter.SelectRange.nth(0).inputValue();

//     await functions.clickAndWait(filter.closeMoreFilterDialog.first());

//     await functions.waitForProcessing();

//     // Calculate expected date range
//     const today = new Date();

//     const rangeStart = new Date(today);
//     rangeStart.setDate(today.getDate() - 89);
//     rangeStart.setHours(0, 0, 0, 0);

//     const rangeEnd = new Date(today);
//     rangeEnd.setHours(23, 59, 59, 999);

//     const ExpectedRange = `${await siteDateFormat(rangeStart)} - ${await siteDateFormat(rangeEnd)}`;

//     if (ExpectedRange != ActualRange) {
//         console.log(
//             `Created On field | Expected Range: ${ExpectedRange} Actual Range: ${ActualRange}`
//         );
//     }

//     expect(ExpectedRange).toBe(ActualRange);

//     const allDates: string[] = [];

//     // Collect all values from Created On column
//     await functions.dataContainsInColumn(7, allDates);



//     if (allDates.length >= 0) {

//         // Validate all records
//         for (const dateValue of allDates) {

//             const actualDate = new Date(dateValue);

//             const isWithinRange = actualDate.getTime() >= rangeStart.getTime() && actualDate.getTime() <= rangeEnd.getTime();

//             expect(isWithinRange, `Expected Range: ${rangeStart.toLocaleString()} - ${rangeEnd.toLocaleString()}| Actual Date: ${actualDate.toLocaleString()}`).toBeTruthy();
//         }

//         console.log(`Successfully validated the Last 90 Days filter`);

//     }
//     else {
//         console.log('No Records found')
//     }

// });


// test('TC_Verify_CreatedOn_Range_Custom', async ({ }) => {


//     const customRange = '1/1/2025 - 12/31/2025';

//     await page.locator('.body-section').first().waitFor({ state: 'visible' });

//     await functions.waitForProcessing();

//     // Apply Custom Range Filter
//     await filter.setCustomRange(customRange);

//     const ActualRange = await filter.SelectRange.nth(0).inputValue();

//     await functions.waitForProcessing();

//     // Parse Date Range
//     const [start, end] = customRange.split('-').map(value => value.trim());

//     const [startMonth, startDay, startYear] = start.split('/');

//     const [endMonth, endDay, endYear] = end.split('/');

//     const rangeStart = new Date(
//         Number(startYear),
//         Number(startMonth) - 1,
//         Number(startDay)
//     );
//     rangeStart.setHours(0, 0, 0, 0);

//     const rangeEnd = new Date(
//         Number(endYear),
//         Number(endMonth) - 1,
//         Number(endDay)
//     );
//     rangeEnd.setHours(23, 59, 59, 999);

//     const ExpectedRange = `${await siteDateFormat(rangeStart)} - ${await siteDateFormat(rangeEnd)}`;

//     if (ExpectedRange != ActualRange) {
//         console.log(
//             `Created On field | Expected Range: ${ExpectedRange} Actual Range: ${ActualRange}`
//         );
//     }

//     expect(ExpectedRange).toBe(ActualRange);

//     const allDates: string[] = [];

//     // Collect all values from Created On column
//     await functions.dataContainsInColumn(7, allDates);



//     if (allDates.length >= 0) {

//         // Validate all records
//         for (const dateValue of allDates) {

//             const actualDate = new Date(dateValue);

//             const isWithinRange = actualDate.getTime() >= rangeStart.getTime() && actualDate.getTime() <= rangeEnd.getTime();

//             expect(isWithinRange, `Expected Range: ${rangeStart.toLocaleString()} - ${rangeEnd.toLocaleString()}| Actual Date: ${actualDate.toLocaleString()}`).toBeTruthy();
//         }

//         console.log(`Successfully validated the Custom range filter`);

//     }
//     else {
//         console.log('No Records found')
//     }

// });

