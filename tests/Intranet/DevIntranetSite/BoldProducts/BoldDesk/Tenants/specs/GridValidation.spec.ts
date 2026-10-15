import { test, expect } from '@playwright/test';
import { defaultBrowser } from '../helpers/GlobalSetup';
import { site } from '../Utils/weblink';


let setup: Awaited<ReturnType<typeof defaultBrowser>>;

test.beforeAll(async () => {

    setup = await defaultBrowser();
    await setup.page.goto(site.Dev_BoldSign_TenantList);
    await setup.page.locator('.body-section').first().waitFor({ state: 'visible' });
    await setup.page.waitForLoadState('networkidle').catch(() => { });
    await setup.page.waitForTimeout(5000);

});



test.afterEach(async () => {


    const isAllTab = await setup.page.locator('.e-active').getByText('All').isVisible();

    if (!isAllTab) {
        await setup.functions.clickAndWait(setup.thisPageTab.AllTab);
        await setup.functions.waitForProcessing();
    }

    const isFirstPage = await setup.page.locator('.e-currentitem').first().getByText('1').isVisible();

    if (!isFirstPage) {
        await setup.functions.navigateToFirstPage();
    }

});


test.afterAll(async () => {
    await setup.page.close();
    await setup.browser.close();
});


async function ColumnSortingType(SortType: string, ColumnNo: number) {
    let ST = await setup.gridLocators.columnHeader.nth(ColumnNo - 1).getAttribute('aria-sort');

    if (ST != null) {
        SortType = ST;
    }
    console.log(`Sort Type: ${SortType}`);
}



test('TC_Verify_Customer_Name_Column_sorting', async ({ }) => {



    const ColumnNo = 1;

    // Capture initial sort state
    let SortType: string = '';
    ColumnSortingType(SortType, ColumnNo);

    let defaultOrder: string[] = [];

    // Get full dataset
    await setup.functions.dataContainsInColumn(ColumnNo, defaultOrder);


    // Clean values & build expected ascending order
    const ExpectAcsendingOrder = [...defaultOrder].map(x => x.split('\n')[0]).sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }));

    // Navigate to first page
    await setup.functions.navigateToFirstPage();

    // Apply ascending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await setup.functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);


    const ActualAcsendingOrder: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, ActualAcsendingOrder);

    // Clean UI data
    const CleanAscendingOrder = ActualAcsendingOrder.map(x => x.split('\n')[0]);

    expect(ExpectAcsendingOrder).toStrictEqual(CleanAscendingOrder);

    // Build expected descending order
    const ExpectDescendingOrder = [...ExpectAcsendingOrder].reverse();

    // Navigate to first page
    await setup.functions.navigateToFirstPage();

    // Apply descending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await setup.functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);

    const ActualDesendingOrder: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, ActualDesendingOrder);

    // Clean UI data
    const CleanDescendingOrder = ActualDesendingOrder.map(x => x.split('\n')[0]);

    expect(ExpectDescendingOrder).toStrictEqual(CleanDescendingOrder);

    // Navigate back to first page
    await setup.functions.navigateToFirstPage();
})



test('TC_Verify_Domain_Name_Column_sorting', async ({ }) => {



    const ColumnNo = 2;

    // Capture initial sort state
    let SortType: string = '';
    ColumnSortingType(SortType, ColumnNo);

    let defaultOrder: string[] = [];

    // Initial page stabilization
    await setup.page.waitForTimeout(2000);

    // Get full dataset
    await setup.functions.dataContainsInColumn(ColumnNo, defaultOrder);

    // Build expected ascending order
    const expectedAsc = [...defaultOrder].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));

    // Navigate to first page
    await setup.functions.navigateToFirstPage();

    // Apply ascending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await setup.functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);


    const actualAsc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualAsc);

    expect(expectedAsc).toStrictEqual(actualAsc);

    // Build expected descending order
    const expectedDesc = [...expectedAsc].reverse();

    // Navigate to first page
    await setup.functions.navigateToFirstPage();

    // Apply descending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await setup.functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);

    const actualDesc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualDesc);

    expect(expectedDesc).toStrictEqual(actualDesc);

    // Return to first page
    await setup.functions.navigateToFirstPage();


})



test('TC_Verify_CreatedOn_Column_sorting', async ({ }) => {

    const ColumnNo = 3;

    // Capture initial sort state
    let SortType: string = '';
    ColumnSortingType(SortType, ColumnNo);

    let defaultOrder: string[] = [];

    // Get full dataset
    await setup.functions.dataContainsInColumn(ColumnNo, defaultOrder);

    // Build expected ascending (date comparison)
    const expectedAsc = [...defaultOrder].sort((a, b) => new Date(a).getTime() - new Date(b).getTime());

    // Navigate to first page
    await setup.functions.navigateToFirstPage();

    // Apply ascending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    await setup.functions.waitForProcessing();


    ColumnSortingType(SortType, ColumnNo);

    const actualAsc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualAsc);

    expect(expectedAsc).toStrictEqual(actualAsc);

    // Build expected descending
    const expectedDesc = [...expectedAsc].reverse();

    // Navigate to first page
    await setup.functions.navigateToFirstPage();

    // Apply descending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    await setup.functions.waitForProcessing();


    ColumnSortingType(SortType, ColumnNo);

    const actualDesc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualDesc);

    expect(expectedDesc).toStrictEqual(actualDesc);

    // Return to first page
    await setup.functions.navigateToFirstPage();


})



test('TC_Verify_First_Payment_On_Column_sorting', async ({ }) => {

    const ColumnNo = 4;

    // Capture initial sort state
    let SortType: string = '';
    ColumnSortingType(SortType, ColumnNo);

    let defaultOrder: string[] = [];

    // Get full dataset
    await setup.functions.dataContainsInColumn(ColumnNo, defaultOrder);

    // Build expected ascending (date comparison)
    const expectedAsc = [...defaultOrder].sort((a, b) => new Date(a).getTime() - new Date(b).getTime());

    // Navigate to first page
    await setup.functions.navigateToFirstPage();

    // Apply ascending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    await setup.functions.waitForProcessing();


    ColumnSortingType(SortType, ColumnNo);

    const actualAsc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualAsc);

    expect(expectedAsc).toStrictEqual(actualAsc);

    // Build expected descending
    const expectedDesc = [...expectedAsc].reverse();

    // Navigate to first page
    await setup.functions.navigateToFirstPage();

    // Apply descending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    await setup.functions.waitForProcessing();


    ColumnSortingType(SortType, ColumnNo);

    const actualDesc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualDesc);

    expect(expectedDesc).toStrictEqual(actualDesc);

    // Return to first page
    await setup.functions.navigateToFirstPage();


})



test('TC_Verify_Known_Company_Column_sorting', async ({ }) => {



    const ColumnNo = 5;

    // Capture initial sort state
    let SortType: string = '';
    ColumnSortingType(SortType, ColumnNo);

    let defaultOrder: string[] = [];

    // Initial page stabilization
    await setup.page.waitForTimeout(2000);

    // Get full dataset
    await setup.functions.dataContainsInColumn(ColumnNo, defaultOrder);

    // Build expected ascending order
    const expectedAsc = [...defaultOrder].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));

    // Navigate to first page
    await setup.functions.navigateToFirstPage();

    // Apply ascending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await setup.functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);


    const actualAsc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualAsc);

    expect(expectedAsc).toStrictEqual(actualAsc);

    // Build expected descending order
    const expectedDesc = [...expectedAsc].reverse();

    // Navigate to first page
    await setup.functions.navigateToFirstPage();

    // Apply descending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await setup.functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);

    const actualDesc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualDesc);

    expect(expectedDesc).toStrictEqual(actualDesc);

    // Return to first page
    await setup.functions.navigateToFirstPage();


})



test('TC_Verify_Country_Column_sorting', async ({ }) => {



    const ColumnNo = 6;

    // Capture initial sort state
    let SortType: string = '';
    ColumnSortingType(SortType, ColumnNo);

    let defaultOrder: string[] = [];

    // Initial page stabilization
    await setup.page.waitForTimeout(2000);

    // Get full dataset
    await setup.functions.dataContainsInColumn(ColumnNo, defaultOrder);

    // Build expected ascending order
    const expectedAsc = [...defaultOrder].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));

    // Navigate to first page
    await setup.functions.navigateToFirstPage();

    // Apply ascending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await setup.functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);


    const actualAsc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualAsc);

    expect(expectedAsc).toStrictEqual(actualAsc);

    // Build expected descending order
    const expectedDesc = [...expectedAsc].reverse();

    // Navigate to first page
    await setup.functions.navigateToFirstPage();

    // Apply descending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await setup.functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);

    const actualDesc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualDesc);

    expect(expectedDesc).toStrictEqual(actualDesc);

    // Return to first page
    await setup.functions.navigateToFirstPage();


})



test('TC_Verify_Company_Sales_Column_sorting', async ({ }) => {



    const ColumnNo = 7;

    // Capture initial sort state
    let SortType: string = '';
    ColumnSortingType(SortType, ColumnNo);

    let defaultOrder: string[] = [];

    // Initial page stabilization
    await setup.page.waitForTimeout(2000);

    // Get full dataset
    await setup.functions.dataContainsInColumn(ColumnNo, defaultOrder);

    // Build expected ascending order
    const expectedAsc = [...defaultOrder].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));

    // Navigate to first page
    await setup.functions.navigateToFirstPage();

    // Apply ascending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await setup.functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);


    const actualAsc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualAsc);

    expect(expectedAsc).toStrictEqual(actualAsc);

    // Build expected descending order
    const expectedDesc = [...expectedAsc].reverse();

    // Navigate to first page
    await setup.functions.navigateToFirstPage();

    // Apply descending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await setup.functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);

    const actualDesc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualDesc);

    expect(expectedDesc).toStrictEqual(actualDesc);

    // Return to first page
    await setup.functions.navigateToFirstPage();


})



test('TC_Verify_Is_Trial_Tenant_Column_sorting', async ({ }) => {



    const ColumnNo = 8;

    // Capture initial sort state
    let SortType: string = '';
    ColumnSortingType(SortType, ColumnNo);

    let defaultOrder: string[] = [];

    // Initial page stabilization
    await setup.page.waitForTimeout(2000);

    // Get full dataset
    await setup.functions.dataContainsInColumn(ColumnNo, defaultOrder);

    // Build expected ascending order
    const expectedAsc = [...defaultOrder].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));

    // Navigate to first page
    await setup.functions.navigateToFirstPage();

    // Apply ascending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await setup.functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);


    const actualAsc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualAsc);

    expect(expectedAsc).toStrictEqual(actualAsc);

    // Build expected descending order
    const expectedDesc = [...expectedAsc].reverse();

    // Navigate to first page
    await setup.functions.navigateToFirstPage();

    // Apply descending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await setup.functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);

    const actualDesc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualDesc);

    expect(expectedDesc).toStrictEqual(actualDesc);

    // Return to first page
    await setup.functions.navigateToFirstPage();


})



test('TC_Verify_Status_Column_sorting', async ({ }) => {



    const ColumnNo = 9;

    // Capture initial sort state
    let SortType: string = '';
    ColumnSortingType(SortType, ColumnNo);

    let defaultOrder: string[] = [];

    // Initial page stabilization
    await setup.page.waitForTimeout(2000);

    // Get full dataset
    await setup.functions.dataContainsInColumn(ColumnNo, defaultOrder);

    // Build expected ascending order
    const expectedAsc = [...defaultOrder].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));

    // Navigate to first page
    await setup.functions.navigateToFirstPage();

    // Apply ascending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await setup.functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);


    const actualAsc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualAsc);

    expect(expectedAsc).toStrictEqual(actualAsc);

    // Build expected descending order
    const expectedDesc = [...expectedAsc].reverse();

    // Navigate to first page
    await setup.functions.navigateToFirstPage();

    // Apply descending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await setup.functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);

    const actualDesc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualDesc);

    expect(expectedDesc).toStrictEqual(actualDesc);

    // Return to first page
    await setup.functions.navigateToFirstPage();


})



test('TC_Verify_Plan_Name_Column_sorting', async ({ }) => {



    const ColumnNo = 10;

    // Capture initial sort state
    let SortType: string = '';
    ColumnSortingType(SortType, ColumnNo);

    let defaultOrder: string[] = [];

    // Initial page stabilization
    await setup.page.waitForTimeout(2000);

    // Get full dataset
    await setup.functions.dataContainsInColumn(ColumnNo, defaultOrder);

    // Build expected ascending order
    const expectedAsc = [...defaultOrder].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));

    // Navigate to first page
    await setup.functions.navigateToFirstPage();

    // Apply ascending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await setup.functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);


    const actualAsc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualAsc);

    expect(expectedAsc).toStrictEqual(actualAsc);

    // Build expected descending order
    const expectedDesc = [...expectedAsc].reverse();

    // Navigate to first page
    await setup.functions.navigateToFirstPage();

    // Apply descending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await setup.functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);

    const actualDesc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualDesc);

    expect(expectedDesc).toStrictEqual(actualDesc);

    // Return to first page
    await setup.functions.navigateToFirstPage();


})



test('TC_Verify_Plan_Type_Column_sorting', async ({ }) => {

    const ColumnNo = 11;

    // Capture initial sort state
    let SortType: string = '';
    ColumnSortingType(SortType, ColumnNo);

    let defaultOrder: string[] = [];

    // Get full dataset
    await setup.functions.dataContainsInColumn(ColumnNo, defaultOrder);

    // Build expected ascending (numeric sort)
    const expectedAsc = [...defaultOrder].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

    // Navigate to first page
    await setup.functions.navigateToFirstPage();


    // Apply ascending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await setup.functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);

    const actualAsc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualAsc);

    expect(expectedAsc).toStrictEqual(actualAsc);

    // Build expected descending
    const expectedDesc = [...expectedAsc].reverse();

    // Navigate to first page
    await setup.functions.navigateToFirstPage();


    // Apply ascending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await setup.functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);

    const actualDesc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualDesc);

    expect(expectedDesc).toStrictEqual(actualDesc);

    // Return to first page
    await setup.functions.navigateToFirstPage();


})



test('TC_Verify_Pricing_Column_sorting', async ({ }) => {

    const ColumnNo = 12;

    // Capture initial sort state
    let SortType: string = '';
    ColumnSortingType(SortType, ColumnNo);

    let defaultOrder: string[] = [];

    // Get full dataset
    await setup.functions.dataContainsInColumn(ColumnNo, defaultOrder);

    // Build expected ascending (numeric sort)
    const expectedAsc = [...defaultOrder].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

    // Navigate to first page
    await setup.functions.navigateToFirstPage();


    // Apply ascending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await setup.functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);

    const actualAsc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualAsc);

    expect(expectedAsc).toStrictEqual(actualAsc);

    // Build expected descending
    const expectedDesc = [...expectedAsc].reverse();

    // Navigate to first page
    await setup.functions.navigateToFirstPage();


    // Apply ascending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await setup.functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);

    const actualDesc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualDesc);

    expect(expectedDesc).toStrictEqual(actualDesc);

    // Return to first page
    await setup.functions.navigateToFirstPage();


})



test('TC_Verify_Agents_Column_sorting', async ({ }) => {



    const ColumnNo = 13;

    // Capture initial sort state
    let SortType: string = '';
    ColumnSortingType(SortType, ColumnNo);

    let defaultOrder: string[] = [];

    // Initial page stabilization
    await setup.page.waitForTimeout(2000);

    // Get full dataset
    await setup.functions.dataContainsInColumn(ColumnNo, defaultOrder);

    // Build expected ascending order
    const expectedAsc = [...defaultOrder].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));

    // Navigate to first page
    await setup.functions.navigateToFirstPage();

    // Apply ascending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await setup.functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);


    const actualAsc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualAsc);

    expect(expectedAsc).toStrictEqual(actualAsc);

    // Build expected descending order
    const expectedDesc = [...expectedAsc].reverse();

    // Navigate to first page
    await setup.functions.navigateToFirstPage();

    // Apply descending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await setup.functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);

    const actualDesc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualDesc);

    expect(expectedDesc).toStrictEqual(actualDesc);

    // Return to first page
    await setup.functions.navigateToFirstPage();


})



test('TC_Verify_IsActiveDT_Payment_Column_sorting', async ({ }) => {



    const ColumnNo = 14;

    // Capture initial sort state
    let SortType: string = '';
    ColumnSortingType(SortType, ColumnNo);

    let defaultOrder: string[] = [];

    // Initial page stabilization
    await setup.page.waitForTimeout(2000);

    // Get full dataset
    await setup.functions.dataContainsInColumn(ColumnNo, defaultOrder);

    // Build expected ascending order
    const expectedAsc = [...defaultOrder].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));

    // Navigate to first page
    await setup.functions.navigateToFirstPage();

    // Apply ascending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await setup.functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);


    const actualAsc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualAsc);

    expect(expectedAsc).toStrictEqual(actualAsc);

    // Build expected descending order
    const expectedDesc = [...expectedAsc].reverse();

    // Navigate to first page
    await setup.functions.navigateToFirstPage();

    // Apply descending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await setup.functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);

    const actualDesc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualDesc);

    expect(expectedDesc).toStrictEqual(actualDesc);

    // Return to first page
    await setup.functions.navigateToFirstPage();


})



test('TC_Verify_Region_Column_sorting', async ({ }) => {



    const ColumnNo = 15;

    // Capture initial sort state
    let SortType: string = '';
    ColumnSortingType(SortType, ColumnNo);

    let defaultOrder: string[] = [];

    // Initial page stabilization
    await setup.page.waitForTimeout(2000);

    // Get full dataset
    await setup.functions.dataContainsInColumn(ColumnNo, defaultOrder);

    // Build expected ascending order
    const expectedAsc = [...defaultOrder].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));

    // Navigate to first page
    await setup.functions.navigateToFirstPage();

    // Apply ascending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await setup.functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);


    const actualAsc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualAsc);

    expect(expectedAsc).toStrictEqual(actualAsc);

    // Build expected descending order
    const expectedDesc = [...expectedAsc].reverse();

    // Navigate to first page
    await setup.functions.navigateToFirstPage();

    // Apply descending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await setup.functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);

    const actualDesc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualDesc);

    expect(expectedDesc).toStrictEqual(actualDesc);

    // Return to first page
    await setup.functions.navigateToFirstPage();


})



test('TC_Verify_No.Of_Tickets_Column_sorting', async ({ }) => {

    const ColumnNo = 16;

    // Capture initial sort state
    let SortType: string = '';
    ColumnSortingType(SortType, ColumnNo);

    let defaultOrder: string[] = [];

    // Get full dataset
    await setup.functions.dataContainsInColumn(ColumnNo, defaultOrder);

    // Build expected ascending (numeric sort)
    const expectedAsc = [...defaultOrder].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

    // Navigate to first page
    await setup.functions.navigateToFirstPage();


    // Apply ascending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await setup.functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);

    const actualAsc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualAsc);

    expect(expectedAsc).toStrictEqual(actualAsc);

    // Build expected descending
    const expectedDesc = [...expectedAsc].reverse();

    // Navigate to first page
    await setup.functions.navigateToFirstPage();


    // Apply ascending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await setup.functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);

    const actualDesc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualDesc);

    expect(expectedDesc).toStrictEqual(actualDesc);

    // Return to first page
    await setup.functions.navigateToFirstPage();


})



test('TC_Verify_Ticket_Overage_Price_(per ticket)_Column_sorting', async ({ }) => {

    const ColumnNo = 17;

    // Capture initial sort state
    let SortType: string = '';
    ColumnSortingType(SortType, ColumnNo);

    let defaultOrder: string[] = [];

    // Get full dataset
    await setup.functions.dataContainsInColumn(ColumnNo, defaultOrder);

    // Build expected ascending (numeric sort)
    const expectedAsc = [...defaultOrder].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

    // Navigate to first page
    await setup.functions.navigateToFirstPage();


    // Apply ascending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await setup.functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);

    const actualAsc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualAsc);

    expect(expectedAsc).toStrictEqual(actualAsc);

    // Build expected descending
    const expectedDesc = [...expectedAsc].reverse();

    // Navigate to first page
    await setup.functions.navigateToFirstPage();


    // Apply ascending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await setup.functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);

    const actualDesc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualDesc);

    expect(expectedDesc).toStrictEqual(actualDesc);

    // Return to first page
    await setup.functions.navigateToFirstPage();


})



test('TC_Verify_Per_Agent_Price_(per month)_Column_sorting', async ({ }) => {

    const ColumnNo = 18;

    // Capture initial sort state
    let SortType: string = '';
    ColumnSortingType(SortType, ColumnNo);

    let defaultOrder: string[] = [];

    // Get full dataset
    await setup.functions.dataContainsInColumn(ColumnNo, defaultOrder);

    // Build expected ascending (numeric sort)
    const expectedAsc = [...defaultOrder].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

    // Navigate to first page
    await setup.functions.navigateToFirstPage();


    // Apply ascending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await setup.functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);

    const actualAsc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualAsc);

    expect(expectedAsc).toStrictEqual(actualAsc);

    // Build expected descending
    const expectedDesc = [...expectedAsc].reverse();

    // Navigate to first page
    await setup.functions.navigateToFirstPage();


    // Apply ascending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await setup.functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);

    const actualDesc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualDesc);

    expect(expectedDesc).toStrictEqual(actualDesc);

    // Return to first page
    await setup.functions.navigateToFirstPage();


})



test('TC_Verify_MRR_(per month pricing)_Column_sorting', async ({ }) => {

    const ColumnNo = 19;

    // Capture initial sort state
    let SortType: string = '';
    ColumnSortingType(SortType, ColumnNo);

    let defaultOrder: string[] = [];

    // Get full dataset
    await setup.functions.dataContainsInColumn(ColumnNo, defaultOrder);

    // Build expected ascending (numeric sort)
    const expectedAsc = [...defaultOrder].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

    // Navigate to first page
    await setup.functions.navigateToFirstPage();


    // Apply ascending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await setup.functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);

    const actualAsc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualAsc);

    expect(expectedAsc).toStrictEqual(actualAsc);

    // Build expected descending
    const expectedDesc = [...expectedAsc].reverse();

    // Navigate to first page
    await setup.functions.navigateToFirstPage();


    // Apply ascending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await setup.functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);

    const actualDesc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualDesc);

    expect(expectedDesc).toStrictEqual(actualDesc);

    // Return to first page
    await setup.functions.navigateToFirstPage();


})



test('TC_Verify_Is_Custom_Pricing_Column_sorting', async ({ }) => {



    const ColumnNo = 20;

    // Capture initial sort state
    let SortType: string = '';
    ColumnSortingType(SortType, ColumnNo);

    let defaultOrder: string[] = [];

    // Initial page stabilization
    await setup.page.waitForTimeout(2000);

    // Get full dataset
    await setup.functions.dataContainsInColumn(ColumnNo, defaultOrder);

    // Build expected ascending order
    const expectedAsc = [...defaultOrder].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));

    // Navigate to first page
    await setup.functions.navigateToFirstPage();

    // Apply ascending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await setup.functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);


    const actualAsc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualAsc);

    expect(expectedAsc).toStrictEqual(actualAsc);

    // Build expected descending order
    const expectedDesc = [...expectedAsc].reverse();

    // Navigate to first page
    await setup.functions.navigateToFirstPage();

    // Apply descending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await setup.functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);

    const actualDesc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualDesc);

    expect(expectedDesc).toStrictEqual(actualDesc);

    // Return to first page
    await setup.functions.navigateToFirstPage();


})



test('TC_Verify_Lead_Entry_Url_Column_sorting', async ({ }) => {



    const ColumnNo = 21;

    // Capture initial sort state
    let SortType: string = '';
    ColumnSortingType(SortType, ColumnNo);

    let defaultOrder: string[] = [];

    // Initial page stabilization
    await setup.page.waitForTimeout(2000);

    // Get full dataset
    await setup.functions.dataContainsInColumn(ColumnNo, defaultOrder);

    // Build expected ascending order
    const expectedAsc = [...defaultOrder].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));

    // Navigate to first page
    await setup.functions.navigateToFirstPage();

    // Apply ascending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await setup.functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);


    const actualAsc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualAsc);

    expect(expectedAsc).toStrictEqual(actualAsc);

    // Build expected descending order
    const expectedDesc = [...expectedAsc].reverse();

    // Navigate to first page
    await setup.functions.navigateToFirstPage();

    // Apply descending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await setup.functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);

    const actualDesc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualDesc);

    expect(expectedDesc).toStrictEqual(actualDesc);

    // Return to first page
    await setup.functions.navigateToFirstPage();


})



test('TC_Verify_Lead_Action_URL_Column_sorting', async ({ }) => {



    const ColumnNo = 22;

    // Capture initial sort state
    let SortType: string = '';
    ColumnSortingType(SortType, ColumnNo);

    let defaultOrder: string[] = [];

    // Initial page stabilization
    await setup.page.waitForTimeout(2000);

    // Get full dataset
    await setup.functions.dataContainsInColumn(ColumnNo, defaultOrder);

    // Build expected ascending order
    const expectedAsc = [...defaultOrder].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));

    // Navigate to first page
    await setup.functions.navigateToFirstPage();

    // Apply ascending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await setup.functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);


    const actualAsc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualAsc);

    expect(expectedAsc).toStrictEqual(actualAsc);

    // Build expected descending order
    const expectedDesc = [...expectedAsc].reverse();

    // Navigate to first page
    await setup.functions.navigateToFirstPage();

    // Apply descending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await setup.functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);

    const actualDesc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualDesc);

    expect(expectedDesc).toStrictEqual(actualDesc);

    // Return to first page
    await setup.functions.navigateToFirstPage();


})



test('TC_Verify_Primary_Referral_Column_sorting', async ({ }) => {



    const ColumnNo = 23;

    // Capture initial sort state
    let SortType: string = '';
    ColumnSortingType(SortType, ColumnNo);

    let defaultOrder: string[] = [];

    // Initial page stabilization
    await setup.page.waitForTimeout(2000);

    // Get full dataset
    await setup.functions.dataContainsInColumn(ColumnNo, defaultOrder);

    // Build expected ascending order
    const expectedAsc = [...defaultOrder].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));

    // Navigate to first page
    await setup.functions.navigateToFirstPage();

    // Apply ascending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await setup.functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);


    const actualAsc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualAsc);

    expect(expectedAsc).toStrictEqual(actualAsc);

    // Build expected descending order
    const expectedDesc = [...expectedAsc].reverse();

    // Navigate to first page
    await setup.functions.navigateToFirstPage();

    // Apply descending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await setup.functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);

    const actualDesc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualDesc);

    expect(expectedDesc).toStrictEqual(actualDesc);

    // Return to first page
    await setup.functions.navigateToFirstPage();


})



test('TC_Verify_Account_Referral_Column_sorting', async ({ }) => {



    const ColumnNo = 24;

    // Capture initial sort state
    let SortType: string = '';
    ColumnSortingType(SortType, ColumnNo);

    let defaultOrder: string[] = [];

    // Initial page stabilization
    await setup.page.waitForTimeout(2000);

    // Get full dataset
    await setup.functions.dataContainsInColumn(ColumnNo, defaultOrder);

    // Build expected ascending order
    const expectedAsc = [...defaultOrder].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));

    // Navigate to first page
    await setup.functions.navigateToFirstPage();

    // Apply ascending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await setup.functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);


    const actualAsc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualAsc);

    expect(expectedAsc).toStrictEqual(actualAsc);

    // Build expected descending order
    const expectedDesc = [...expectedAsc].reverse();

    // Navigate to first page
    await setup.functions.navigateToFirstPage();

    // Apply descending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await setup.functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);

    const actualDesc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualDesc);

    expect(expectedDesc).toStrictEqual(actualDesc);

    // Return to first page
    await setup.functions.navigateToFirstPage();


})



test('TC_Verify_Is_Hipaa_Compliant_Column_sorting', async ({ }) => {



    const ColumnNo = 25;

    // Capture initial sort state
    let SortType: string = '';
    ColumnSortingType(SortType, ColumnNo);

    let defaultOrder: string[] = [];

    // Initial page stabilization
    await setup.page.waitForTimeout(2000);

    // Get full dataset
    await setup.functions.dataContainsInColumn(ColumnNo, defaultOrder);

    // Build expected ascending order
    const expectedAsc = [...defaultOrder].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));

    // Navigate to first page
    await setup.functions.navigateToFirstPage();

    // Apply ascending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await setup.functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);


    const actualAsc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualAsc);

    expect(expectedAsc).toStrictEqual(actualAsc);

    // Build expected descending order
    const expectedDesc = [...expectedAsc].reverse();

    // Navigate to first page
    await setup.functions.navigateToFirstPage();

    // Apply descending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await setup.functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);

    const actualDesc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualDesc);

    expect(expectedDesc).toStrictEqual(actualDesc);

    // Return to first page
    await setup.functions.navigateToFirstPage();


})



test('TC_Verify_Is_Chat_Enabled_Column_sorting', async ({ }) => {



    const ColumnNo = 26;

    // Capture initial sort state
    let SortType: string = '';
    ColumnSortingType(SortType, ColumnNo);

    let defaultOrder: string[] = [];

    // Initial page stabilization
    await setup.page.waitForTimeout(2000);

    // Get full dataset
    await setup.functions.dataContainsInColumn(ColumnNo, defaultOrder);

    // Build expected ascending order
    const expectedAsc = [...defaultOrder].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));

    // Navigate to first page
    await setup.functions.navigateToFirstPage();

    // Apply ascending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await setup.functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);


    const actualAsc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualAsc);

    expect(expectedAsc).toStrictEqual(actualAsc);

    // Build expected descending order
    const expectedDesc = [...expectedAsc].reverse();

    // Navigate to first page
    await setup.functions.navigateToFirstPage();

    // Apply descending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await setup.functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);

    const actualDesc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualDesc);

    expect(expectedDesc).toStrictEqual(actualDesc);

    // Return to first page
    await setup.functions.navigateToFirstPage();


})



test('TC_Verify_Next_Payment_(EST)_Column_sorting', async ({ }) => {

    const ColumnNo = 27;

    // Capture initial sort state
    let SortType: string = '';
    ColumnSortingType(SortType, ColumnNo);

    let defaultOrder: string[] = [];

    // Get full dataset
    await setup.functions.dataContainsInColumn(ColumnNo, defaultOrder);

    // Build expected ascending (date comparison)
    const expectedAsc = [...defaultOrder].sort((a, b) => new Date(a).getTime() - new Date(b).getTime());

    // Navigate to first page
    await setup.functions.navigateToFirstPage();

    // Apply ascending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    await setup.functions.waitForProcessing();


    ColumnSortingType(SortType, ColumnNo);

    const actualAsc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualAsc);

    expect(expectedAsc).toStrictEqual(actualAsc);

    // Build expected descending
    const expectedDesc = [...expectedAsc].reverse();

    // Navigate to first page
    await setup.functions.navigateToFirstPage();

    // Apply descending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    await setup.functions.waitForProcessing();


    ColumnSortingType(SortType, ColumnNo);

    const actualDesc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualDesc);

    expect(expectedDesc).toStrictEqual(actualDesc);

    // Return to first page
    await setup.functions.navigateToFirstPage();


})



test('TC_Verify_Expires_On_(EST)_Column_sorting', async ({ }) => {

    const ColumnNo = 28;

    // Capture initial sort state
    let SortType: string = '';
    ColumnSortingType(SortType, ColumnNo);

    let defaultOrder: string[] = [];

    // Get full dataset
    await setup.functions.dataContainsInColumn(ColumnNo, defaultOrder);

    // Build expected ascending (date comparison)
    const expectedAsc = [...defaultOrder].sort((a, b) => new Date(a).getTime() - new Date(b).getTime());

    // Navigate to first page
    await setup.functions.navigateToFirstPage();

    // Apply ascending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    await setup.functions.waitForProcessing();


    ColumnSortingType(SortType, ColumnNo);

    const actualAsc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualAsc);

    expect(expectedAsc).toStrictEqual(actualAsc);

    // Build expected descending
    const expectedDesc = [...expectedAsc].reverse();

    // Navigate to first page
    await setup.functions.navigateToFirstPage();

    // Apply descending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    await setup.functions.waitForProcessing();


    ColumnSortingType(SortType, ColumnNo);

    const actualDesc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualDesc);

    expect(expectedDesc).toStrictEqual(actualDesc);

    // Return to first page
    await setup.functions.navigateToFirstPage();


})



test('TC_Verify_Syncfusion_Revenue_Column_sorting', async ({ }) => {

    const ColumnNo = 29;

    // Capture initial sort state
    let SortType: string = '';
    ColumnSortingType(SortType, ColumnNo);

    let defaultOrder: string[] = [];

    // Get full dataset
    await setup.functions.dataContainsInColumn(ColumnNo, defaultOrder);

    // Build expected ascending (numeric sort)
    const expectedAsc = [...defaultOrder].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

    // Navigate to first page
    await setup.functions.navigateToFirstPage();


    // Apply ascending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await setup.functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);

    const actualAsc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualAsc);

    expect(expectedAsc).toStrictEqual(actualAsc);

    // Build expected descending
    const expectedDesc = [...expectedAsc].reverse();

    // Navigate to first page
    await setup.functions.navigateToFirstPage();


    // Apply ascending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await setup.functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);

    const actualDesc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualDesc);

    expect(expectedDesc).toStrictEqual(actualDesc);

    // Return to first page
    await setup.functions.navigateToFirstPage();


})



test('TC_Verify_Company_Column_sorting', async ({ }) => {



    const ColumnNo = 30;

    // Capture initial sort state
    let SortType: string = '';
    ColumnSortingType(SortType, ColumnNo);

    let defaultOrder: string[] = [];

    // Initial page stabilization
    await setup.page.waitForTimeout(2000);

    // Get full dataset
    await setup.functions.dataContainsInColumn(ColumnNo, defaultOrder);

    // Build expected ascending order
    const expectedAsc = [...defaultOrder].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));

    // Navigate to first page
    await setup.functions.navigateToFirstPage();

    // Apply ascending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await setup.functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);


    const actualAsc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualAsc);

    expect(expectedAsc).toStrictEqual(actualAsc);

    // Build expected descending order
    const expectedDesc = [...expectedAsc].reverse();

    // Navigate to first page
    await setup.functions.navigateToFirstPage();

    // Apply descending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await setup.functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);

    const actualDesc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualDesc);

    expect(expectedDesc).toStrictEqual(actualDesc);

    // Return to first page
    await setup.functions.navigateToFirstPage();


})



test('TC_Verify_CreatedBy_Column_sorting', async ({ }) => {



    const ColumnNo = 31;

    // Capture initial sort state
    let SortType: string = '';
    ColumnSortingType(SortType, ColumnNo);

    let defaultOrder: string[] = [];

    // Initial page stabilization
    await setup.page.waitForTimeout(2000);

    // Get full dataset
    await setup.functions.dataContainsInColumn(ColumnNo, defaultOrder);

    // Build expected ascending order
    const expectedAsc = [...defaultOrder].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));

    // Navigate to first page
    await setup.functions.navigateToFirstPage();

    // Apply ascending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await setup.functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);


    const actualAsc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualAsc);

    expect(expectedAsc).toStrictEqual(actualAsc);

    // Build expected descending order
    const expectedDesc = [...expectedAsc].reverse();

    // Navigate to first page
    await setup.functions.navigateToFirstPage();

    // Apply descending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await setup.functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);

    const actualDesc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualDesc);

    expect(expectedDesc).toStrictEqual(actualDesc);

    // Return to first page
    await setup.functions.navigateToFirstPage();


})



test('TC_Verify_Tenant_ID_Column_sorting', async ({ }) => {



    const ColumnNo = 32;

    // Capture initial sort state
    let SortType: string = '';
    ColumnSortingType(SortType, ColumnNo);

    let defaultOrder: string[] = [];

    // Initial page stabilization
    await setup.page.waitForTimeout(2000);

    // Get full dataset
    await setup.functions.dataContainsInColumn(ColumnNo, defaultOrder);

    // Build expected ascending order
    const expectedAsc = [...defaultOrder].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));

    // Navigate to first page
    await setup.functions.navigateToFirstPage();

    // Apply ascending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await setup.functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);


    const actualAsc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualAsc);

    expect(expectedAsc).toStrictEqual(actualAsc);

    // Build expected descending order
    const expectedDesc = [...expectedAsc].reverse();

    // Navigate to first page
    await setup.functions.navigateToFirstPage();

    // Apply descending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await setup.functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);

    const actualDesc: string[] = [];

    await setup.functions.dataContainsInColumn(ColumnNo, actualDesc);

    expect(expectedDesc).toStrictEqual(actualDesc);

    // Return to first page
    await setup.functions.navigateToFirstPage();


});


