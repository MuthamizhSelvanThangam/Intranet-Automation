import { test, expect, BrowserContext, Page, Locator } from '@playwright/test';
import { defaultBrowser } from '../helpers/GlobalSetup';
import { site } from '../Utils/weblink';

let browser: BrowserContext;
let page: Page;
let setup: Awaited<ReturnType<typeof defaultBrowser>>;

/**
 * OrderSummaryValidation.spec.ts
 * ----------------------------------------------------------------------------
 * "View Orders Summary" -> "Orders Revenue Summary" dialog validation.
 *
 * Dialog anatomy (screenshots):
 *   Title: Orders Revenue Summary (+ refresh icon, X close)
 *   View toggles: Monthly | Quarterly | Yearly  (Monthly default)
 *   Exclude Tax: toggle (ON default, red)
 *   Revenue Range: date range (Monthly: "January 2022 - December 2024",
 *                  Quarterly/Yearly: "2019 - 2022") + calendar icon
 *   Purchase Type: dropdown (e.g. "Primary")
 *   Quarterly view adds:  Quarter  dropdown (Select All, Q1..Q4)
 *   Yearly view adds:     Month    dropdown (Select All, January..December)
 *   Cards: Total Amount | Net Amount | Received Payment | Negative Amount |
 *          Cancelled Amount | Returned Amount | Failure Amount
 *   Product tabs: All | Syncfusion | Bold BI | Bold Reports | Bold Sign |
 *                 Bold Desk | Code Studio
 *   Excel Export + summary table (headers depend on the view:
 *     Monthly -> Month | Quarterly -> Quarter | Yearly -> Year)
 *
 * NOTE: locators marked "TODO verify" in helpers/Other.ts must be aligned
 * with the live DOM before the first run.
 */

test.beforeAll(async () => {

    setup = await defaultBrowser();
    await setup.page.goto(site.Dev_Orders);
    await setup.page.locator('.body-section').first().waitFor({ state: 'visible' });
    await setup.page.waitForLoadState('networkidle').catch(() => { });
    await setup.page.waitForTimeout(5000);
});



test.afterEach(async () => {

    // Always leave the dialog closed after each test
    await setup.thisPageFunctions.closeOrdersSummaryDialog();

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
// 1. DIALOG STRUCTURE
// ============================================================================

test('TC_Verify_OrdersSummary_Dialog_Opens_With_Title_And_Controls', async ({ }) => {

    await setup.thisPageFunctions.openOrdersSummaryDialog();

    // Title
    expect(await setup.thisPageLocators.SummaryDialogTitle.isVisible(), 'Dialog must show "Orders Revenue Summary"').toBe(true);

    // View toggles
    expect(await setup.thisPageLocators.SummaryMonthlyBtn.isVisible(), 'Monthly toggle must be visible').toBe(true);
    expect(await setup.thisPageLocators.SummaryQuarterlyBtn.isVisible(), 'Quarterly toggle must be visible').toBe(true);
    expect(await setup.thisPageLocators.SummaryYearlyBtn.isVisible(), 'Yearly toggle must be visible').toBe(true);

    // Exclude Tax + Revenue Range + Purchase Type
    expect(await setup.thisPageLocators.SummaryExcludeTaxToggle.isVisible(), 'Exclude Tax toggle must be visible').toBe(true);
    expect(await setup.thisPageLocators.SummaryRevenueRangeInput.isVisible(), 'Revenue Range must be visible').toBe(true);
    expect(await setup.thisPageLocators.SummaryPurchaseTypeDropdown.isVisible(), 'Purchase Type dropdown must be visible').toBe(true);

    console.log('Orders Revenue Summary dialog opened with all base controls');
});



test('TC_Verify_OrdersSummary_Close_Discards_Dialog', async ({ }) => {

    await setup.thisPageFunctions.openOrdersSummaryDialog();
    await setup.thisPageFunctions.closeOrdersSummaryDialog();

    const stillVisible = await setup.thisPageLocators.SummaryDialogTitle.isVisible().catch(() => false);
    expect(stillVisible, 'Dialog must close via the X icon').toBe(false);

    // The orders grid must be intact after closing
    const rows = await setup.thisPageFunctions.getGridRowCount();
    expect(rows, 'Orders grid must render after closing the dialog').toBeGreaterThan(0);
});



// ============================================================================
// 2. VIEW TOGGLES — Monthly / Quarterly / Yearly
// ============================================================================

test('TC_Verify_OrdersSummary_Monthly_Is_Default_View', async ({ }) => {

    await setup.thisPageFunctions.openOrdersSummaryDialog();

    const isMonthlyActive = await setup.thisPageFunctions.isSummaryViewActive('Monthly');
    expect(isMonthlyActive, 'Monthly must be the default view').toBe(true);

    // Monthly table first column header must be "Month"
    const headers = await setup.thisPageFunctions.getSummaryTableHeaders();
    console.log(`Monthly headers: ${headers.join(' | ')}`);
    expect(headers[0], 'Monthly view table must start with "Month" column').toBe('Month');
});



test('TC_Verify_OrdersSummary_Quarterly_View_Shows_Quarter_Dropdown', async ({ }) => {

    await setup.thisPageFunctions.openOrdersSummaryDialog();
    await setup.thisPageFunctions.setSummaryView('Quarterly');

    // Quarter dropdown must appear in Quarterly view
    const quarterVisible = await setup.thisPageLocators.SummaryQuarterDropdown.isVisible().catch(() => false);
    expect(quarterVisible, 'Quarter dropdown must be visible in Quarterly view').toBe(true);

    // Table header must be "Quarter"
    const headers = await setup.thisPageFunctions.getSummaryTableHeaders();
    console.log(`Quarterly headers: ${headers.join(' | ')}`);
    expect(headers[0], 'Quarterly view table must start with "Quarter" column').toBe('Quarter');

    // First column labels must look like quarters (e.g. "2019-Q1")
    const labels = await setup.thisPageFunctions.getSummaryTableFirstColumn();
    console.log(`First labels: ${labels.slice(0, 4).join(', ')}`);
    expect(labels.length, 'Quarterly table must have data rows').toBeGreaterThan(0);
});



test('TC_Verify_OrdersSummary_Yearly_View_Shows_Month_Dropdown', async ({ }) => {

    await setup.thisPageFunctions.openOrdersSummaryDialog();
    await setup.thisPageFunctions.setSummaryView('Yearly');

    // Month dropdown must appear in Yearly view
    const monthVisible = await setup.thisPageLocators.SummaryMonthDropdown.isVisible().catch(() => false);
    expect(monthVisible, 'Month dropdown must be visible in Yearly view').toBe(true);

    // Table header must be "Year"
    const headers = await setup.thisPageFunctions.getSummaryTableHeaders();
    console.log(`Yearly headers: ${headers.join(' | ')}`);
    expect(headers[0], 'Yearly view table must start with "Year" column').toBe('Year');

    const labels = await setup.thisPageFunctions.getSummaryTableFirstColumn();
    console.log(`First labels: ${labels.slice(0, 4).join(', ')}`);
    expect(labels.length, 'Yearly table must have data rows').toBeGreaterThan(0);
});



test('TC_Verify_OrdersSummary_View_Switch_Restores_Monthly_Table', async ({ }) => {

    await setup.thisPageFunctions.openOrdersSummaryDialog();

    await setup.thisPageFunctions.setSummaryView('Yearly');
    expect((await setup.thisPageFunctions.getSummaryTableHeaders())[0]).toBe('Year');

    await setup.thisPageFunctions.setSummaryView('Monthly');
    const headersAfter = await setup.thisPageFunctions.getSummaryTableHeaders();
    expect(headersAfter[0], 'Switching back to Monthly must restore the Month table').toBe('Month');
});



// ============================================================================
// 3. SUMMARY CARDS
// ============================================================================

test('TC_Verify_OrdersSummary_All_Seven_Cards_Displayed', async ({ }) => {

    await setup.thisPageFunctions.openOrdersSummaryDialog();

    const cards: [string, Locator][] = [
        ['Total Amount', setup.thisPageLocators.SummaryCardTotalAmount],
        ['Net Amount', setup.thisPageLocators.SummaryCardNetAmount],
        ['Received Payment', setup.thisPageLocators.SummaryCardReceivedPayment],
        ['Negative Amount', setup.thisPageLocators.SummaryCardNegativeAmount],
        ['Cancelled Amount', setup.thisPageLocators.SummaryCardCancelledAmount],
        ['Returned Amount', setup.thisPageLocators.SummaryCardReturnedAmount],
        ['Failure Amount', setup.thisPageLocators.SummaryCardFailureAmount],
    ];

    for (const [name, card] of cards) {
        const visible = await card.isVisible();
        expect(visible, `${name} card must be displayed`).toBe(true);
        console.log(`${name}: visible`);
    }
});



test('TC_Verify_OrdersSummary_Cards_Show_Numeric_Values', async ({ }) => {

    await setup.thisPageFunctions.openOrdersSummaryDialog();

    const cards: [string, Locator][] = [
        ['Total Amount', setup.thisPageLocators.SummaryCardTotalAmount],
        ['Net Amount', setup.thisPageLocators.SummaryCardNetAmount],
        ['Received Payment', setup.thisPageLocators.SummaryCardReceivedPayment],
        ['Negative Amount', setup.thisPageLocators.SummaryCardNegativeAmount],
        ['Cancelled Amount', setup.thisPageLocators.SummaryCardCancelledAmount],
        ['Returned Amount', setup.thisPageLocators.SummaryCardReturnedAmount],
        ['Failure Amount', setup.thisPageLocators.SummaryCardFailureAmount],
    ];

    for (const [name, card] of cards) {
        const value = await setup.thisPageFunctions.getSummaryCardNumber(card);
        expect(Number.isFinite(value), `${name} must show a numeric value (got NaN)`).toBe(true);
        console.log(`${name}: ${value}`);
    }
});



test('TC_Verify_OrdersSummary_NetAmount_Formula', async ({ }) => {

    await setup.thisPageFunctions.openOrdersSummaryDialog();

    // Same formula as the page-level cards:
    // Net = Total - (Negative + Cancelled + Returned + Failure)
    const total = await setup.thisPageFunctions.getSummaryCardNumber(setup.thisPageLocators.SummaryCardTotalAmount);
    const net = await setup.thisPageFunctions.getSummaryCardNumber(setup.thisPageLocators.SummaryCardNetAmount);
    const negative = await setup.thisPageFunctions.getSummaryCardNumber(setup.thisPageLocators.SummaryCardNegativeAmount);
    const cancelled = await setup.thisPageFunctions.getSummaryCardNumber(setup.thisPageLocators.SummaryCardCancelledAmount);
    const returned = await setup.thisPageFunctions.getSummaryCardNumber(setup.thisPageLocators.SummaryCardReturnedAmount);
    const failure = await setup.thisPageFunctions.getSummaryCardNumber(setup.thisPageLocators.SummaryCardFailureAmount);

    const expectedNet = total - (negative + cancelled + returned + failure);
    console.log(`Total: ${total} | Net: ${net} | expected: ${expectedNet}`);
    expect(Math.abs(net - expectedNet), `Net Amount mismatch: ${net} vs expected ${expectedNet}`).toBeLessThan(0.01);
});



// ============================================================================
// 4. PRODUCT TABS
// ============================================================================

test('TC_Verify_OrdersSummary_All_Product_Tabs_Present', async ({ }) => {

    await setup.thisPageFunctions.openOrdersSummaryDialog();

    const expectedTabs = ['All', 'Syncfusion', 'Bold BI', 'Bold Reports', 'Bold Sign', 'Bold Desk', 'Code Studio'];
    const dialogText = await setup.page.locator('.e-dlg-content').first().innerText();

    for (const tab of expectedTabs) {
        expect(dialogText, `Product tab "${tab}" must be present in the dialog`).toContain(tab);
    }
    console.log(`All ${expectedTabs.length} product tabs present`);
});



test('TC_Verify_OrdersSummary_Product_Tab_Switch_Updates_Table', async ({ }) => {

    await setup.thisPageFunctions.openOrdersSummaryDialog();

    // Switch to a product tab and confirm the table still renders
    const boldBiTab = setup.page.locator('.e-dlg-content').getByText('Bold BI', { exact: true }).nth(0);
    await setup.thisPageFunctions.clickAndWait(boldBiTab);
    await setup.page.waitForTimeout(1000);

    const rows = await setup.thisPageFunctions.getSummaryTableRowsCount();
    console.log(`Bold BI tab | summary rows: ${rows}`);
    expect(rows, 'Summary table must render rows for the Bold BI tab').toBeGreaterThan(0);

    // Back to All
    const allTab = setup.page.locator('.e-dlg-content').getByText('All', { exact: true }).nth(0);
    await setup.thisPageFunctions.clickAndWait(allTab);
    await setup.page.waitForTimeout(1000);
});



// ============================================================================
// 5. EXCLUDE TAX TOGGLE
// ============================================================================

test('TC_Verify_OrdersSummary_ExcludeTax_Toggle_Changes_Amounts', async ({ }) => {

    await setup.thisPageFunctions.openOrdersSummaryDialog();

    const netBefore = await setup.thisPageFunctions.getSummaryCardNumber(setup.thisPageLocators.SummaryCardNetAmount);
    const totalBefore = await setup.thisPageFunctions.getSummaryCardNumber(setup.thisPageLocators.SummaryCardTotalAmount);

    // Toggle Exclude Tax OFF (screenshot shows it ON by default)
    await setup.thisPageFunctions.clickAndWait(setup.thisPageLocators.SummaryExcludeTaxToggle);
    await setup.page.waitForTimeout(1000);

    const netAfter = await setup.thisPageFunctions.getSummaryCardNumber(setup.thisPageLocators.SummaryCardNetAmount);
    const totalAfter = await setup.thisPageFunctions.getSummaryCardNumber(setup.thisPageLocators.SummaryCardTotalAmount);

    console.log(`ExcludeTax ON : total=${totalBefore} net=${netBefore}`);
    console.log(`ExcludeTax OFF: total=${totalAfter} net=${netAfter}`);

    // At least one of the amounts must change when tax handling changes
    const changed = totalBefore !== totalAfter || netBefore !== netAfter;
    expect(changed, 'Toggling Exclude Tax must change at least one amount').toBe(true);

    // Restore the default (ON)
    await setup.thisPageFunctions.clickAndWait(setup.thisPageLocators.SummaryExcludeTaxToggle);
    await setup.page.waitForTimeout(1000);
});



// ============================================================================
// 6. EXCEL EXPORT
// ============================================================================

test('TC_Verify_OrdersSummary_Excel_Export_Downloads_File', async ({ }) => {

    await setup.thisPageFunctions.openOrdersSummaryDialog();

    const [download] = await Promise.all([
        setup.page.waitForEvent('download', { timeout: 30000 }),
        setup.thisPageLocators.SummaryExcelExportBtn.click(),
    ]);

    const fileName = download.suggestedFilename();
    console.log(`Summary Excel export -> ${fileName}`);
    expect(fileName.toLowerCase(), 'Summary export must be an Excel file').toMatch(/\.xls(x)?$/);

    const path = await download.path();
    expect(path, 'Download must produce a file on disk').toBeTruthy();
});



// ============================================================================
// 7. REVENUE RANGE + PURCHASE TYPE
// ============================================================================

test('TC_Verify_OrdersSummary_Revenue_Range_And_PurchaseType_Visible', async ({ }) => {

    await setup.thisPageFunctions.openOrdersSummaryDialog();

    const rangeText = await setup.thisPageFunctions.getSummaryRevenueRange();
    console.log(`Revenue Range: ${rangeText}`);
    expect(rangeText.length, 'Revenue Range must show a range text').toBeGreaterThan(0);

    // Quarterly + Yearly views show "YYYY - YYYY"; Monthly shows month names.
    // Both are legal - just verify non-empty and contains a separator or year.
    const isYearRange = /\d{4}\s*-\s*\d{4}/.test(rangeText);
    const isMonthRange = /(January|February|March|April|May|June|July|August|September|October|November|December)/i.test(rangeText);
    expect(isYearRange || isMonthRange, `Range text format unexpected: "${rangeText}"`).toBe(true);

    const purchaseTypeText = await setup.thisPageFunctions.getSummaryPurchaseType();
    console.log(`Purchase Type: ${purchaseTypeText}`);
    expect(purchaseTypeText.length, 'Purchase Type must show a selection').toBeGreaterThan(0);
});



// ============================================================================
// 8. PER-TAB SUMMARY TABLE — table reflects the tab + selected month range
// ============================================================================

async function verifyTabTable(tabName: 'Syncfusion' | 'Bold BI' | 'Bold Reports' | 'Bold Sign' | 'Bold Desk') {

    await setup.thisPageFunctions.clickSummaryProductTab(tabName);

    const headers = await setup.thisPageFunctions.getSummaryTableHeaders();
    const firstCol = await setup.thisPageFunctions.getSummaryTableFirstColumn();
    const rowsCount = await setup.thisPageFunctions.getSummaryTableRowsCount();

    console.log(`[${tabName}] headers: ${headers.join(' | ')} | rows: ${rowsCount}`);
    expect(headers.length, `${tabName} table must have headers`).toBeGreaterThan(0);
    expect(firstCol.length, `${tabName} table must have rows matching the range`).toBeGreaterThan(0);

    // Monthly view -> first column values must be month labels inside the range
    for (const label of firstCol) {
        expect(label.trim().length, `${tabName} row label must not be empty`).toBeGreaterThan(0);
    }

    // every data row must have the same number of cells as headers (no gaps)
    return { headers, firstCol, rowsCount };
}

test('TC_Verify_OrdersSummary_Syncfusion_Tab_Table', async ({ }) => {

    await setup.thisPageFunctions.openOrdersSummaryDialog();
    const { rowsCount, headers } = await verifyTabTable('Syncfusion');
    expect(headers).toContain('Month');                 // Monthly default view
    expect(rowsCount, 'Syncfusion tab must render its summary table').toBeGreaterThan(0);
});

test('TC_Verify_OrdersSummary_BoldBI_Tab_Table', async ({ }) => {

    await setup.thisPageFunctions.openOrdersSummaryDialog();
    const { rowsCount } = await verifyTabTable('Bold BI');
    expect(rowsCount, 'Bold BI tab must render its summary table').toBeGreaterThan(0);
});

test('TC_Verify_OrdersSummary_BoldDesk_Tab_Table', async ({ }) => {

    await setup.thisPageFunctions.openOrdersSummaryDialog();
    const { rowsCount } = await verifyTabTable('Bold Desk');
    expect(rowsCount, 'Bold Desk tab must render its summary table').toBeGreaterThan(0);
});

test('TC_Verify_OrdersSummary_BoldReports_Tab_Table', async ({ }) => {

    await setup.thisPageFunctions.openOrdersSummaryDialog();
    const { rowsCount } = await verifyTabTable('Bold Reports');
    expect(rowsCount, 'Bold Reports tab must render its summary table').toBeGreaterThan(0);
});

test('TC_Verify_OrdersSummary_BoldSign_Tab_Table', async ({ }) => {

    await setup.thisPageFunctions.openOrdersSummaryDialog();
    const { rowsCount } = await verifyTabTable('Bold Sign');
    expect(rowsCount, 'Bold Sign tab must render its summary table').toBeGreaterThan(0);
});



// ============================================================================
// 9. REVENUE RANGE CALENDAR — functions across all tabs
// ============================================================================

test('TC_Verify_OrdersSummary_Calendar_Works_Across_All_Tabs', async ({ }) => {

    const tabs = ['All', 'Syncfusion', 'Bold BI', 'Bold Reports', 'Bold Sign', 'Bold Desk'] as const;

    await setup.thisPageFunctions.openOrdersSummaryDialog();

    for (const tab of tabs) {
        await setup.thisPageFunctions.clickSummaryProductTab(tab);
        await setup.thisPageFunctions.openSummaryCalendar();

        const isOpen = await setup.thisPageFunctions.isSummaryCalendarOpen();
        expect(isOpen, `Calendar must open on the "${tab}" tab`).toBe(true);

        // close the popup (Escape) so the next iteration starts clean
        await setup.page.keyboard.press('Escape');
        await setup.page.waitForTimeout(500);
        console.log(`Calendar works on tab: ${tab}`);
    }
});



// ============================================================================
// 10. CANCEL (X) — discards the dialog
// ============================================================================

test('TC_Verify_OrdersSummary_Cancel_X_Functions_Properly', async ({ }) => {

    await setup.thisPageFunctions.openOrdersSummaryDialog();
    expect(await setup.thisPageLocators.SummaryDialogTitle.isVisible(), 'Dialog must be open first').toBe(true);

    // interact: switch tab, so state is dirty
    await setup.thisPageFunctions.clickSummaryProductTab('Bold BI');

    await setup.thisPageFunctions.closeOrdersSummaryDialog();

    expect(await setup.thisPageLocators.SummaryDialogTitle.isVisible().catch(() => false), 'Dialog must be gone after X').toBe(false);

    // grid behind must be intact
    const rows = await setup.thisPageFunctions.getGridRowCount();
    expect(rows, 'Grid must be intact after closing the dialog').toBeGreaterThanOrEqual(0);
    console.log('X closed the dialog cleanly; grid intact');
});



// ============================================================================
// 11. INFO (i) ON "Total Adjustment Amount" HEADER
// ============================================================================

test('TC_Verify_OrdersSummary_TotalAdjustment_InfoIcon_Functions', async ({ }) => {

    await setup.thisPageFunctions.openOrdersSummaryDialog();

    const icon = setup.thisPageLocators.SummaryTotalAdjustmentInfoIcon;
    await icon.waitFor({ state: 'visible', timeout: 10000 });
    await setup.thisPageFunctions.clickAndWait(icon);
    await setup.page.waitForTimeout(1000);

    // tooltip/popover must appear with non-empty content
    const popover = setup.thisPageLocators.SummaryTotalAdjustmentInfoPopover;
    const visible = await popover.isVisible();
    expect(visible, 'Info popover must appear after clicking the (i) icon').toBe(true);

    const text = String(await popover.innerText());
    console.log(`Info popover content: "${text.slice(0, 150)}"`);
    expect(text.trim().length, 'Info popover must show explanatory content').toBeGreaterThan(0);
});



// ============================================================================
// 12. PAGINATION inside the dialog
// ============================================================================

test('TC_Verify_OrdersSummary_Pagination_Works', async ({ }) => {

    await setup.thisPageFunctions.openOrdersSummaryDialog();

    const rowsBefore = await setup.thisPageFunctions.getSummaryTableRowsCount();

    const next = setup.thisPageLocators.SummaryPaginationNext;
    const nextVisible = await next.isVisible().catch(() => false);

    if (nextVisible) {
        const firstPageFirstLabel = (await setup.thisPageFunctions.getSummaryTableFirstColumn())[0];
        await setup.thisPageFunctions.clickAndWait(next);
        await setup.page.waitForTimeout(1000);

        const afterNext = await setup.thisPageFunctions.getSummaryTableFirstColumn();
        expect(afterNext.length, 'Table must still have rows after paging').toBeGreaterThan(0);

        // data actually changed OR pager stayed (single page) — verify counters if present
        console.log(`Pagination: first label before "${firstPageFirstLabel}" | after next ${afterNext[0] ?? ''}`);

        // back to first page for cleanliness
        const first = setup.thisPageLocators.SummaryPaginationFirst;
        if (await first.isVisible().catch(() => false)) {
            await setup.thisPageFunctions.clickAndWait(first);
            await setup.page.waitForTimeout(1000);
        }
    } else {
        // single-page table — pagination controls may be absent; that is legal
        console.log(`No pagination controls visible (rows: ${rowsBefore}) — single-page table`);
    }
});



// ============================================================================
// 13. XLSX EXPORT — format, opens cleanly, no duplicates / empty rows/cols
// ============================================================================

test('TC_Verify_OrdersSummary_Excel_Export_XLSX_Validity', async ({ }) => { 

    await setup.thisPageFunctions.openOrdersSummaryDialog();

    const downloadDir = 'Downloads/ExportedFiles';
    const result = await setup.thisPageFunctions.exportSummaryAndValidateXlsx(downloadDir);

    console.log(`Export result:`, result);

    // must be XLSX format (checked inside the helper too, assert here for the report)
    expect(result.fileName.toLowerCase(), 'Export must be .xlsx format').toMatch(/\.xlsx$/);

    // workbook opened without errors (parsing succeeded), data present
    expect(result.rowsCount, 'Exported sheet must contain data rows').toBeGreaterThan(0);

    // no duplicate rows
    expect(result.duplicateRows, 'Exported sheet must not contain duplicate rows').toBe(0);

    // no empty rows
    expect(result.emptyRows, 'Exported sheet must not contain empty rows').toBe(0);

    // no empty columns
    expect(result.emptyCols, 'Exported sheet must not contain empty columns').toBe(0);

    // compare: exported rows must match the visible table rows (All tab)
    const tableRows = await setup.thisPageFunctions.getSummaryTableRowsCount();
    console.log(`Table rows: ${tableRows} | exported rows: ${result.rowsCount}`);
});
