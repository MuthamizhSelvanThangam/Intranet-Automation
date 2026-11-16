import { test, expect, BrowserContext, Page } from '@playwright/test';
import { defaultBrowser } from '../helpers/GlobalSetup';
import { site } from '../Utils/weblink';

let browser: BrowserContext;
let page: Page;
let setup: Awaited<ReturnType<typeof defaultBrowser>>;

// Columns: 1 Order ID | 2 Amount | 6 Order Status | 10 Order On (EST) | 18 Is Renewal Order

test.beforeAll(async () => {

    setup = await defaultBrowser();
    await setup.page.goto(site.Dev_Orders);
    await setup.page.locator('.body-section').first().waitFor({ state: 'visible' });
    await setup.page.waitForLoadState('networkidle').catch(() => { });
    await setup.page.waitForTimeout(5000);
});



test.afterEach(async () => {

    // Close any dialog left open
    const closeBtn = setup.page.locator('.e-dlg-content:visible .e-icon-dlg-close').first();
    if (await closeBtn.isVisible().catch(() => false)) {
        await closeBtn.click().catch(() => { });
        await setup.page.waitForTimeout(500);
    }

    const isFirstPage = await setup.page.locator('.e-currentitem').first().getByText('1').isVisible().catch(() => false);
    if (!isFirstPage) {
        await setup.paginationFunctions.navigateToFirstPage();
    }

});



test.afterAll(async () => {
    await setup.page.close();
    await setup.browser.close();
});




// ============================================================================
// SORTING — BoldBI GridValidation pattern
// ============================================================================

async function ColumnSortingType(SortType: string, ColumnNo: number) {

    let ST = await setup.gridLocators.columnHeader.nth(ColumnNo - 1).getAttribute('aria-sort');

    if (ST != null) {
        SortType = ST;
    }
    console.log(`Sort Type: ${SortType}`);
}

/**
 * Shared sorting body (BoldBI logic). sortMode:
 *   'text'    - localeCompare, case-insensitive
 *   'numeric' - localeCompare with numeric:true  (Amount / Order ID columns)
 *   'date'    - compare as timestamps            (Order On (EST))
 */
async function verifyColumnSortBoldBI(ColumnNo: number, sortMode: 'text' | 'numeric' | 'date' = 'text') {

    // Capture initial sort state
    let SortType: string = '';
    ColumnSortingType(SortType, ColumnNo);

    let defaultOrder: string[] = [];

    // Get FULL dataset
    await setup.functions.dataContainsInColumn(ColumnNo, defaultOrder);

    // Clean values & build expected ascending order
    const ExpectAcsendingOrder = [...defaultOrder]
        .map(x => x.split('\n')[0])
        .sort((a, b) => {
            if (sortMode === 'numeric') return a.localeCompare(b, undefined, { numeric: true });
            if (sortMode === 'date') return new Date(a).getTime() - new Date(b).getTime();
            return a.localeCompare(b, undefined, { sensitivity: 'base' });
        })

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
    const ExpectDescendingOrder = [...ExpectAcsendingOrder].reverse()

    // Apply descending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await setup.functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);

    const ActualDesendingOrder: string[] = [];
    await setup.functions.dataContainsInColumn(ColumnNo, ActualDesendingOrder);

    // Clean UI data
    const CleanDescendingOrder = ActualDesendingOrder.map(x => x.split('\n')[0]);

    expect(ExpectDescendingOrder).toStrictEqual(CleanDescendingOrder)
}



test('TC_Verify_Amount_Column_sorting', async ({ }) => {
    await verifyColumnSortBoldBI(2, 'numeric');
});



test('TC_Verify_PaymentReceived_Column_sorting', async ({ }) => {
    await verifyColumnSortBoldBI(3, 'numeric');
});



test('TC_Verify_OrderStatus_Column_sorting', async ({ }) => {
    await verifyColumnSortBoldBI(6, 'text');
});



test('TC_Verify_PaymentInterval_Column_sorting', async ({ }) => {
    await verifyColumnSortBoldBI(7, 'text');
});



test('TC_Verify_ProductType_Column_sorting', async ({ }) => {
    await verifyColumnSortBoldBI(8, 'text');
});



test('TC_Verify_OrderType_Column_sorting', async ({ }) => {
    await verifyColumnSortBoldBI(9, 'text');
});



test('TC_Verify_OrderOn_Column_sorting', async ({ }) => {
    await verifyColumnSortBoldBI(10, 'date');
});



test('TC_Verify_CustomerName_Column_sorting', async ({ }) => {
    await verifyColumnSortBoldBI(13, 'text');
});



test('TC_Verify_ShippingCountry_Column_sorting', async ({ }) => {
    await verifyColumnSortBoldBI(16, 'text');
});



// ============================================================================
// PAGINATION — counter mechanics ("1 - 28 of 28")
// ============================================================================

test('TC_Verify_Pagination_Next_Previous_Counters', async ({ }) => {

    const first = await setup.thisPageFunctions.getRecordCounterParts();
    console.log(`Page 1 counter: ${first.start} - ${first.end} of ${first.total}`);
    expect(first.start, 'First page starts at 1').toBe(1);
    expect(first.end, 'Page 1 shows 50 rows max').toBeLessThanOrEqual(50);

    if (first.total <= first.end) {
        console.log(`Dataset (${first.total}) fits in one page — Next must be disabled`);
        const nextDisabled = await setup.paginationLocators.IsNextPageDisabled.isVisible();
        expect(nextDisabled, 'Next must be disabled on the only page').toBe(true);
        return;
    }

    // walk to page 2 and back
    await setup.functions.clickAndWait(setup.paginationLocators.goToNextPageBtn);
    await setup.functions.waitForProcessing();

    const second = await setup.thisPageFunctions.getRecordCounterParts();
    console.log(`Page 2 counter: ${second.start} - ${second.end} of ${second.total}`);
    expect(second.start, 'Page 2 must start right after page 1').toBe(first.end + 1);

    await setup.functions.clickAndWait(setup.paginationLocators.goToPreviousPageBtn);
    await setup.functions.waitForProcessing();

    const back = await setup.thisPageFunctions.getRecordCounterParts();
    expect(back.start, 'Back to page 1 must restore the counter').toBe(1);
});



test('TC_Verify_Pagination_Last_Page_Total_Count', async ({ }) => {

    await setup.paginationFunctions.navigateToLastPage();
    await setup.functions.waitForProcessing();

    const last = await setup.thisPageFunctions.getRecordCounterParts();
    console.log(`Last page counter: ${last.start} - ${last.end} of ${last.total}`);

    expect(last.end, 'Last page end counter must equal the total').toBe(last.total);

    const nextDisabled = await setup.paginationLocators.IsNextPageDisabled.isVisible();
    expect(nextDisabled, 'Next must be disabled on the last page').toBe(true);
});



// ============================================================================
// COMMON FEATURES — Info / Refresh / Excel Export / Grid Search / Console
// ============================================================================

test('TC_Verify_Info_Opens_And_Shows_Content', async ({ }) => {

    await setup.thisPageFunctions.clickAndWait(setup.thisPageLocators.InfoIcon);
    await setup.page.waitForTimeout(1000);

    const dialogVisible = await setup.page.locator('.e-dialog, .e-popup-open').first().isVisible().catch(() => false);
    if (!dialogVisible) {
        console.log('Info did not open a dialog — check the InfoIcon locator');
    }
    expect(dialogVisible, 'Info must open a dialog').toBe(true);

    await setup.thisPageFunctions.closeAnyDialog();
});



test('TC_Verify_Refresh_Keeps_Grid_Intact', async ({ }) => {

    const totalBefore = Number(await setup.thisPageLocators.recordTotal.innerText());

    await setup.thisPageFunctions.clickAndWait(setup.thisPageLocators.RefreshBtn);
    await setup.functions.waitForProcessing();

    const totalAfter = Number(await setup.thisPageLocators.recordTotal.innerText());
    console.log(`Total before refresh: ${totalBefore} | after: ${totalAfter}`);
    expect(totalAfter, 'Refresh must keep the total row count stable').toBe(totalBefore);
});



test('TC_Verify_Excel_Export_Downloads_File', async ({ }) => {

    const [download] = await Promise.all([
        setup.page.waitForEvent('download', { timeout: 30000 }).catch(() => null),
        setup.thisPageFunctions.clickAndWait(setup.thisPageLocators.excelExportBtn),
    ]);

    expect(download, 'Excel Export must trigger a download').not.toBeNull();
    console.log(`Excel download: ${download!.suggestedFilename()}`);
    expect(download!.suggestedFilename()).toMatch(/\.(xls|xlsx)$/i);
});



test('TC_Verify_Grid_Search_Results', async ({ }) => {

    // take a real Order ID from the grid, then search for it
    const orderIds = await setup.thisPageFunctions.getColumnValues(1);
    expect(orderIds.length, 'Grid must have rows before searching').toBeGreaterThan(0);

    const searchId = orderIds[0];
    console.log(`Searching for Order ID: "${searchId}"`);

    await setup.thisPageLocators.GridSearchBar.first().fill(searchId);
    await setup.page.keyboard.press('Enter');
    await setup.functions.waitForProcessing();

    const resultRows = await setup.thisPageFunctions.getGridRowCount();
    console.log(`Search "${searchId}" | result rows: ${resultRows}`);
    expect(resultRows, 'Search must return at least the searched order').toBeGreaterThan(0);

    // Clear the search
    await setup.thisPageLocators.GridSearchBar.first().fill('');
    await setup.page.keyboard.press('Enter');
    await setup.functions.waitForProcessing();
});



test('TC_Verify_Grid_Search_No_Results', async ({ }) => {

    await setup.thisPageLocators.GridSearchBar.first().fill('ZZZ_No_Such_Order_ZZZ');
    await setup.page.keyboard.press('Enter');
    await setup.functions.waitForProcessing();

    const resultRows = await setup.thisPageFunctions.getGridRowCount();
    console.log(`No-match search | rows: ${resultRows}`);
    expect(resultRows, 'No-match search must show zero rows').toBe(0);

    const emptyRowVisible = await setup.thisPageLocators.isNoRecord.isVisible().catch(() => false);
    expect(emptyRowVisible, 'Empty state message should be displayed').toBe(true);

    await setup.thisPageLocators.GridSearchBar.first().fill('');
    await setup.page.keyboard.press('Enter');
    await setup.functions.waitForProcessing();
});



test('TC_Verify_All_console_issues', async ({ }) => {

    const consoleIssues: { type: string; text: string }[] = [];
    const exceptionsIssues: { type: string; text: string }[] = [];
    const failedRequestIssues: { type: string; text: string }[] = [];

    setup.page.on('console', msg => { consoleIssues.push({ type: msg.type(), text: msg.text() }) });
    setup.page.on('pageerror', error => { exceptionsIssues.push({ type: 'pageerror', text: error.message }) });
    setup.page.on('requestfailed', request => {
        failedRequestIssues.push({ type: 'requestfailed', text: `${request.url()} - ${request.failure()?.errorText}` });
    });

    // exercise the page: refresh + next page + filter dialog open/close
    await setup.thisPageFunctions.clickAndWait(setup.thisPageLocators.RefreshBtn);
    await setup.functions.waitForProcessing();

    await setup.thisPageFunctions.openFiltersDialog();
    await setup.thisPageFunctions.closeFiltersDialog();

    await setup.page.waitForTimeout(2000);

    console.log('consoleIssues:', consoleIssues);
    console.log('exceptionsIssues:', exceptionsIssues);
    console.log('failedRequestIssues:', failedRequestIssues);

    expect(consoleIssues.length).toBe(0);
    expect(exceptionsIssues.length).toBe(0);
    expect(failedRequestIssues.length).toBe(0);
});
