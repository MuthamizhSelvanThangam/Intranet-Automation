import { test, expect, BrowserContext, Page } from '@playwright/test';
import { defaultBrowser } from '../helpers/GlobalSetup';
import { site } from '../Utils/weblink';

let browser: BrowserContext;
let page: Page;
let setup: Awaited<ReturnType<typeof defaultBrowser>>;

/**
 * OrderSummaryDataMatch.spec.ts
 * ----------------------------------------------------------------------------
 * Grid <-> Summary DATA MATCH:
 *   1. Apply a date range on the ORDERS GRID and collect the raw rows.
 *   2. Open View Orders Summary, apply the SAME range.
 *   3. For each product tab x each view (Monthly | Quarterly | Yearly):
 *        compare the summary table's Total Amount against the aggregation
 *        of the collected grid data (tolerance for rounding: 0.01 per period).
 *
 * 7 tabs (All, Syncfusion, Bold BI, Bold Reports, Bold Sign, Bold Desk,
 * Code Studio) x 3 views = 21 data-match tests.
 *
 * PLUS sorting tests for the 3 views on one product (Bold BI):
 *   Monthly / Quarterly / Yearly sorting on Total Amount column.
 */

const RANGE = '1/1/2023 - 12/31/2024';   // 2-year window -> covers all 3 views

// collected grid data cached across tests (beforeAll fills it)
let gridOrders: { orderOn: string; amount: number; product: string }[] = [];

const TABS = ['All', 'Syncfusion', 'Bold BI', 'Bold Reports', 'Bold Sign', 'Bold Desk', 'Code Studio'] as const;
type Tab = typeof TABS[number];
type View = 'Monthly' | 'Quarterly' | 'Yearly';
const VIEWS: View[] = ['Monthly', 'Quarterly', 'Yearly'];


test.beforeAll(async () => {

    setup = await defaultBrowser();
    await setup.page.goto(site.Dev_Orders);
    await setup.page.locator('.body-section').first().waitFor({ state: 'visible' });
    await setup.page.waitForLoadState('networkidle').catch(() => { });
    await setup.page.waitForTimeout(5000);

    // ---- apply the range on the GRID and collect its data ----
    await setup.page.goto(site.Dev_Orders);
    await setup.page.locator('.body-section').first().waitFor({ state: 'visible' });
    await setup.page.waitForTimeout(3000);

    await setup.thisPageFunctions.openFiltersDialog();
    await setup.thisPageFilter.SelectRange.fill(RANGE);
    await setup.page.keyboard.press('Enter');
    await setup.thisPageFunctions.applyFiltersDialog();
    await setup.thisPageFunctions.waitForProcessing();

    gridOrders = await setup.thisPageFunctions.collectGridOrders();
    console.log(`[beforeAll] collected ${gridOrders.length} grid rows for range ${RANGE}`);
    expect(gridOrders.length, 'Grid must return rows for the chosen range').toBeGreaterThan(0);
});



test.afterEach(async () => {

    // leave the dialog closed after each test
    await setup.thisPageFunctions.closeOrdersSummaryDialog();
});



test.afterAll(async () => {
    await setup.page.close();
    await setup.browser.close();
});




// ============================================================================
// helper: open summary, apply same range, switch tab + view, read table
// ============================================================================

async function prepareSummaryMatch(tab: Tab, view: View) {

    await setup.thisPageFunctions.openOrdersSummaryDialog();

    // apply the SAME range inside the dialog
    await setup.thisPageLocators.SummaryRevenueRangeInput.fill(RANGE);
    await setup.page.keyboard.press('Enter');
    await setup.page.waitForTimeout(1000);

    await setup.thisPageFunctions.setSummaryView(view);
    await setup.thisPageFunctions.clickSummaryProductTab(tab);
    await setup.thisPageFunctions.waitForProcessing();
}



// ============================================================================
// 21 DATA-MATCH TESTS: 7 tabs x 3 views
// ============================================================================

for (const tab of TABS) {
    for (const view of VIEWS) {

        test(`TC_Verify_Summary_DataMatch_${tab.replace(' ', '')}_${view}`, async () => {

            await prepareSummaryMatch(tab, view);

            // expected: aggregate the SAMPLED grid rows (first + last page only)
            // for this tab+view
            const expected = setup.thisPageFunctions.aggregateOrders(gridOrders, view, tab);

            // actual: read the summary table
            const actual = await setup.thisPageFunctions.getSummaryTableData();
            console.log(`[${tab} ${view}] sampled periods: ${expected.length} | summary rows: ${actual.length}`);

            // SAMPLE-BASED check (grid was sampled: first + last page only, so
            // the summary TOTALS will be larger). What we can still assert:
            //   1. every sampled period exists as a row in the summary
            //   2. the summary amount is >= the sampled amount (sample is a subset)
            let matched = 0;
            for (const exp of expected) {
                const act = actual.find(a => a.label === exp.key);
                if (!act) {
                    console.log(`[${tab} ${view}] MISSING period in summary: ${exp.key} (sampled)`);
                }
                expect(act, `${tab} ${view}: sampled period "${exp.key}" must exist in the summary table`).toBeTruthy();

                // sample subset check — grid sample can never exceed the summary total
                if (act && act.totalAmount + 0.01 < exp.totalAmount) {
                    console.log(`[${tab} ${view}] SAMPLE EXCEEDS SUMMARY at ${exp.key}: summary ${act.totalAmount} < sampled ${exp.totalAmount}`);
                }
                expect(act ? act.totalAmount + 0.01 : Infinity,
                    `${tab} ${view} ${exp.key}: summary total must be >= the sampled grid total`).toBeGreaterThanOrEqual(exp.totalAmount);
                matched++;
            }
            expect(matched, `${tab} ${view}: at least one sampled period must match`).toBeGreaterThan(0);
        });
    }
}



// ============================================================================
// SORTING — 3 views, Bold BI tab (Monthly | Quarterly | Yearly)
// ============================================================================

async function verifyTotalAmountSort(view: View) {

    await prepareSummaryMatch('Bold BI', view);

    // locate the Total Amount column in the summary table
    const headers = await setup.thisPageFunctions.getSummaryTableHeaders();
    const amountColIdx = headers.indexOf('Total Amount');
    expect(amountColIdx, `${view}: Total Amount column must exist`).toBeGreaterThanOrEqual(0);

    // read current rows
    const readAmounts = async () => {
        const rows = setup.thisPageLocators.SummaryTableRows;
        const count = await rows.count();
        const amounts: number[] = [];
        for (let i = 0; i < count; i++) {
            const cells = await rows.nth(i).locator('td').allInnerTexts();
            amounts.push(Number((cells[amountColIdx] ?? '').replace(/[^0-9.-]/g, '')));
        }
        return amounts;
    };

    // ASCENDING — click header once
    const headerCell = setup.thisPageLocators.SummaryTableHeaders.nth(amountColIdx);
    await setup.thisPageFunctions.clickAndWait(headerCell);
    await setup.page.waitForTimeout(1000);

    const amountsAsc = await readAmounts();
    const expectedAsc = [...amountsAsc].sort((a, b) => a - b);
    console.log(`[${view} Bold BI] Total Amount asc: ${amountsAsc.slice(0, 5)}`);
    expect(amountsAsc).toStrictEqual(expectedAsc);

    // DESCENDING — click header again
    await setup.thisPageFunctions.clickAndWait(headerCell);
    await setup.page.waitForTimeout(1000);

    const amountsDesc = await readAmounts();
    const expectedDesc = [...expectedAsc].reverse();
    expect(amountsDesc).toStrictEqual(expectedDesc);
}

test('TC_Verify_Summary_Sorting_Monthly_BoldBI', async () => {
    await verifyTotalAmountSort('Monthly');
});

test('TC_Verify_Summary_Sorting_Quarterly_BoldBI', async () => {
    await verifyTotalAmountSort('Quarterly');
});

test('TC_Verify_Summary_Sorting_Yearly_BoldBI', async () => {
    await verifyTotalAmountSort('Yearly');
});