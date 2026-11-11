import { test, expect, BrowserContext, Page } from '@playwright/test';
import { defaultBrowser } from '../helpers/GlobalSetup';
import { site } from '../Utils/weblink';

let browser: BrowserContext;
let page: Page;
let setup: Awaited<ReturnType<typeof defaultBrowser>>;

// Columns (1-based): 1 Company ID | 2 Company Name | 3 TaxExempt Status |
//                    4 TaxExempt Reason | 5 LastModifiedDate (EST) | 6 LastModifiedBy

test.beforeAll(async () => {

    setup = await defaultBrowser();
    await setup.page.goto(site.KC_TaxExemptList);
    await setup.page.locator('.body-section').first().waitFor({ state: 'visible' });
    await setup.page.waitForLoadState('networkidle').catch(() => { });
    await setup.page.waitForTimeout(5000);
});



test.afterEach(async () => {

    // Return to the first page so every test starts from a known state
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
//   helper reads aria-sort · full dataset via dataContainsInColumn ·
//   clean values with split('\n')[0] · asc via localeCompare · desc = reverse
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
 *   'text'    - localeCompare, case-insensitive  (default BoldBI behaviour)
 *   'numeric' - localeCompare with numeric:true   (ID / count columns)
 */
async function verifyColumnSortBoldBI(ColumnNo: number, sortMode: 'text' | 'numeric' = 'text') {

    // Capture initial sort state
    let SortType: string = '';
    ColumnSortingType(SortType, ColumnNo);

    let defaultOrder: string[] = [];

    // Get FULL dataset (dataContainsInColumn walks all pages)
    await setup.functions.dataContainsInColumn(ColumnNo, defaultOrder);

    // Clean values & build expected ascending order
    const ExpectAcsendingOrder = [...defaultOrder]
        .map(x => x.split('\n')[0])
        .sort((a, b) => sortMode === 'numeric'
            ? a.localeCompare(b, undefined, { numeric: true })
            : a.localeCompare(b, undefined, { sensitivity: 'base' }))

    // Apply ascending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await setup.functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);

    const ActualAcsendingOrder: string[] = [];
    await setup.functions.dataContainsInColumn(ColumnNo, ActualAcsendingOrder);

    // Clean UI data
    const CleanAscendingOrder = ActualAcsendingOrder.map(x => x.split('\n')[0]);

    console.log(`Column ${ColumnNo} asc | rows: ${CleanAscendingOrder.length} | first 5: ${CleanAscendingOrder.slice(0, 5)}`);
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

    console.log(`Column ${ColumnNo} desc | rows: ${CleanDescendingOrder.length} | first 5: ${CleanDescendingOrder.slice(0, 5)}`);
    expect(ExpectDescendingOrder).toStrictEqual(CleanDescendingOrder)
}



// ---------------------------------------------------------------------------
// One test per sortable column. ID columns use the 'numeric' mode; every
// other column uses the standard BoldBI 'text' mode.
// // ---------------------------------------------------------------------------

test('TC_Verify_CompanyID_Column_sorting', async ({ }) => {
    await verifyColumnSortBoldBI(1, 'numeric');
});

test('TC_Verify_CompanyName_Column_sorting', async ({ }) => {
    await verifyColumnSortBoldBI(2, 'text');
});

test('TC_Verify_TaxExemptStatus_Column_sorting', async ({ }) => {
    await verifyColumnSortBoldBI(3, 'text');
});

test('TC_Verify_TaxExemptReason_Column_sorting', async ({ }) => {
    await verifyColumnSortBoldBI(4, 'text');
});

test('TC_Verify_LastModifiedDate_Column_sorting', async ({ }) => {
    await verifyColumnSortBoldBI(5, 'text');
});

test('TC_Verify_LastModifiedBy_Column_sorting', async ({ }) => {
    await verifyColumnSortBoldBI(6, 'text');
});
