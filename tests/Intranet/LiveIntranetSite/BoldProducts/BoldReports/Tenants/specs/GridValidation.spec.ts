
// import { test, expect } from '@playwright/test';
// import { site } from "../Utils/weblink"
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


// async function ColumnSortingType(SortType: string, ColumnNo: number) {
//     SortType = await table.columnHeader.nth(ColumnNo - 1).getAttribute('aria-sort');
//     console.log(`Sort Type: ${SortType}`);
// }






// test('TC_Verify_Customer_Name_Column_sorting', async ({ }) => {


//     const ColumnNo = 1;

//     // Capture initial sort state
//     let SortType: string = '';
//     ColumnSortingType(SortType, ColumnNo);

//     let defaultOrder: string[] = [];

//     // Get full dataset
//     await functions.dataContainsInColumn(ColumnNo, defaultOrder);


//     // Clean values & build expected ascending order
//     const ExpectAcsendingOrder = [...defaultOrder].map(x => x.split('\n')[0]).sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }));

//     // Navigate to first page
//     await functions.navigateToFirstPage();

//     // Apply ascending sort
//     await functions.clickAndWait(table.columnHeader.nth(ColumnNo - 1));

//     // Sorting is a major operation
//     await functions.waitForProcessing();

//     ColumnSortingType(SortType, ColumnNo);


//     const ActualAcsendingOrder: string[] = [];

//     await functions.dataContainsInColumn(ColumnNo, ActualAcsendingOrder);

//     // Clean UI data
//     const CleanAscendingOrder = ActualAcsendingOrder.map(x => x.split('\n')[0]);

//     expect(ExpectAcsendingOrder).toStrictEqual(CleanAscendingOrder);

//     // Build expected descending order
//     const ExpectDescendingOrder = [...ExpectAcsendingOrder].reverse();

//     // Navigate to first page
//     await functions.navigateToFirstPage();

//     // Apply descending sort
//     await functions.clickAndWait(table.columnHeader.nth(ColumnNo - 1));

//     // Sorting is a major operation
//     await functions.waitForProcessing();

//     ColumnSortingType(SortType, ColumnNo);

//     const ActualDesendingOrder: string[] = [];

//     await functions.dataContainsInColumn(ColumnNo, ActualDesendingOrder);

//     // Clean UI data
//     const CleanDescendingOrder = ActualDesendingOrder.map(x => x.split('\n')[0]);

//     expect(ExpectDescendingOrder).toStrictEqual(CleanDescendingOrder);

//     // Navigate back to first page
//     await functions.navigateToFirstPage();

// });


// test('TC_Verify_TenantName_Column_sorting', async ({ }) => {

//     const ColumnNo = 2;

//     // Capture initial sort state
//     const SortType: string = '';
//     ColumnSortingType(SortType, ColumnNo);

//     let defaultOrder: string[] = [];

//     // Get full dataset
//     await functions.dataContainsInColumn(ColumnNo, defaultOrder);

//     // Clean values before sorting
//     defaultOrder = defaultOrder.map(value => value.split('\n')[0]);

//     // Build expected ascending
//     const expectedAsc = [...defaultOrder].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));

//     // Navigate to first page
//     await functions.navigateToFirstPage();

//     // Apply ascending sort
//     await functions.clickAndWait(table.columnHeader.nth(ColumnNo - 1));

//     // Sorting is a major operation
//     await functions.waitForProcessing();

//     ColumnSortingType(SortType, ColumnNo);

//     const actualAsc: string[] = [];

//     await functions.dataContainsInColumn(ColumnNo, actualAsc);

//     const formattedActualAsc = actualAsc.map(value => value.split('\n')[0]);

//     expect(expectedAsc).toStrictEqual(formattedActualAsc);

//     // Build expected descending
//     const expectedDesc = [...expectedAsc].reverse();

//     // Navigate to first page
//     await functions.navigateToFirstPage();

//     // Apply ascending sort
//     await functions.clickAndWait(table.columnHeader.nth(ColumnNo - 1));

//     // Sorting is a major operation
//     await functions.waitForProcessing();

//     ColumnSortingType(SortType, ColumnNo);

//     const actualDesc: string[] = [];

//     await functions.dataContainsInColumn(ColumnNo, actualDesc);

//     const formattedActualDesc = actualDesc.map(value => value.split('\n')[0]);

//     expect(expectedDesc).toStrictEqual(formattedActualDesc);

//     // Return to first page
//     await functions.navigateToFirstPage();

// })


// test('TC_Verify_Known_Company_Column_sorting', async ({ }) => {


//     const ColumnNo = 3;

//     // Capture initial sort state
//     let SortType: string = '';
//     ColumnSortingType(SortType, ColumnNo);

//     let defaultOrder: string[] = [];

//     // Get full dataset
//     await functions.dataContainsInColumn(ColumnNo, defaultOrder);

//     // Build expected ascending
//     const expectedAsc = [...defaultOrder].sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }));

//     // Navigate to first page
//     await functions.navigateToFirstPage();

//     // Apply ascending sort
//     await functions.clickAndWait(table.columnHeader.nth(ColumnNo - 1));

//     // Sorting is a major operation
//     await functions.waitForProcessing();

//     ColumnSortingType(SortType, ColumnNo);

//     const actualAsc: string[] = [];

//     await functions.dataContainsInColumn(ColumnNo, actualAsc);

//     expect(expectedAsc).toStrictEqual(actualAsc);

//     // Build expected descending
//     const expectedDesc = [...expectedAsc].reverse();

//     // Navigate to first page
//     await functions.navigateToFirstPage();

//     // Apply ascending sort
//     await functions.clickAndWait(table.columnHeader.nth(ColumnNo - 1));

//     // Sorting is a major operation
//     await functions.waitForProcessing();

//     ColumnSortingType(SortType, ColumnNo);

//     const actualDesc: string[] = [];

//     await functions.dataContainsInColumn(ColumnNo, actualDesc);

//     expect(expectedDesc).toStrictEqual(actualDesc);

//     // Return to first page
//     await functions.navigateToFirstPage();

// });


// test('TC_Verify_Status_Column_sorting', async ({ }) => {


//     const ColumnNo = 4;

//     // Capture initial sort state
//     let SortType: string = '';
//     ColumnSortingType(SortType, ColumnNo);

//     let defaultOrder: string[] = [];

//     // Get full dataset
//     await functions.dataContainsInColumn(ColumnNo, defaultOrder);

//     // Build expected ascending
//     const expectedAsc = [...defaultOrder].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));

//     // Navigate to first page
//     await functions.navigateToFirstPage();

//     // Apply ascending sort
//     await functions.clickAndWait(table.columnHeader.nth(ColumnNo - 1));

//     // Sorting is a major operation
//     await functions.waitForProcessing();

//     ColumnSortingType(SortType, ColumnNo);

//     const actualAsc: string[] = [];

//     await functions.dataContainsInColumn(ColumnNo, actualAsc);

//     expect(expectedAsc).toStrictEqual(actualAsc);

//     // Build expected descending
//     const expectedDesc = [...expectedAsc].reverse();

//     // Navigate to first page
//     await functions.navigateToFirstPage();

//     // Apply ascending sort
//     await functions.clickAndWait(table.columnHeader.nth(ColumnNo - 1));

//     // Sorting is a major operation
//     await functions.waitForProcessing();

//     ColumnSortingType(SortType, ColumnNo);

//     const actualDesc: string[] = [];

//     await functions.dataContainsInColumn(ColumnNo, actualDesc);

//     expect(expectedDesc).toStrictEqual(actualDesc);

//     // Return to first page
//     await functions.navigateToFirstPage();
// });




// test('TC_Verify_Plan Name_Column_sorting', async ({ }) => {

//     const ColumnNo = 5;

//     // Capture initial sort state
//     let SortType: string = '';
//     ColumnSortingType(SortType, ColumnNo);

//     let defaultOrder: string[] = [];

//     // Get full dataset
//     await functions.dataContainsInColumn(ColumnNo, defaultOrder);



//     // Acsending Order verfication
//     const ExpectAcsendingOrder = defaultOrder.sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));


//     for (let i = 0; i < defaultOrder.length; i++) {
//         defaultOrder[i] = defaultOrder[i].split('\n')[0];
//     }

//     // Go Back to First Page
//     await functions.navigateToFirstPage();


//     // Apply ascending sort
//     await functions.clickAndWait(table.columnHeader.nth(ColumnNo - 1));

//     // Sorting is a major operation
//     await functions.waitForProcessing();

//     // Get the sorting order type
//     ColumnSortingType(SortType, ColumnNo);

//     // Get all data from the table
//     const ActualAcsendingOrder: string[] = [];
//     await functions.dataContainsInColumn(ColumnNo, ActualAcsendingOrder);

//     for (let i = 0; i < ActualAcsendingOrder.length; i++) {
//         ActualAcsendingOrder[i] = ActualAcsendingOrder[i].split('\n')[0];
//     }

//     // comparing both the system sorting and site are equal 
//     expect(ExpectAcsendingOrder).toStrictEqual(ActualAcsendingOrder);


//     const ExpectDescendingOrder: string[] = [];
//     for (let i = 0; i < ExpectAcsendingOrder.length; i++) {
//         ExpectDescendingOrder[i] = (ExpectAcsendingOrder[(ExpectAcsendingOrder.length - 1) - i])
//     }

//     // Go Back to First Page
//     await functions.clickAndWait(pagination.FirstPageBtn);

//     // Apply ascending sort
//     await functions.clickAndWait(table.columnHeader.nth(ColumnNo - 1));

//     // Sorting is a major operation
//     await functions.waitForProcessing();


//     // Get the sorting order type
//     ColumnSortingType(SortType, ColumnNo);

//     // Get all data from the table
//     const ActualDesendingOrder: string[] = [];
//     await functions.dataContainsInColumn(ColumnNo, ActualDesendingOrder)

//     for (let i = 0; i < ActualDesendingOrder.length; i++) {
//         ActualDesendingOrder[i] = ActualDesendingOrder[i].split('\n')[0];
//     }

//     // comparing both the system sorting and site are equal 
//     expect(ExpectDescendingOrder).toStrictEqual(ActualDesendingOrder)

//     await pagination.FirstPageBtn.nth(0).click();
//     await page.waitForTimeout(2000)
// })



// test('TC_Verify_Pricing_Column_sorting', async ({ }) => {

//     const ColumnNo = 6;

//     // Capture initial sort state
//     let SortType: string = '';
//     ColumnSortingType(SortType, ColumnNo);

//     let defaultOrder: string[] = [];

//     // Get full dataset
//     await functions.dataContainsInColumn(ColumnNo, defaultOrder);

//     // Build expected ascending (numeric sort)
//     const expectedAsc = [...defaultOrder].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

//     // Navigate to first page
//     await functions.navigateToFirstPage();


//     // Apply ascending sort
//     await functions.clickAndWait(table.columnHeader.nth(ColumnNo - 1));

//     // Sorting is a major operation
//     await functions.waitForProcessing();

//     ColumnSortingType(SortType, ColumnNo);

//     const actualAsc: string[] = [];

//     await functions.dataContainsInColumn(ColumnNo, actualAsc);

//     expect(expectedAsc).toStrictEqual(actualAsc);

//     // Build expected descending
//     const expectedDesc = [...expectedAsc].reverse();

//     // Navigate to first page
//     await functions.navigateToFirstPage();


//     // Apply ascending sort
//     await functions.clickAndWait(table.columnHeader.nth(ColumnNo - 1));

//     // Sorting is a major operation
//     await functions.waitForProcessing();

//     ColumnSortingType(SortType, ColumnNo);

//     const actualDesc: string[] = [];

//     await functions.dataContainsInColumn(ColumnNo, actualDesc);

//     expect(expectedDesc).toStrictEqual(actualDesc);

//     // Return to first page
//     await functions.navigateToFirstPage();

// });


// test('TC_Verify_CreatedOn_Column_sorting', async ({ }) => {

//     const ColumnNo = 7;

//     // Capture initial sort state
//     let SortType: string = '';
//     ColumnSortingType(SortType, ColumnNo);

//     let defaultOrder: string[] = [];

//     // Get full dataset
//     await functions.dataContainsInColumn(ColumnNo, defaultOrder);

//     // Build expected ascending (date comparison)
//     const expectedAsc = [...defaultOrder].sort((a, b) => new Date(a).getTime() - new Date(b).getTime());

//     // Navigate to first page
//     await functions.navigateToFirstPage();

//     // Apply ascending sort
//     await functions.clickAndWait(table.columnHeader.nth(ColumnNo - 1));

//     await functions.waitForProcessing();


//     ColumnSortingType(SortType, ColumnNo);

//     const actualAsc: string[] = [];

//     await functions.dataContainsInColumn(ColumnNo, actualAsc);

//     expect(expectedAsc).toStrictEqual(actualAsc);

//     // Build expected descending
//     const expectedDesc = [...expectedAsc].reverse();

//     // Navigate to first page
//     await functions.navigateToFirstPage();

//     // Apply descending sort
//     await functions.clickAndWait(table.columnHeader.nth(ColumnNo - 1));

//     await functions.waitForProcessing();


//     ColumnSortingType(SortType, ColumnNo);

//     const actualDesc: string[] = [];

//     await functions.dataContainsInColumn(ColumnNo, actualDesc);

//     expect(expectedDesc).toStrictEqual(actualDesc);

//     // Return to first page
//     await functions.navigateToFirstPage();

// });



// test('TC_Verify_ProductType_Column_sorting', async ({ }) => {

//     const ColumnNo = 8;

//     // Capture initial sort state
//     let SortType: string = '';
//     ColumnSortingType(SortType, ColumnNo);

//     let defaultOrder: string[] = [];

//     // Get full dataset
//     await functions.dataContainsInColumn(ColumnNo, defaultOrder);

//     // Build expected ascending (case-insensitive string)
//     const expectedAsc = [...defaultOrder].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));

//     // Navigate to first page
//     await functions.navigateToFirstPage();

//     // Apply ascending sort
//     await functions.clickAndWait(table.columnHeader.nth(ColumnNo - 1));

//     await functions.waitForProcessing();

//     ColumnSortingType(SortType, ColumnNo);

//     const actualAsc: string[] = [];

//     await functions.dataContainsInColumn(ColumnNo, actualAsc);

//     expect(expectedAsc).toStrictEqual(actualAsc);

//     // Build expected descending
//     const expectedDesc = [...expectedAsc].reverse();

//     // Navigate to first page
//     await functions.navigateToFirstPage();

//     // Apply descending sort
//     await functions.clickAndWait(table.columnHeader.nth(ColumnNo - 1));

//     await functions.waitForProcessing();


//     ColumnSortingType(SortType, ColumnNo);

//     const actualDesc: string[] = [];

//     await functions.dataContainsInColumn(ColumnNo, actualDesc);

//     expect(expectedDesc).toStrictEqual(actualDesc);

//     // Return to first page
//     await functions.navigateToFirstPage();

// });



// test('TC_Verify_Created_By_Column_sorting', async ({ }) => {

//     const ColumnNo = 9;

//     // Capture initial sort state
//     let SortType: string = '';
//     ColumnSortingType(SortType, ColumnNo);

//     let defaultOrder: string[] = [];

//     // Get full dataset
//     await functions.dataContainsInColumn(ColumnNo, defaultOrder);

//     // Build expected ascending order
//     const expectedAsc = [...defaultOrder].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));

//     // Navigate to first page
//     await functions.navigateToFirstPage();

//     // Apply ascending sort
//     await functions.clickAndWait(table.columnHeader.nth(ColumnNo - 1));


//     // Sorting is a major operation
//     await functions.waitForProcessing();

//     const actualAsc: string[] = [];

//     await functions.dataContainsInColumn(ColumnNo, actualAsc);

//     expect(expectedAsc).toStrictEqual(actualAsc);

//     // Build expected descending order
//     const expectedDesc = [...expectedAsc].reverse();

//     // Navigate to first page
//     await functions.navigateToFirstPage();

//     // Apply descending sort
//     await functions.clickAndWait(table.columnHeader.nth(ColumnNo - 1));

//     // Sorting is a major operation
//     await functions.waitForProcessing();

//     ColumnSortingType(SortType, ColumnNo);

//     const actualDesc: string[] = [];

//     await functions.dataContainsInColumn(ColumnNo, actualDesc);

//     expect(expectedDesc).toStrictEqual(actualDesc);

//     // Return to first page
//     await functions.navigateToFirstPage();

// });



// test('TC_Verify_Tenant_ID_Column_sorting', async ({ }) => {

//     const ColumnNo = 10;

//     // Capture initial sort state
//     let SortType: string = '';
//     ColumnSortingType(SortType, ColumnNo);

//     let defaultOrder: string[] = [];

//     // Initial page stabilization
//     await page.waitForTimeout(2000);

//     // Get full dataset
//     await functions.dataContainsInColumn(ColumnNo, defaultOrder);

//     // Build expected ascending order
//     const expectedAsc = [...defaultOrder].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));

//     // Navigate to first page
//     await functions.navigateToFirstPage();

//     // Apply ascending sort
//     await functions.clickAndWait(table.columnHeader.nth(ColumnNo - 1));

//     // Sorting is a major operation
//     await functions.waitForProcessing();

//     ColumnSortingType(SortType, ColumnNo);


//     const actualAsc: string[] = [];

//     await functions.dataContainsInColumn(ColumnNo, actualAsc);

//     expect(expectedAsc).toStrictEqual(actualAsc);

//     // Build expected descending order
//     const expectedDesc = [...expectedAsc].reverse();

//     // Navigate to first page
//     await functions.navigateToFirstPage();

//     // Apply descending sort
//     await functions.clickAndWait(table.columnHeader.nth(ColumnNo - 1));

//     // Sorting is a major operation
//     await functions.waitForProcessing();

//     ColumnSortingType(SortType, ColumnNo);

//     const actualDesc: string[] = [];

//     await functions.dataContainsInColumn(ColumnNo, actualDesc);

//     expect(expectedDesc).toStrictEqual(actualDesc);

//     // Return to first page
//     await functions.navigateToFirstPage();


// });




