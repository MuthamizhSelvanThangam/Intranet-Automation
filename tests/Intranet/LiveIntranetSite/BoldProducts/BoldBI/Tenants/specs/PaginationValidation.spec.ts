
// import { test, expect } from '@playwright/test';
// import { site } from "../Utils/weblink";
// import { DBDateFormat, defaultBrowser, siteDateFormat } from '../helpers/GlobalSetup'
// import * as XLSX from 'xlsx';
// import * as path from 'path';
// import console from 'console';
// import Filter from '../helpers/filter';
// import Tab from '../helpers/tab';
// import { doesNotThrow } from 'assert';
// import { on } from 'cluster';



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

// });


// test.afterAll(async () => {
//     await page.close();
//     await browser.close();
// });


// test('TC_Verify_Bottom_Pagination_Next_Previous_And_Count', async ({ }) => {


//     test.setTimeout(2000000);


//     await filter.setCustomRange('1/1/2026 - 1/31/2026');


//     let actualStartFrom = Number(await pagination.startFrom.innerText());
//     let actualEndAt = Number(await pagination.endAt.innerText());
//     let actualTotalNoOfItem = Number(await pagination.totalNoOfItem.innerText());
//     let actualCurrentPage = Number(await pagination.currentPage.innerText());

//     let expectedStartFrom = 1;
//     let expectedEndAt = 0;
//     let expectedCurrentPage = 1;
//     let expectedTotalNoOfItem = 0;

//     // Forward Pagination Validation
//     while (true) {

//         const currentPageRowCount = await table.rowCells1.count();

//         expectedTotalNoOfItem += currentPageRowCount;
//         expectedEndAt += currentPageRowCount;

//         actualStartFrom = Number(await pagination.startFrom.innerText());
//         actualEndAt = Number(await pagination.endAt.innerText());
//         actualCurrentPage = Number(await pagination.currentPage.innerText());

//         console.log(`Page ${actualCurrentPage} | Expected: ${expectedStartFrom}-${expectedEndAt} | Actual: ${actualStartFrom}-${actualEndAt}`);

//         expect(actualStartFrom).toBe(expectedStartFrom);
//         expect(actualEndAt).toBe(expectedEndAt);
//         expect(actualCurrentPage).toBe(expectedCurrentPage);

//         const isNextPageDisabled = await pagination.IsNextPageDisabled.isVisible();

//         if (isNextPageDisabled) {

//             expect(actualEndAt).toBe(actualTotalNoOfItem);

//             break;
//         }

//         await functions.clickAndWait(pagination.goToNextPageBtn);

//         await functions.waitForProcessing();

//         expectedCurrentPage++;
//         expectedStartFrom += 50;
//     }

//     // Validate total records
//     expect(actualTotalNoOfItem).toBe(expectedTotalNoOfItem);


//     // Backward Pagination Validation
//     while (true) {

//         const isFirstPageDisabled = await pagination.IsFirstPageDisabled.isVisible();

//         if (isFirstPageDisabled) {

//             actualStartFrom = Number(await pagination.startFrom.innerText());
//             actualCurrentPage = Number(await pagination.currentPage.innerText());

//             expect(actualStartFrom).toBe(1);
//             expect(actualCurrentPage).toBe(1);

//             break;
//         }

//         await functions.clickAndWait(pagination.goToPreviousPageBtn);

//         await functions.waitForProcessing();

//         expectedCurrentPage--;
//         expectedStartFrom -= 50;

//         actualStartFrom = Number(await pagination.startFrom.innerText());
//         actualEndAt = Number(await pagination.endAt.innerText());
//         actualCurrentPage = Number(await pagination.currentPage.innerText());

//         const currentPageRowCount = await table.rowCells1.count();

//         expectedEndAt -= currentPageRowCount;

//         console.log(`Page ${actualCurrentPage} | Expected Start: ${expectedStartFrom} | Actual Start: ${actualStartFrom}`);

//         expect(actualStartFrom).toBe(expectedStartFrom);
//         expect(actualCurrentPage).toBe(expectedCurrentPage);
//     }

//     console.log('Bottom pagination is functioning properly');


// });















// test('TC_Verify_Top_Pagination_Next_Previous_Buttons_And_Count', async ({ }) => {


//     test.setTimeout(2000000);


//     await filter.setCustomRange('1/1/2026 - 1/31/2026');


//     let actualStartFrom = Number(await pagination.startFrom.innerText());
//     let actualEndAt = Number(await pagination.endAt.innerText());
//     let actualTotalNoOfItem = Number(await pagination.totalNoOfItem.innerText());
//     let actualCurrentPage = Number(await pagination.currentPage.innerText());

//     let expectedStartFrom = 1;
//     let expectedEndAt = 0;
//     let expectedCurrentPage = 1;
//     let expectedTotalNoOfItem = 0;

//     // Forward Pagination Validation
//     while (true) {

//         const currentPageRowCount = await table.rowCells1.count();

//         expectedTotalNoOfItem += currentPageRowCount;
//         expectedEndAt += currentPageRowCount;

//         actualStartFrom = Number(await pagination.startFrom.innerText());
//         actualEndAt = Number(await pagination.endAt.innerText());
//         actualCurrentPage = Number(await pagination.currentPage.innerText());

//         console.log(`Page ${actualCurrentPage} | Expected: ${expectedStartFrom}-${expectedEndAt} | Actual: ${actualStartFrom}-${actualEndAt}`);

//         expect(actualStartFrom).toBe(expectedStartFrom);
//         expect(actualEndAt).toBe(expectedEndAt);
//         expect(actualCurrentPage).toBe(expectedCurrentPage);

//         const isNextPageDisabled = await pagination.IsNextPageDisabled.isVisible();

//         if (isNextPageDisabled) {

//             expect(actualEndAt).toBe(actualTotalNoOfItem);

//             break;
//         }

//         await functions.clickAndWait(pagination.NextPageBtn);

//         await functions.waitForProcessing();

//         expectedCurrentPage++;
//         expectedStartFrom += 50;
//     }

//     // Validate total records
//     expect(actualTotalNoOfItem).toBe(expectedTotalNoOfItem);


//     // Backward Pagination Validation
//     while (true) {

//         const isFirstPageDisabled =
//             await pagination.IsFirstPageDisabled.isVisible();

//         if (isFirstPageDisabled) {

//             actualStartFrom = Number(await pagination.startFrom.innerText());
//             actualCurrentPage = Number(await pagination.currentPage.innerText());

//             expect(actualStartFrom).toBe(1);
//             expect(actualCurrentPage).toBe(1);

//             break;
//         }

//         await functions.clickAndWait(pagination.PreviousPageBtn);

//         await functions.waitForProcessing();

//         expectedCurrentPage--;
//         expectedStartFrom -= 50;

//         actualStartFrom = Number(await pagination.startFrom.innerText());
//         actualEndAt = Number(await pagination.endAt.innerText());
//         actualCurrentPage = Number(await pagination.currentPage.innerText());

//         const currentPageRowCount = await table.rowCells1.count();

//         expectedEndAt -= currentPageRowCount;

//         console.log(`Page ${actualCurrentPage} | Expected Start: ${expectedStartFrom} | Actual Start: ${actualStartFrom}`);

//         expect(actualStartFrom).toBe(expectedStartFrom);
//         expect(actualCurrentPage).toBe(expectedCurrentPage);
//     }

//     console.log('Top pagination is functioning properly');

// });
















// test('TC_Verify_Top_X_Bottom_Pagination_and_Specficpage', async ({ }) => {


//     const specficPage = '3';

//     // Check if specific page number exists
//     if (await page.locator('.e-numericcontainer').getByText(specficPage).isVisible()) {

//         // Click specific page number
//         await functions.clickAndWait(page.locator('.e-numericcontainer').getByText(specficPage));
//         await functions.waitForProcessing()

//         // Validate page selection
//         expect(Number(await pagination.currentPage.innerText())).toBe(Number(specficPage));

//         // Click next (top pagination)
//         await pagination.goToNextPageBtn.click();
//         await functions.waitForProcessing()

//         expect(Number(await pagination.currentPage.innerText())).toBe(Number(specficPage) + 1);

//         // Click previous (top pagination)
//         await pagination.goToPreviousPageBtn.click();
//         await functions.waitForProcessing()

//         expect(Number(await pagination.currentPage.innerText())).toBe(Number(specficPage));

//         // Bottom pagination next
//         await pagination.NextPageBtn.click();
//         await functions.waitForProcessing()

//         expect(Number(await pagination.currentPage.innerText())).toBe(Number(specficPage) + 1);

//         // Bottom pagination previous
//         await pagination.NextPageBtn.click();
//         await functions.waitForProcessing()

//         expect(Number(await pagination.currentPage.innerText())).toBe(Number(specficPage));
//     }

//     console.log('Top X bottom pagination is funtioning properly');

// });

