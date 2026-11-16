import { test, expect, BrowserContext, Page } from '@playwright/test';
import { defaultBrowser } from '../helpers/GlobalSetup';
import { site } from '../Utils/weblink';

let browser: BrowserContext;
let page: Page;
let setup: Awaited<ReturnType<typeof defaultBrowser>>;

// Columns (1-based): 1 Customer ID | 2 Customer Name | ... | 10 Verified On (EST) | ... | 15 Is Corporate Mail

test.beforeAll(async () => {

    setup = await defaultBrowser();
    await setup.page.goto(site.Dev_ClearOutEmailLogs);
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

    // Reset to the default Syncfusion tab
    const isSyncfusion = await setup.thisPageFunctions.isTabActive(setup.thisPageFilter.SyncfusionTab).catch(() => false);
    if (!isSyncfusion) {
        await setup.thisPageFunctions.switchTab(setup.thisPageFilter.SyncfusionTab);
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
// INFO + REFRESH
// ============================================================================

test('TC_Verify_Info_Opens_And_Shows_Content', async ({ }) => {

    await setup.thisPageFunctions.clickAndWait(setup.thisPageLocators.InfoIcon);
    await setup.page.waitForTimeout(1000);

    const dialogVisible = await setup.page.locator('.e-dlg-content:visible').first().isVisible().catch(() => false);
    console.log(`Info dialog visible: ${dialogVisible}`);
    expect(dialogVisible, 'Info must open a dialog').toBe(true);

    if (dialogVisible) {
        const infoText = String(await setup.page.locator('.e-dlg-content:visible').first().innerText());
        console.log(`Info content: "${infoText.slice(0, 200)}"`);
        expect(infoText.length, 'Info dialog must display content').toBeGreaterThan(0);
    }

    // Close
    await setup.page.locator('.e-dlg-content:visible .e-icon-dlg-close').first().click();
    await setup.page.waitForTimeout(1000);

    const rows = await setup.thisPageFunctions.getGridRowCount();
    expect(rows, 'Grid intact after Info').toBeGreaterThan(0);
});



test('TC_Verify_Refresh_Keeps_Grid_Intact', async ({ }) => {

    const totalBefore = Number(await setup.thisPageLocators.recordTotal.innerText());

    await setup.thisPageFunctions.clickAndWait(setup.thisPageLocators.RefreshBtn);
    await setup.functions.waitForProcessing();

    const totalAfter = Number(await setup.thisPageLocators.recordTotal.innerText());
    const rows = await setup.thisPageFunctions.getGridRowCount();

    console.log(`Refresh | total before: ${totalBefore} after: ${totalAfter} | rows: ${rows}`);
    expect(totalAfter, 'Refresh must keep the record total stable').toBe(totalBefore);
    expect(rows, 'Refresh must keep the grid populated').toBeGreaterThan(0);
});



// ============================================================================
// EXCEL EXPORT
// ============================================================================

test('TC_Verify_Excel_Export_Downloads_File', async ({ }) => {

    const [download] = await Promise.all([
        setup.page.waitForEvent('download', { timeout: 30000 }),
        setup.thisPageFunctions.clickAndWait(setup.thisPageLocators.excelExportBtn),
    ]);

    const fileName = download.suggestedFilename();
    console.log(`Excel Export downloaded: ${fileName}`);

    expect(fileName, 'Download must be an Excel file').toMatch(/\.(xlsx|xls)$/i);

    const path = await download.path();
    expect(path, 'Downloaded file must exist on disk').toBeTruthy();
});



// ============================================================================
// IN-GRID SEARCH (top search bar is out of scope)
// ============================================================================

test('TC_Verify_Grid_Search_Results', async ({ }) => {

    // Take a real value from the first row of column 3 (Tenant Name) to search
    const names = await setup.thisPageFunctions.getColumnValues(3);
    expect(names.length, 'Grid must have rows to search within').toBeGreaterThan(0);

    const searchTerm = names[0].split('\n')[0].trim();
    console.log(`Searching grid for: "${searchTerm}"`);

    await setup.thisPageFunctions.clickAndWait(setup.thisPageLocators.GridSearchBar);
    await setup.thisPageLocators.GridSearchBar.fill(searchTerm);
    await setup.page.keyboard.press('Enter');
    await setup.functions.waitForProcessing();

    const resultRows = await setup.thisPageFunctions.getGridRowCount();
    console.log(`Search results | rows: ${resultRows}`);
    expect(resultRows, 'Search must return at least the searched record').toBeGreaterThan(0);

    // Clear
    await setup.thisPageLocators.GridSearchBar.fill('');
    await setup.page.keyboard.press('Enter');
    await setup.functions.waitForProcessing();
});



test('TC_Verify_Grid_Search_No_Results', async ({ }) => {

    await setup.thisPageLocators.GridSearchBar.fill('ZZZ_No_Such_Record_ZZZ');
    await setup.page.keyboard.press('Enter');
    await setup.functions.waitForProcessing();

    const resultRows = await setup.thisPageFunctions.getGridRowCount();
    console.log(`No-match search | rows: ${resultRows}`);
    expect(resultRows, 'No-match search must show zero rows').toBe(0);

    const emptyRowVisible = await setup.thisPageLocators.isNoRecord.isVisible().catch(() => false);
    expect(emptyRowVisible, 'Empty-state message must be shown for no results').toBe(true);

    // Clear
    await setup.thisPageLocators.GridSearchBar.fill('');
    await setup.page.keyboard.press('Enter');
    await setup.functions.waitForProcessing();
});



// ============================================================================
// CONSOLE / JS / NETWORK ERRORS
// ============================================================================

test('TC_Verify_All_console_issues', async ({ }) => {

    const consoleIssues: { type: string; text: string }[] = [];
    const exceptionsIssues: { type: string; text: string }[] = [];
    const failedRequestIssues: { type: string; text: string }[] = [];

    setup.page.on('console', msg => { if (msg.type() === 'error') consoleIssues.push({ type: msg.type(), text: msg.text() }) });
    setup.page.on('pageerror', error => { exceptionsIssues.push({ type: 'pageerror', text: error.message }) });
    setup.page.on('requestfailed', request => { failedRequestIssues.push({ type: 'requestfailed', text: `${request.url()} - ${request.failure()?.errorText}` }) });

    // Exercise the page: reload + tab switch + filter dialog
    await setup.page.reload();
    await setup.page.locator('.body-section').first().waitFor({ state: 'visible' });
    await setup.page.waitForLoadState('networkidle').catch(() => { });
    await setup.page.waitForTimeout(3000);

    await setup.thisPageFunctions.switchTab(setup.thisPageFilter.BoldBITab);
    await setup.thisPageFunctions.switchTab(setup.thisPageFilter.SyncfusionTab);

    await setup.thisPageFunctions.openFiltersDialog();
    await setup.thisPageFunctions.closeFiltersDialog();

    console.log('consoleIssues:', consoleIssues);
    console.log('exceptionsIssues:', exceptionsIssues);
    console.log('failedRequestIssues:', failedRequestIssues);

    expect(consoleIssues.length, 'No console errors expected').toBe(0);
    expect(exceptionsIssues.length, 'No JS exceptions expected').toBe(0);
    expect(failedRequestIssues.length, 'No failed network requests expected').toBe(0);
});
