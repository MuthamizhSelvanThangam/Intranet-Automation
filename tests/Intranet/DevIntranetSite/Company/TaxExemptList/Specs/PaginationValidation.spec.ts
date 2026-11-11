import { test, expect, BrowserContext, Page } from '@playwright/test';
import { defaultBrowser } from '../helpers/GlobalSetup';
import { site } from '../Utils/weblink';

let browser: BrowserContext;
let page: Page;
let setup: Awaited<ReturnType<typeof defaultBrowser>>;

test.beforeAll(async () => {

    setup = await defaultBrowser();
    await setup.page.goto(site.KC_TaxExemptList);
    await setup.page.locator('.body-section').first().waitFor({ state: 'visible' });
    await setup.page.waitForLoadState('networkidle').catch(() => { });
    await setup.page.waitForTimeout(5000);
});



test.afterEach(async () => {

    // Reset to page 1 after every test
    const isFirstPage = await setup.page.locator('.e-currentitem').first().getByText('1').isVisible().catch(() => false);
    if (!isFirstPage) {
        await setup.paginationFunctions.navigateToFirstPage();
    }

});



test.afterAll(async () => {
    await setup.page.close();
    await setup.browser.close();
});




/**
 * The dataset is 474,945 rows — a full forward walk would take thousands of
 * pages, so the pagination tests follow the framework's established strategy
 * (see CustomerList PaginationValidation): verify the counter mechanics on
 * the first pages, then jump to the LAST page for the total-count check.
 */



test('TC_Verify_Pagination_Next_Previous_Counters', async ({ }) => {

    // ---------- page 1 baseline ----------
    const first = await setup.thisPageFunctions.getRecordCounterParts();
    console.log(`Page 1 counter: ${first.start} - ${first.end} of ${first.total}`);
    expect(first.start, 'First page starts at 1').toBe(1);
    expect(first.end, 'Page size is 50').toBe(50);
    expect(first.total, 'Total must reflect the full dataset').toBeGreaterThan(50);

    const rowsPage1 = await setup.thisPageFunctions.getGridRowCount();
    expect(rowsPage1, 'Page 1 must display 50 rows').toBe(50);

    // ---------- NEXT ----------
    await setup.functions.clickAndWait(setup.paginationLocators.goToNextPageBtn);
    await setup.functions.waitForProcessing();

    const second = await setup.thisPageFunctions.getRecordCounterParts();
    const rowsPage2 = await setup.thisPageFunctions.getGridRowCount();
    console.log(`Page 2 counter: ${second.start} - ${second.end} of ${second.total} | rows: ${rowsPage2}`);

    expect(second.start, 'Page 2 must start at 51').toBe(51);
    expect(second.end, 'Page 2 must end at 100').toBe(100);
    expect(rowsPage2, 'Page 2 must display 50 rows').toBe(50);

    // ---------- PREVIOUS ----------
    await setup.functions.clickAndWait(setup.paginationLocators.goToPreviousPageBtn);
    await setup.functions.waitForProcessing();

    const back = await setup.thisPageFunctions.getRecordCounterParts();
    console.log(`Back to page 1 counter: ${back.start} - ${back.end}`);

    expect(back.start, 'Previous must return to page 1').toBe(1);
    expect(back.end, 'Counter must return to 50').toBe(50);
});



test('TC_Verify_Pagination_Last_Page_Total_Count', async ({ }) => {

    // Jump straight to the LAST page — its end counter must equal the total.
    await setup.paginationFunctions.navigateToLastPage();
    await setup.functions.waitForProcessing();

    const last = await setup.thisPageFunctions.getRecordCounterParts();
    const rows = await setup.thisPageFunctions.getGridRowCount();
    console.log(`Last page counter: ${last.start} - ${last.end} of ${last.total} | rows on page: ${rows}`);

    expect(last.end, 'Last page end counter must equal the total (no rows missed)')
        .toBe(last.total);

    // rows on the final page may be a partial page (e.g. 474945 % 50 = 45)
    expect(rows, 'Final page must have rows').toBeGreaterThan(0);
    expect(rows, 'Final page must not exceed the page size').toBeLessThanOrEqual(50);
});



test('TC_Verify_Pagination_PageSize_Max_50', async ({ }) => {

    // Sample the first 3 pages: each must hold at most 50 rows.
    for (let expectedPage = 1; expectedPage <= 3; expectedPage++) {

        if (expectedPage > 1) {
            await setup.functions.clickAndWait(setup.paginationLocators.goToNextPageBtn);
            await setup.functions.waitForProcessing();
        }

        const rows = await setup.thisPageFunctions.getGridRowCount();
        const counter = await setup.thisPageFunctions.getRecordCounterParts();
        console.log(`Page ${expectedPage} | rows: ${rows} | counter: ${counter.start}-${counter.end}`);
        expect(rows, 'No page may exceed the 50-row page size').toBeLessThanOrEqual(50);
    }
});



test('TC_Verify_Pagination_Counter_Matches_Total_Rows', async ({ }) => {

    // The counter total must be consistent before and after a reload —
    // proving the grid does not silently change dataset size.
    const before = await setup.thisPageFunctions.getRecordCounterParts();

    await setup.page.reload();
    await setup.page.locator('.body-section').first().waitFor({ state: 'visible' });
    await setup.functions.waitForProcessing();

    const after = await setup.thisPageFunctions.getRecordCounterParts();
    console.log(`Total before reload: ${before.total} | after reload: ${after.total}`);
    expect(after.total, 'Total record count must stay consistent across reloads')
        .toBe(before.total);
});



test('TC_Verify_Pagination_Next_Disabled_On_Last_Page', async ({ }) => {

    await setup.paginationFunctions.navigateToLastPage();
    await setup.functions.waitForProcessing();

    const nextDisabled = await setup.paginationLocators.IsNextPageDisabled.isVisible().catch(() => false);
    console.log(`Next disabled on last page: ${nextDisabled}`);
    expect(nextDisabled, 'Next control must be disabled on the last page').toBe(true);

    // Previous must still work from the last page
    const prevEnabled = await setup.paginationLocators.goToPreviousPageBtn.isEnabled().catch(() => false);
    expect(prevEnabled, 'Previous must remain enabled on the last page').toBe(true);
});
