import { test, expect, BrowserContext, Page } from '@playwright/test';
import { siteDateFormat, defaultBrowser } from '../helpers/GlobalSetup'
import { GridLocators } from '../../../../../../Common/CommonLocators/gridLocators';
import { CommonFunctions } from '../../../../../../Common/CommonFunctions/commonFunctions';
import { CommonPaginationFunctions } from '../../../../../../Common/CommonFunctions/paginationFunctions';
import { ThisPageFilter } from '../helpers/Filter';
import { Tab } from '../helpers/Tab';
import { Functions } from '../Utils/functions';
import { site} from '../Utils/weblink'

let browser: BrowserContext;
let page: Page;
let table: GridLocators;
let thisPageFilter: ThisPageFilter;
let tab: Tab;
let moreLocators: CommonFunctions;
let functions: Functions;
let commonPaginationFunctions: CommonPaginationFunctions;

test.beforeAll(async () => {

    ({ browser,page,table,thisPageFilter,tab ,moreLocators,functions,commonPaginationFunctions} = await defaultBrowser());
    await page.goto(site.Dev_CustomerList_TenantList);
    await page.locator('.body-section').first().waitFor({ state: 'visible' });
    await page.waitForLoadState('networkidle').catch(() => { });
    await page.waitForTimeout(5000);
});



test.afterEach(async () => {


    const isAllTab = await page.locator('.e-active').getByText('All').isVisible();

        if (!isAllTab) {
            await functions.clickAndWait(tab.AllTab);
            await functions.waitForProcessing();
        }

    const isFirstPage = await page.locator('.e-currentitem').first().getByText('1').isVisible();

        if (!isFirstPage) {
            await functions.navigateToFirstPage();
        }

});


test.afterAll(async () => {
    await page.close();
    await browser.close();
});






async function ColumnSortingType(SortType: string, ColumnNo: number) {

     let getsortType = await table.columnHeader.nth(ColumnNo - 1).getAttribute('aria-sort');
     if(getsortType != null)
     {
        SortType = getsortType
     }
    console.log(`Sort Type: ${SortType}`);
}






test('TC_Verify_Customer_Id_Column_sorting', async ({ }) => {
const ColumnNo = 6;

    // Capture initial sort state
    let SortType: string = '';
    ColumnSortingType(SortType, ColumnNo);

    let defaultOrder: string[] = [];

    // Get full dataset
    await functions.dataContainsInColumn(ColumnNo, defaultOrder);

    // Build expected ascending (numeric sort)
    const expectedAsc = [...defaultOrder].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))


    // Apply ascending sort
    await functions.clickAndWait(table.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);

    const actualAsc: string[] = [];

    await functions.dataContainsInColumn(ColumnNo, actualAsc);

    expect(expectedAsc).toStrictEqual(actualAsc);

    // Build expected descending
    const expectedDesc = [...expectedAsc].reverse()


    // Apply ascending sort
    await functions.clickAndWait(table.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);

    const actualDesc: string[] = [];

    await functions.dataContainsInColumn(ColumnNo, actualDesc);

    expect(expectedDesc).toStrictEqual(actualDesc);

    
})


test('TC_Verify_CustomerName_Column_sorting', async ({ }) => {
 const ColumnNo = 1;

    // Capture initial sort state
    let SortType: string = '';
    ColumnSortingType(SortType, ColumnNo);

    let defaultOrder: string[] = [];

    // Get full dataset
    await functions.dataContainsInColumn(ColumnNo, defaultOrder);


    // Clean values & build expected ascending order
    const ExpectAcsendingOrder = [...defaultOrder].map(x => x.split('\n')[0]).sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }))

    // Apply ascending sort
    await functions.clickAndWait(table.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);


    const ActualAcsendingOrder: string[] = [];

    await functions.dataContainsInColumn(ColumnNo, ActualAcsendingOrder);

    // Clean UI data
    const CleanAscendingOrder = ActualAcsendingOrder.map(x => x.split('\n')[0]);

    expect(ExpectAcsendingOrder).toStrictEqual(CleanAscendingOrder);

    // Build expected descending order
    const ExpectDescendingOrder = [...ExpectAcsendingOrder].reverse()

    // Apply descending sort
    await functions.clickAndWait(table.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);

    const ActualDesendingOrder: string[] = [];

    await functions.dataContainsInColumn(ColumnNo, ActualDesendingOrder);

    // Clean UI data
    const CleanDescendingOrder = ActualDesendingOrder.map(x => x.split('\n')[0]);

    expect(ExpectDescendingOrder).toStrictEqual(CleanDescendingOrder)
})


test('TC_Verify_Company_Column_sorting', async ({ }) => {
 const ColumnNo = 8;

    // Capture initial sort state
    let SortType: string = '';
    ColumnSortingType(SortType, ColumnNo);

    let defaultOrder: string[] = [];

    // Get full dataset
    await functions.dataContainsInColumn(ColumnNo, defaultOrder);

    // Build expected ascending (case-insensitive string)
    const expectedAsc = [...defaultOrder].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()))

    // Apply ascending sort
    await functions.clickAndWait(table.columnHeader.nth(ColumnNo - 1));

    await functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);

    const actualAsc: string[] = [];

    await functions.dataContainsInColumn(ColumnNo, actualAsc);

    expect(expectedAsc).toStrictEqual(actualAsc);

    // Build expected descending
    const expectedDesc = [...expectedAsc].reverse()

    // Apply descending sort
    await functions.clickAndWait(table.columnHeader.nth(ColumnNo - 1));

    await functions.waitForProcessing();


    ColumnSortingType(SortType, ColumnNo);

    const actualDesc: string[] = [];

    await functions.dataContainsInColumn(ColumnNo, actualDesc);

    expect(expectedDesc).toStrictEqual(actualDesc);
})


test('TC_Verify_Known_Company_Column_sorting', async ({ }) => {
 const ColumnNo = 8;

    // Capture initial sort state
    let SortType: string = '';
    ColumnSortingType(SortType, ColumnNo);

    let defaultOrder: string[] = [];

    // Get full dataset
    await functions.dataContainsInColumn(ColumnNo, defaultOrder);

    // Build expected ascending (case-insensitive string)
    const expectedAsc = [...defaultOrder].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()))

    // Apply ascending sort
    await functions.clickAndWait(table.columnHeader.nth(ColumnNo - 1));

    await functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);

    const actualAsc: string[] = [];

    await functions.dataContainsInColumn(ColumnNo, actualAsc);

    expect(expectedAsc).toStrictEqual(actualAsc);

    // Build expected descending
    const expectedDesc = [...expectedAsc].reverse()

    // Apply descending sort
    await functions.clickAndWait(table.columnHeader.nth(ColumnNo - 1));

    await functions.waitForProcessing();


    ColumnSortingType(SortType, ColumnNo);

    const actualDesc: string[] = [];

    await functions.dataContainsInColumn(ColumnNo, actualDesc);

    expect(expectedDesc).toStrictEqual(actualDesc);
})


test('TC_Verify_KC_Assigned_By_Column_sorting', async ({ }) => {
 const ColumnNo = 8;

    // Capture initial sort state
    let SortType: string = '';
    ColumnSortingType(SortType, ColumnNo);

    let defaultOrder: string[] = [];

    // Get full dataset
    await functions.dataContainsInColumn(ColumnNo, defaultOrder);

    // Build expected ascending (case-insensitive string)
    const expectedAsc = [...defaultOrder].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()))

    // Apply ascending sort
    await functions.clickAndWait(table.columnHeader.nth(ColumnNo - 1));

    await functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);

    const actualAsc: string[] = [];

    await functions.dataContainsInColumn(ColumnNo, actualAsc);

    expect(expectedAsc).toStrictEqual(actualAsc);

    // Build expected descending
    const expectedDesc = [...expectedAsc].reverse()

    // Apply descending sort
    await functions.clickAndWait(table.columnHeader.nth(ColumnNo - 1));

    await functions.waitForProcessing();


    ColumnSortingType(SortType, ColumnNo);

    const actualDesc: string[] = [];

    await functions.dataContainsInColumn(ColumnNo, actualDesc);

    expect(expectedDesc).toStrictEqual(actualDesc);
})


test('TC_Verify_City/State_Column_sorting', async ({ }) => {
 const ColumnNo = 8;

    // Capture initial sort state
    let SortType: string = '';
    ColumnSortingType(SortType, ColumnNo);

    let defaultOrder: string[] = [];

    // Get full dataset
    await functions.dataContainsInColumn(ColumnNo, defaultOrder);

    // Build expected ascending (case-insensitive string)
    const expectedAsc = [...defaultOrder].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()))

    // Apply ascending sort
    await functions.clickAndWait(table.columnHeader.nth(ColumnNo - 1));

    await functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);

    const actualAsc: string[] = [];

    await functions.dataContainsInColumn(ColumnNo, actualAsc);

    expect(expectedAsc).toStrictEqual(actualAsc);

    // Build expected descending
    const expectedDesc = [...expectedAsc].reverse()

    // Apply descending sort
    await functions.clickAndWait(table.columnHeader.nth(ColumnNo - 1));

    await functions.waitForProcessing();


    ColumnSortingType(SortType, ColumnNo);

    const actualDesc: string[] = [];

    await functions.dataContainsInColumn(ColumnNo, actualDesc);

    expect(expectedDesc).toStrictEqual(actualDesc);
})


test('TC_Verify_Country_Column_sorting', async ({ }) => {
 const ColumnNo = 8;

    // Capture initial sort state
    let SortType: string = '';
    ColumnSortingType(SortType, ColumnNo);

    let defaultOrder: string[] = [];

    // Get full dataset
    await functions.dataContainsInColumn(ColumnNo, defaultOrder);

    // Build expected ascending (case-insensitive string)
    const expectedAsc = [...defaultOrder].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()))

    // Apply ascending sort
    await functions.clickAndWait(table.columnHeader.nth(ColumnNo - 1));

    await functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);

    const actualAsc: string[] = [];

    await functions.dataContainsInColumn(ColumnNo, actualAsc);

    expect(expectedAsc).toStrictEqual(actualAsc);

    // Build expected descending
    const expectedDesc = [...expectedAsc].reverse()

    // Apply descending sort
    await functions.clickAndWait(table.columnHeader.nth(ColumnNo - 1));

    await functions.waitForProcessing();


    ColumnSortingType(SortType, ColumnNo);

    const actualDesc: string[] = [];

    await functions.dataContainsInColumn(ColumnNo, actualDesc);

    expect(expectedDesc).toStrictEqual(actualDesc);
})


test('TC_Verify_Created_On_(EST)_Column_sorting', async ({ }) => {
 const ColumnNo = 7;

    // Capture initial sort state
    let SortType: string = '';
    ColumnSortingType(SortType, ColumnNo);

    let defaultOrder: string[] = [];

    // Get full dataset
    await functions.dataContainsInColumn(ColumnNo, defaultOrder);

    // Build expected ascending (date comparison)
    const expectedAsc = [...defaultOrder].sort((a, b) => new Date(a).getTime() - new Date(b).getTime())

    // Apply ascending sort
    await functions.clickAndWait(table.columnHeader.nth(ColumnNo - 1));

    await functions.waitForProcessing();


    ColumnSortingType(SortType, ColumnNo);

    const actualAsc: string[] = [];

    await functions.dataContainsInColumn(ColumnNo, actualAsc);

    expect(expectedAsc).toStrictEqual(actualAsc);

    // Build expected descending
    const expectedDesc = [...expectedAsc].reverse()

    // Apply descending sort
    await functions.clickAndWait(table.columnHeader.nth(ColumnNo - 1));

    await functions.waitForProcessing();


    ColumnSortingType(SortType, ColumnNo);

    const actualDesc: string[] = [];

    await functions.dataContainsInColumn(ColumnNo, actualDesc);

    expect(expectedDesc).toStrictEqual(actualDesc);

})


test('TC_Verify_Login_Type_Column_sorting', async ({ }) => {
 const ColumnNo = 8;

    // Capture initial sort state
    let SortType: string = '';
    ColumnSortingType(SortType, ColumnNo);

    let defaultOrder: string[] = [];

    // Get full dataset
    await functions.dataContainsInColumn(ColumnNo, defaultOrder);

    // Build expected ascending (case-insensitive string)
    const expectedAsc = [...defaultOrder].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()))

    // Apply ascending sort
    await functions.clickAndWait(table.columnHeader.nth(ColumnNo - 1));

    await functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);

    const actualAsc: string[] = [];

    await functions.dataContainsInColumn(ColumnNo, actualAsc);

    expect(expectedAsc).toStrictEqual(actualAsc);

    // Build expected descending
    const expectedDesc = [...expectedAsc].reverse()

    // Apply descending sort
    await functions.clickAndWait(table.columnHeader.nth(ColumnNo - 1));

    await functions.waitForProcessing();


    ColumnSortingType(SortType, ColumnNo);

    const actualDesc: string[] = [];

    await functions.dataContainsInColumn(ColumnNo, actualDesc);

    expect(expectedDesc).toStrictEqual(actualDesc);
})


test('TC_Verify_Account_Origin_Column_sorting', async ({ }) => {
 const ColumnNo = 8;

    // Capture initial sort state
    let SortType: string = '';
    ColumnSortingType(SortType, ColumnNo);

    let defaultOrder: string[] = [];

    // Get full dataset
    await functions.dataContainsInColumn(ColumnNo, defaultOrder);

    // Build expected ascending (case-insensitive string)
    const expectedAsc = [...defaultOrder].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()))

    // Apply ascending sort
    await functions.clickAndWait(table.columnHeader.nth(ColumnNo - 1));

    await functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);

    const actualAsc: string[] = [];

    await functions.dataContainsInColumn(ColumnNo, actualAsc);

    expect(expectedAsc).toStrictEqual(actualAsc);

    // Build expected descending
    const expectedDesc = [...expectedAsc].reverse()

    // Apply descending sort
    await functions.clickAndWait(table.columnHeader.nth(ColumnNo - 1));

    await functions.waitForProcessing();


    ColumnSortingType(SortType, ColumnNo);

    const actualDesc: string[] = [];

    await functions.dataContainsInColumn(ColumnNo, actualDesc);

    expect(expectedDesc).toStrictEqual(actualDesc);
})


test('TC_Verify_Account_Activated_Column_sorting', async ({ }) => {
 const ColumnNo = 8;

    // Capture initial sort state
    let SortType: string = '';
    ColumnSortingType(SortType, ColumnNo);

    let defaultOrder: string[] = [];

    // Get full dataset
    await functions.dataContainsInColumn(ColumnNo, defaultOrder);

    // Build expected ascending (case-insensitive string)
    const expectedAsc = [...defaultOrder].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()))

    // Apply ascending sort
    await functions.clickAndWait(table.columnHeader.nth(ColumnNo - 1));

    await functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);

    const actualAsc: string[] = [];

    await functions.dataContainsInColumn(ColumnNo, actualAsc);

    expect(expectedAsc).toStrictEqual(actualAsc);

    // Build expected descending
    const expectedDesc = [...expectedAsc].reverse()

    // Apply descending sort
    await functions.clickAndWait(table.columnHeader.nth(ColumnNo - 1));

    await functions.waitForProcessing();


    ColumnSortingType(SortType, ColumnNo);

    const actualDesc: string[] = [];

    await functions.dataContainsInColumn(ColumnNo, actualDesc);

    expect(expectedDesc).toStrictEqual(actualDesc);
})


test('TC_Verify_Product_Type_Column_sorting', async ({ }) => {
 const ColumnNo = 8;

    // Capture initial sort state
    let SortType: string = '';
    ColumnSortingType(SortType, ColumnNo);

    let defaultOrder: string[] = [];

    // Get full dataset
    await functions.dataContainsInColumn(ColumnNo, defaultOrder);

    // Build expected ascending (case-insensitive string)
    const expectedAsc = [...defaultOrder].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()))

    // Apply ascending sort
    await functions.clickAndWait(table.columnHeader.nth(ColumnNo - 1));

    await functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);

    const actualAsc: string[] = [];

    await functions.dataContainsInColumn(ColumnNo, actualAsc);

    expect(expectedAsc).toStrictEqual(actualAsc);

    // Build expected descending
    const expectedDesc = [...expectedAsc].reverse()

    // Apply descending sort
    await functions.clickAndWait(table.columnHeader.nth(ColumnNo - 1));

    await functions.waitForProcessing();


    ColumnSortingType(SortType, ColumnNo);

    const actualDesc: string[] = [];

    await functions.dataContainsInColumn(ColumnNo, actualDesc);

    expect(expectedDesc).toStrictEqual(actualDesc);
})

