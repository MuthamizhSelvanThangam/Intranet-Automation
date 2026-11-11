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

    // Close any dialog a test may have left open
    const closeBtn = setup.page.locator('.e-dlg-content:visible .e-icon-dlg-close').first();
    if (await closeBtn.isVisible().catch(() => false)) {
        await closeBtn.click().catch(() => { });
        await setup.page.waitForTimeout(500);
    }

    // Reset to page 1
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
// INFO
// ============================================================================

test('TC_Verify_Info_Opens_And_Shows_Content', async ({ }) => {

    const infoText = await setup.thisPageFunctions.openInfoAndCapture();
    console.log(`Info content: "${infoText.slice(0, 200)}"`);

    expect(infoText.length, 'Info must open and display content').toBeGreaterThan(0);

    await setup.thisPageFunctions.closeAnyDialog();

    // Info must not corrupt the grid
    const rows = await setup.thisPageFunctions.getGridRowCount();
    expect(rows, 'Grid must still hold rows after closing Info').toBeGreaterThan(0);
});



// ============================================================================
// REFRESH
// ============================================================================

test('TC_Verify_Refresh_Keeps_Grid_Intact', async ({ }) => {

    const before = await setup.thisPageFunctions.getRecordCounterParts();

    await setup.thisPageFunctions.refreshAndSettle();

    const after = await setup.thisPageFunctions.getRecordCounterParts();
    const rows = await setup.thisPageFunctions.getGridRowCount();

    console.log(`Before refresh: ${before.start}-${before.end} of ${before.total} | after: ${after.start}-${after.end} of ${after.total}`);

    expect(after.total, 'Total must not change after Refresh').toBe(before.total);
    expect(rows, 'Grid must still show rows after Refresh').toBeGreaterThan(0);
});



// ============================================================================
// EXCEL EXPORT
// ============================================================================

test('TC_Verify_Excel_Export_Downloads_File', async ({ }) => {

    const fileName = await setup.thisPageFunctions.exportExcelAndCapture();

    console.log(`Excel export downloaded: ${fileName}`);
    expect(fileName, 'Excel Export must trigger a download').toBeTruthy();
    expect(fileName.toLowerCase()).toContain('.xls');
});



// ============================================================================
// GRID SEARCH
// ============================================================================

test('TC_Verify_Grid_Search_Results', async ({ }) => {

    // Take a real value from the grid (col 2 - Company Name) to search for
    const names = await setup.thisPageFunctions.getColumnValues(2);
    expect(names.length, 'Grid must have rows before searching').toBeGreaterThan(0);

    const searchTerm = names[0].trim();
    console.log(`Grid search for: "${searchTerm}"`);

    await setup.thisPageFunctions.searchGrid(searchTerm);

    const results = await setup.thisPageFunctions.getColumnValues(2);
    const counter = await setup.thisPageFunctions.getRecordCounterParts();
    console.log(`Results: ${results.length} | counter total: ${counter.total}`);

    expect(results.length, 'Search must return at least the searched company').toBeGreaterThan(0);

    // Every result must contain the search term
    for (const name of results) {
        expect(name.toLowerCase()).toContain(searchTerm.toLowerCase());
    }

    await setup.thisPageFunctions.clearGridSearch();
});



test('TC_Verify_Grid_Search_No_Results', async ({ }) => {

    await setup.thisPageFunctions.searchGrid('ZZZ_No_Such_Company_ZZZ');

    const rows = await setup.thisPageFunctions.getGridRowCount();
    console.log(`No-match search rows: ${rows}`);
    expect(rows, 'No-match search must show zero rows').toBe(0);

    // Empty state message must be displayed
    const emptyRowVisible = await setup.page.locator('.e-emptyrow').first().isVisible().catch(() => false);
    expect(emptyRowVisible, 'Empty state must be shown for a no-match search').toBe(true);

    await setup.thisPageFunctions.clearGridSearch();
});




// ============================================================================
// CONSOLE / JS / NETWORK ERRORS (Type 7)
// ============================================================================

test('TC_Verify_All_console_issues', async ({ }) => {

    const collectors = setup.thisPageFunctions.attachErrorCollectors();

    // Exercise the page: reload, paginate, search
    await setup.page.reload();
    await setup.page.locator('.body-section').first().waitFor({ state: 'visible' });
    await setup.functions.waitForProcessing();

    await setup.functions.clickAndWait(setup.paginationLocators.goToNextPageBtn);
    await setup.functions.waitForProcessing();
    await setup.paginationFunctions.navigateToFirstPage();

    await setup.thisPageFunctions.searchGrid('Test');
    await setup.thisPageFunctions.clearGridSearch();

    const issues = await collectors.snapshot();
    console.log(`console errors: ${issues.console.length} | JS exceptions: ${issues.exceptions.length} | failed requests: ${issues.requests.length}`);

    for (const issue of issues.console) console.log('CONSOLE:', issue);
    for (const issue of issues.exceptions) console.log('EXCEPTION:', issue);
    for (const issue of issues.requests) console.log('REQUEST FAILED:', issue);

    expect(issues.console.length, 'No console errors expected').toBe(0);
    expect(issues.exceptions.length, 'No JS exceptions expected').toBe(0);
    expect(issues.requests.length, 'No failed network requests expected').toBe(0);
});
