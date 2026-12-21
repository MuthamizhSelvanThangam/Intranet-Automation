import { test, expect, BrowserContext, Page, Locator } from '@playwright/test';
import { defaultBrowser } from '../helpers/GlobalSetup';
import { site } from '../Utils/weblink';

let browser: BrowserContext;
let page: Page;
let setup: Awaited<ReturnType<typeof defaultBrowser>>;

// Columns (1-based): 1 Order ID | 2 Amount | 3 Payment Received | 4 Amount Without Tax |
// 5 Cancelled/Returned Amt | 6 Order Status | 7 Payment Interval | 8 Product Type |
// 9 Order Type | 10 Order On (EST) | 11 Cancelled/Returned... | 12 Customer ID |
// 13 Customer Name | 14 Company | 15 Known Company | 16 Shipping Country |
// 17 License Type | 18 Is Renewal Order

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
// 1. MORE FILTER DIALOG — structure
// ============================================================================

test('TC_Verify_MoreFilter_Dialog_Opens_With_All_Nested_Filters', async ({ }) => {

    await setup.thisPageFunctions.openFiltersDialog();

    // Date range + Set Last Year checkbox + all 6 dropdown rows must exist
    expect(await setup.thisPageFilter.SelectRange.isVisible(), 'Ordered On range must be visible').toBe(true);
    expect(await setup.thisPageFilter.SetLastYearCheckbox.isVisible(), 'Set Last Year checkbox must be visible').toBe(true);
    for (let i = 0; i < 6; i++) {
        const visible = await setup.thisPageFilter.FilterPlaceholders.nth(i).isVisible().catch(() => false);
        expect(visible, `Filter row ${i + 1} of 6 must be visible`).toBe(true);
    }

    console.log('More Filter dialog shows all nested filters');

    await setup.thisPageFunctions.closeFiltersDialog();
});



test('TC_Verify_MoreFilter_Cancel_No_Changes', async ({ }) => {

    const before = await setup.thisPageFunctions.getGridRowCount();

    // Open the dialog, hover row 0 (Payment Interval) — the hover reveals the
    // clear icon in BoldBI's structure — then close with X. Nothing applied.
    await setup.thisPageFunctions.clickAndWait(setup.thisPageFilter.filterBtn);
    await setup.thisPageFunctions.hoverAndWait(setup.thisPageFilter.FilterPlaceholders.nth(0));
    await setup.thisPageFunctions.closeFiltersDialog();

    const after = await setup.thisPageFunctions.getGridRowCount();
    console.log(`Rows before: ${before} | after close-without-apply: ${after}`);
    expect(after, 'Closing the dialog without applying must not change the grid').toBe(before);
});



// ============================================================================
// 2. ORDERED ON — presets + date validation
// ============================================================================

test('TC_Verify_OrderedOn_Preset_Today', async ({ }) => {

    await setup.thisPageFunctions.openFiltersDialog();
    await setup.thisPageFunctions.applyOrderedOnPreset('Today');

    const rangeText = await setup.thisPageFunctions.getOrderedOnRange();
    console.log(`Ordered On after Today preset: ${rangeText}`);

    // Range must contain today's date
    const today = new Date();
    const mmdd = `${today.getMonth() + 1}/${today.getDate()}`;
    expect(rangeText, `Range must contain today (${mmdd})`).toContain(mmdd);

    await setup.thisPageFunctions.applyFiltersDialog();   // Apply button commits
    await setup.thisPageFunctions.waitForProcessing();
});



test('TC_Verify_OrderedOn_Preset_Last3Days', async ({ }) => {

    await setup.thisPageFunctions.openFiltersDialog();
    await setup.thisPageFunctions.applyOrderedOnPreset('Last 3 Days');

    const rangeText = await setup.thisPageFunctions.getOrderedOnRange();
    console.log(`Ordered On after Last 3 Days: ${rangeText}`);
    expect(rangeText).toContain('-');

    await setup.thisPageFunctions.applyFiltersDialog();   // Apply button commits

    // Every visible Order On (EST) value must be a valid date
    const orderOnValues = await setup.thisPageFunctions.getColumnValues(10);
    for (const v of orderOnValues) {
        const d = new Date(v);
        expect(isNaN(d.getTime()), `Invalid date in Order On column: ${v}`).toBe(false);
    }
});



// ============================================================================
// 3. SET LAST YEAR CHECKBOX — each click shifts range back by 1 year
// ============================================================================

test('TC_Verify_SetLastYear_Shifts_Range_Back_One_Year_Per_Click', async ({ }) => {

    await setup.thisPageFunctions.openFiltersDialog();
    await setup.thisPageFunctions.applyOrderedOnPreset('Last Month');

    const rangeBefore = await setup.thisPageFunctions.getOrderedOnRange();
    console.log(`Range before Set Last Year: ${rangeBefore}`);

    const parse = (text: string) => {
        const m = text.match(/(\d{1,2}\/\d{1,2}\/\d{4})\s*-\s*(\d{1,2}\/\d{1,2}\/\d{4})/);
        return m ? { start: new Date(m[1]), end: new Date(m[2]) } : null;
    };
    const before = parse(rangeBefore);
    expect(before, `Range text must be parseable: "${rangeBefore}"`).not.toBeNull();

    // Click "Set Last Year" ONCE -> both dates minus 1 year
    await setup.thisPageFunctions.setSetLastYear(true);

    const rangeAfterOne = await setup.thisPageFunctions.getOrderedOnRange();
    const afterOne = parse(rangeAfterOne);
    expect(afterOne, `Range after click must be parseable: "${rangeAfterOne}"`).not.toBeNull();

    console.log(`Range after 1 click: ${rangeAfterOne}`);
    expect(afterOne!.start.getFullYear()).toBe(before!.start.getFullYear() - 1);
    expect(afterOne!.end.getFullYear()).toBe(before!.end.getFullYear() - 1);
    expect(afterOne!.start.getMonth()).toBe(before!.start.getMonth());
    expect(afterOne!.end.getMonth()).toBe(before!.end.getMonth());
    expect(afterOne!.start.getDate()).toBe(before!.start.getDate());
    expect(afterOne!.end.getDate()).toBe(before!.end.getDate());

    // One more click cycle -> two years back total
    await setup.thisPageFunctions.setSetLastYear(false);
    await setup.thisPageFunctions.setSetLastYear(true);

    const rangeAfterTwo = await setup.thisPageFunctions.getOrderedOnRange();
    const afterTwo = parse(rangeAfterTwo);
    expect(afterTwo, `Range after 2nd click must be parseable: "${rangeAfterTwo}"`).not.toBeNull();

    console.log(`Range after 2 clicks: ${rangeAfterTwo}`);
    expect(afterTwo!.start.getFullYear()).toBe(before!.start.getFullYear() - 2);
    expect(afterTwo!.end.getFullYear()).toBe(before!.end.getFullYear() - 2);

    await setup.thisPageFunctions.applyFiltersDialog();   // Apply button commits
});



// ============================================================================
// 4. SINGLE-SELECT DROPDOWNS — FULL OPTION SWEEP (BoldBI Tenants logic)
//    For EVERY option: capture full dataset -> navigate to first page ->
//    calculate expected count -> apply the filter (applyDropdownFilter) ->
//    verify every row's column value equals the option AND row count matches.
//
//    nth index -> dropdown -> grid column:
//      0 Payment Interval -> 7 | 1 Product Type -> 8 | 2 Order Type -> 9
//      3 License Type      -> 17 | 4 Order Status -> 6
//      5 Purchase Type     -> 18 (Primary->No, Renewal->Yes)
// ============================================================================





test('TC_Verify_PaymentInterval_Dropdown_Filter', async ({ }) => {

    const results = await setup.thisPageFunctions.validateDropdownEveryOption(0, 'Payment Interval', 7);
    console.table(results);
    expect(results.length, 'Payment Interval must list options').toBeGreaterThan(0);

});



test('TC_Verify_ProductType_Dropdown_Filter', async ({ }) => {
    const results = await setup.thisPageFunctions.validateDropdownEveryOption(1, 'Product Type', 8);
    console.table(results);
    expect(results.length, 'Product Type must list options').toBeGreaterThan(0);

});



test('TC_Verify_OrderType_Dropdown_Filter', async ({ }) => {

    const results = await setup.thisPageFunctions.validateDropdownEveryOption(2, 'Order Type', 9);
    console.table(results);
    expect(results.length, 'Order Type must list options').toBeGreaterThan(0);
});



test('TC_Verify_LicenseType_Dropdown_Filter', async ({ }) => {

    const results = await setup.thisPageFunctions.validateDropdownEveryOption(3, 'License Type', 17);
    console.table(results);
    expect(results.length, 'License Type must list options').toBeGreaterThan(0);
});



test('TC_Verify_OrderStatus_Dropdown_Filter', async ({ }) => {

    const results = await setup.thisPageFunctions.validateDropdownEveryOption(4, 'Order Status', 6);
    console.table(results);
    expect(results.length, 'Order Status must list options').toBeGreaterThan(0);
});



test('TC_Verify_PurchaseType_Dropdown_Filter', async ({ }) => {
    // Purchase Type maps: option "Primary" -> col 18 shows "No",
    //                      option "Renewal" -> col 18 shows "Yes"
    const results = await setup.thisPageFunctions.validateDropdownEveryOption(5, 'Purchase Type', 18);
    console.table(results);
    expect(results.length, 'Purchase Type must list options').toBeGreaterThan(0);
});



// ============================================================================
// 5. SUMMARY CARDS — Net Amount formula
//    Net Amount = Total Amount - (Negative + Cancelled + Returned + Failure)
// ============================================================================

test('TC_Verify_SummaryCards_NetAmount_Formula', async ({ }) => {

    const total = await setup.thisPageFunctions.getSummaryCardValue(setup.thisPageLocators.CardTotalPositiveAmount);
    const net = await setup.thisPageFunctions.getSummaryCardValue(setup.thisPageLocators.CardNNetAmount_Revenue);
    const paymentReceived = await setup.thisPageFunctions.getSummaryCardValue(setup.thisPageLocators.CardPaymentReceived);
    const negative = await setup.thisPageFunctions.getSummaryCardValue(setup.thisPageLocators.CardNegativeAmount);
    const cancelled = await setup.thisPageFunctions.getSummaryCardValue(setup.thisPageLocators.CardCancelledAmount);
    const returned = await setup.thisPageFunctions.getSummaryCardValue(setup.thisPageLocators.CardReturnedAmount);
    const failure = await setup.thisPageFunctions.getSummaryCardValue(setup.thisPageLocators.CardFailureAmount);

    console.log(`Total: ${total} | Net: ${net} | PaymentReceived: ${paymentReceived} | Neg: ${negative} | Canc: ${cancelled} | Ret: ${returned} | Fail: ${failure}`);

    // Net Amount = Total - (Negative + Cancelled + Returned + Failure)
    const expectedNet = total - (negative + cancelled + returned + failure);
    expect(Math.abs(net - expectedNet), `Net Amount mismatch: ${net} vs expected ${expectedNet}`).toBeLessThan(0.01);
});



test('TC_Verify_SummaryCards_All_Seven_Displayed', async ({ }) => {

    const cards: [string, Locator][] = [
        ['Total Positive Orders', setup.thisPageLocators.CardTotalPositiveAmount],
        ['Net Amount/Revenue', setup.thisPageLocators.CardNNetAmount_Revenue],
        ['Payment Received', setup.thisPageLocators.CardPaymentReceived],
        ['Negative Amount', setup.thisPageLocators.CardNegativeAmount],
        ['Cancelled Amount', setup.thisPageLocators.CardCancelledAmount],
        ['Returned Amount', setup.thisPageLocators.CardReturnedAmount],
        ['Failure Amount', setup.thisPageLocators.CardFailureAmount],
    ];

    for (const [name, card] of cards) {
        const visible = await card.isVisible();
        expect(visible, `${name} card must be displayed`).toBe(true);
        const value = await setup.thisPageFunctions.getSummaryCardValue(card);
        expect(value, `${name} must show a numeric value`).not.toBeNaN();
        console.log(`${name}: ${value}`);
    }
});
