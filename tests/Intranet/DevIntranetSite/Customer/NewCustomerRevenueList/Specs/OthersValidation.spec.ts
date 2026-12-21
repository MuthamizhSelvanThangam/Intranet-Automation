import { test, expect } from '@playwright/test';
import * as XLSX from 'xlsx';
import { defaultBrowser } from '../helpers/GlobalSetup';
import { site } from '../Utils/weblink';
import { GRID_COLUMNS, GRID_HEADERS } from '../helpers/Other';
import { firstLine, parseMoney } from '../Utils/functions';

/**
 * Info, Refresh, grid search, duplicates, Excel export and browser-health checks on the
 * verification range 06/01/2020 - 01/31/2027.
 * NOT under test: the global Search box at the top right, Create Ticket, Exceptioless.
 */

let setup: Awaited<ReturnType<typeof defaultBrowser>>;

test.beforeAll(async () => {
    setup = await defaultBrowser();
    await setup.thisPageFunctions.openPage(site.Dev_NewCustomerRevenueList);
});

test.afterEach(async () => {
    await setup.thisPageFunctions.restoreState();
});

test.afterAll(async () => {
    await setup.page.close();
    await setup.browser.close();
});


// ============================================================================
// INFO + REFRESH
// ============================================================================

test('TC_Verify_Info_Opens_And_Shows_Content', async () => {

    await setup.thisPageFunctions.clickAndWait(setup.thisPageLocators.InfoBtn);

    const dialog = setup.thisPageLocators.infoDialog;
    await expect(dialog, 'Info must open a dialog / popover').toBeVisible();
    expect(String(await dialog.innerText()).trim().length, 'Info must display content').toBeGreaterThan(0);

    const close = setup.page.locator('.e-dlg-content:visible .e-icon-dlg-close, .e-dialog:visible .e-dlg-closeicon-btn').first();
    if (await close.isVisible().catch(() => false)) {
        await close.click();
    } else {
        await setup.page.keyboard.press('Escape');
    }
    await setup.page.waitForTimeout(500);

    expect(await setup.thisPageFunctions.getRecordTotal(), 'Grid intact after Info').toBeGreaterThan(0);
});


test('TC_Verify_Refresh_Keeps_Grid_And_Total_Intact', async () => {

    const before = await setup.thisPageFunctions.getRecordTotal();

    await setup.thisPageFunctions.clickAndWait(setup.thisPageLocators.RefreshBtn);
    await setup.thisPageFunctions.waitGridReady();

    expect(await setup.thisPageFunctions.getRecordTotal()).toBe(before);
    expect(await setup.thisPageLocators.gridRows.count()).toBeGreaterThan(0);
});


// ============================================================================
// GRID SEARCH
// ============================================================================

test('TC_Verify_Grid_Search_By_Customer_Name', async () => {

    const baseline = await setup.thisPageFunctions.getRecordTotal();
    const term = firstLine((await setup.thisPageFunctions.collectColumn(GRID_COLUMNS.CustomerName))[0]);

    await setup.thisPageFunctions.gridSearch(term);

    const total = await setup.thisPageFunctions.getRecordTotal();
    console.log(`Search "${term}": ${total} of ${baseline}`);
    expect(total).toBeGreaterThan(0);
    expect(total).toBeLessThanOrEqual(baseline);

    const rows = await setup.thisPageFunctions.collectRows();
    rows.forEach((row, i) => expect(row.toLowerCase(), `Row ${i + 1} must contain "${term}"`).toContain(term.toLowerCase()));
});


test('TC_Verify_Grid_Search_By_Order_Id', async () => {

    const term = firstLine((await setup.thisPageFunctions.collectColumn(GRID_COLUMNS.OrderId))[0]);

    await setup.thisPageFunctions.gridSearch(term);

    expect(await setup.thisPageFunctions.getRecordTotal()).toBeGreaterThan(0);
    const orderIds = (await setup.thisPageFunctions.collectColumn(GRID_COLUMNS.OrderId)).map(firstLine);
    orderIds.forEach(id => expect(id).toContain(term));
});


test('TC_Verify_Grid_Search_Is_Case_Insensitive', async () => {

    const term = firstLine((await setup.thisPageFunctions.collectColumn(GRID_COLUMNS.CustomerName))[0]);

    await setup.thisPageFunctions.gridSearch(term.toLowerCase());
    const lower = await setup.thisPageFunctions.getRecordTotal();

    await setup.thisPageFunctions.gridSearch(term.toUpperCase());
    const upper = await setup.thisPageFunctions.getRecordTotal();

    expect(lower).toBeGreaterThan(0);
    expect(upper).toBe(lower);
});


test('TC_Verify_Grid_Search_Without_Match_Shows_Empty_State', async () => {

    await setup.thisPageFunctions.gridSearch('zzzz-no-such-record-9999');

    expect(await setup.thisPageFunctions.getRecordTotal()).toBe(0);
    await expect(setup.thisPageLocators.isNoRecord).toBeVisible();
});


test('TC_Verify_Clearing_Grid_Search_Restores_All_Records', async () => {

    const baseline = await setup.thisPageFunctions.getRecordTotal();

    await setup.thisPageFunctions.gridSearch(firstLine((await setup.thisPageFunctions.collectColumn(GRID_COLUMNS.CustomerName))[0]));
    await setup.thisPageFunctions.clearGridSearch();

    expect(await setup.thisPageFunctions.getRecordTotal()).toBe(baseline);
});


// ============================================================================
// DUPLICATES
// ============================================================================

test('TC_Verify_NoDuplicateRowsAcrossPages', async () => {

    const rows = (await setup.thisPageFunctions.collectRows()).map(r => r.replace(/\s+/g, ' ').trim());

    console.log(`Total: ${rows.length} / Unique: ${new Set(rows).size}`);
    expect(new Set(rows).size).toBe(rows.length);
});


// ============================================================================
// EXCEL EXPORT
// ============================================================================

test('TC_Verify_Excel_Export_Downloads_File', async () => {

    const [download] = await Promise.all([
        setup.page.waitForEvent('download', { timeout: 60000 }),
        setup.thisPageFunctions.clickAndWait(setup.thisPageLocators.excelExportBtn),
    ]);

    console.log(`Excel Export downloaded: ${download.suggestedFilename()}`);
    expect(download.suggestedFilename()).toMatch(/\.(xlsx|xls)$/i);
    expect(await download.path(), 'Downloaded file must exist on disk').toBeTruthy();
});


test('TC_Verify_Excel_Export_Matches_Grid_Data', async () => {

    const [download] = await Promise.all([
        setup.page.waitForEvent('download', { timeout: 60000 }),
        setup.thisPageFunctions.clickAndWait(setup.thisPageLocators.excelExportBtn),
    ]);

    const workbook = XLSX.readFile(String(await download.path()));
    const exported: Record<string, any>[] = XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]]);

    expect(exported.length, 'Exported row count must equal the grid total').toBe(await setup.thisPageFunctions.getRecordTotal());

    // TODO verify: export column names; matched case-insensitively against the grid headers.
    const keys = Object.keys(exported[0] ?? {});
    const column = (header: string) => keys.find(k => k.trim().toLowerCase() === header.toLowerCase());
    console.log(`Excel columns: ${keys.join(' | ')}`);

    for (const header of GRID_HEADERS.filter(h => h !== 'Activity')) {
        expect(column(header), `Excel is missing column "${header}"`).toBeTruthy();
    }

    const siteRows = await setup.thisPageFunctions.collectColumns([GRID_COLUMNS.CustomerName, GRID_COLUMNS.OrderId, GRID_COLUMNS.Amount]);

    const siteNames = siteRows.map(r => firstLine(r[0])).sort();
    const excelNames = exported.map(r => firstLine(String(r[column('Customer Name')!]))).sort();
    expect(excelNames, 'Customer Name').toEqual(siteNames);

    const siteOrderIds = siteRows.map(r => firstLine(r[1])).sort();
    const excelOrderIds = exported.map(r => String(r[column('Order Id')!]).trim()).sort();
    expect(excelOrderIds, 'Order Id').toEqual(siteOrderIds);

    const siteAmount = siteRows.reduce((s, r) => s + parseMoney(r[2]), 0);
    const excelAmount = exported.reduce((s, r) => s + parseMoney(String(r[column('Amount')!])), 0);
    expect(excelAmount, 'Amount total').toBeCloseTo(siteAmount, 2);
});


test('TC_Verify_Excel_Export_Respects_Fortune500_Filter', async () => {

    await setup.thisPageFunctions.setCheckbox(setup.thisPageFilter.fortune500Checkbox, true);
    const total = await setup.thisPageFunctions.getRecordTotal();

    const [download] = await Promise.all([
        setup.page.waitForEvent('download', { timeout: 60000 }),
        setup.thisPageFunctions.clickAndWait(setup.thisPageLocators.excelExportBtn),
    ]);

    const workbook = XLSX.readFile(String(await download.path()));
    expect(XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]]).length).toBe(total);
});


// ============================================================================
// BROWSER HEALTH
// ============================================================================

test('TC_Verify_No_Console_Errors_Exceptions_Or_Failed_Requests_On_Load', async () => {

    const consoleErrors: string[] = [];
    const exceptions: string[] = [];
    const failedRequests: string[] = [];

    const onConsole = (msg: { type(): string; text(): string }) => { if (msg.type() === 'error') consoleErrors.push(msg.text()); };
    const onPageError = (error: Error) => exceptions.push(error.message);
    const onRequestFailed = (request: { url(): string; failure(): { errorText: string } | null }) =>
        failedRequests.push(`${request.url()} - ${request.failure()?.errorText}`);

    setup.page.on('console', onConsole);
    setup.page.on('pageerror', onPageError);
    setup.page.on('requestfailed', onRequestFailed);

    // Listeners are attached before the reload so the page load itself is covered.
    await setup.page.reload();
    await setup.page.locator('.body-section').first().waitFor({ state: 'visible' });
    await setup.thisPageFunctions.waitGridReady();

    setup.page.off('console', onConsole);
    setup.page.off('pageerror', onPageError);
    setup.page.off('requestfailed', onRequestFailed);

    console.log('consoleErrors:', consoleErrors);
    console.log('exceptions:', exceptions);
    console.log('failedRequests:', failedRequests);

    expect(consoleErrors.length, 'Console errors').toBe(0);
    expect(exceptions.length, 'Uncaught exceptions').toBe(0);
    expect(failedRequests.length, 'Failed requests').toBe(0);
});
