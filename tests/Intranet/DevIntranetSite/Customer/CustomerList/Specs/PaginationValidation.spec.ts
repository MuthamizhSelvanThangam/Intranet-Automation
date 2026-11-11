import { test, expect, BrowserContext, Page } from '@playwright/test';
import { siteDateFormat, defaultBrowser } from '../helpers/GlobalSetup'
import { GridLocators } from '../../../../../../Common/CommonLocators/gridLocators';
import { CommonFunctions } from '../../../../../../Common/CommonFunctions/commonFunctions';
import { CommonPaginationFunctions } from '../../../../../../Common/CommonFunctions/paginationFunctions';
import { CommonPaginationLocators } from '../../../../../../Common/CommonLocators/paginationLocators';
import { ThisPageFilter } from '../helpers/Filter';
import { Tab } from '../helpers/Tab';
import { Functions } from '../Utils/functions';
import { site} from '../Utils/weblink'
import { error } from 'node:console';

let browser: BrowserContext;
let page: Page;
let table: GridLocators;
let thisPageFilter: ThisPageFilter;
let tab: Tab;
let moreLocators: CommonFunctions;
let functions: Functions;
let commonPaginationFunctions: CommonPaginationFunctions;
let commonPaginationLocators: CommonPaginationLocators;

test.beforeAll(async () => {

    ({ browser,page,table,thisPageFilter,tab,moreLocators,functions,commonPaginationFunctions,commonPaginationLocators} = await defaultBrowser());
    await page.goto(site.Dev_CustomerList_TenantList);
    await page.locator('.body-section').first().waitFor({ state: 'visible' });
    await page.waitForLoadState('networkidle').catch(() => { });
    await page.waitForTimeout(5000);
});



test.afterEach(async () => {


    const isAllTab = await page.locator('.e-active').getByText('All').isVisible();

        if (!isAllTab) {
            await functions.clickAndWait(tab.AllTab);
            await functions.waitForProcessing();
        }

    const isFirstPage = await page.locator('.e-currentitem').first().getByText('1').isVisible();

        if (!isFirstPage) {
            await functions.navigateToFirstPage();
        }

});


test.afterAll(async () => {
    await page.close();
    await browser.close();
});





// ============================================================================
// TYPE 4 — PAGINATION VALIDATION
// Forward walk → last page → backward walk → counters → total → empty state
// ============================================================================

test('TC_Verify_Bottom_Pagination_Next_Previous_And_Count', async ({ }) => {

    test.setTimeout(2000000);

    // Narrow the dataset so the walk stays fast
    await thisPageFilter.setCustomRange('1/1/2026 - 1/31/2026');


    let actualStartFrom = Number(await commonPaginationLocators.startFrom.innerText());
    let actualEndAt = Number(await commonPaginationLocators.endAt.innerText());
    let actualTotalNoOfItem = Number(await commonPaginationLocators.totalNoOfItem.innerText());
    let actualCurrentPage = Number(await commonPaginationLocators.currentPage.innerText());

    let expectedStartFrom = 1;
    let expectedEndAt = 0;
    let expectedCurrentPage = 1;
    let expectedTotalNoOfItem = 0;

    // Forward Pagination Validation
    while (true) {

        const currentPageRowCount = await table.rowCells1.count();

        expectedTotalNoOfItem += currentPageRowCount;
        expectedEndAt += currentPageRowCount;

        actualStartFrom = Number(await commonPaginationLocators.startFrom.innerText());
        actualEndAt = Number(await commonPaginationLocators.endAt.innerText());
        actualCurrentPage = Number(await commonPaginationLocators.currentPage.innerText());

        console.log(`Page ${actualCurrentPage} | Expected: ${expectedStartFrom}-${expectedEndAt} | Actual: ${actualStartFrom}-${actualEndAt}`);

        expect(actualStartFrom).toBe(expectedStartFrom);
        expect(actualEndAt).toBe(expectedEndAt);
        expect(actualCurrentPage).toBe(expectedCurrentPage);

        const isNextPageDisabled = await commonPaginationLocators.IsNextPageDisabled.isVisible();

        if (isNextPageDisabled) {

            expect(actualEndAt).toBe(actualTotalNoOfItem);

            break;
        }

        await functions.clickAndWait(commonPaginationLocators.goToNextPageBtn);

        await functions.waitForProcessing();

        expectedCurrentPage++;
        expectedStartFrom += 50;
    }

    // Validate total records
    expect(actualTotalNoOfItem).toBe(expectedTotalNoOfItem);


    // Backward Pagination Validation
    const lastPageReached = expectedCurrentPage;

    while (true) {

        const currentPageRowCount = await table.rowCells1.count();

        expectedEndAt -= currentPageRowCount;
        expectedStartFrom -= currentPageRowCount;

        actualStartFrom = Number(await commonPaginationLocators.startFrom.innerText());
        actualEndAt = Number(await commonPaginationLocators.endAt.innerText());
        actualCurrentPage = Number(await commonPaginationLocators.currentPage.innerText());

        console.log(`Backward — Page ${actualCurrentPage} | Expected: ${expectedStartFrom}-${expectedEndAt} | Actual: ${actualStartFrom}-${actualEndAt}`);

        expect(actualStartFrom).toBe(expectedStartFrom);
        expect(actualEndAt).toBe(expectedEndAt);
        expect(actualCurrentPage).toBe(expectedCurrentPage);

        const isPrevPageDisabled = await commonPaginationLocators.IsPreviousPageDisabled.isVisible();

        if (isPrevPageDisabled) {
            break;
        }

        await functions.clickAndWait(commonPaginationLocators.goToPreviousPageBtn);

        await functions.waitForProcessing();

        expectedCurrentPage--;
    }

    // After walking back we must be on page 1
    expect(actualCurrentPage).toBe(1);
    expect(lastPageReached).toBeGreaterThanOrEqual(1);

});





test('TC_Verify_First_Last_Pagination_Buttons', async ({ }) => {

    // Jump to the LAST page
    await commonPaginationFunctions.navigateToLastPage();
    await functions.waitForProcessing();

    let actualCurrentPage = Number(await commonPaginationLocators.currentPage.innerText());
    let actualEndAt = Number(await commonPaginationLocators.endAt.innerText());
    const actualTotal = Number(await commonPaginationLocators.totalNoOfItem.innerText());

    console.log(`Last page: ${actualCurrentPage} | end: ${actualEndAt} | total: ${actualTotal}`);

    // On the last page the end counter must equal the total
    expect(actualEndAt).toBe(actualTotal);

    // Jump back to the FIRST page
    await functions.navigateToFirstPage();
    await functions.waitForProcessing();

    actualCurrentPage = Number(await commonPaginationLocators.currentPage.innerText());
    let actualStartFrom = Number(await commonPaginationLocators.startFrom.innerText());
    actualEndAt = Number(await commonPaginationLocators.endAt.innerText());

    console.log(`First page: ${actualCurrentPage} | start: ${actualStartFrom} | end: ${actualEndAt}`);

    expect(actualCurrentPage).toBe(1);
    expect(actualStartFrom).toBe(1);

    // On page 1: end = rows on this page (never exceeds page size)
    const firstPageRows = await table.rowCells1.count();
    expect(actualEndAt).toBe(firstPageRows);

});





test('TC_Verify_Pagination_After_Filter', async ({ }) => {

    const nthFilter = 3;            // Login Type
    const ColumnNo = 9;

    // Baseline row count (All tab, unfiltered)
    const baseline: string[] = [];
    await functions.dataContainsInColumn(ColumnNo, baseline);

    // Apply a real filter option
    const options = (await functions.fetchFilterOptions(nthFilter)).slice(1);
    expect(options.length, 'Login Type filter must offer options').toBeGreaterThan(0);

    const option = options[0];
    await functions.applyDropdownFilter(nthFilter, option);

    // Expected rows for this option
    const expectedCount = baseline.filter(value => value === option).length;
    const filteredRows: string[] = [];
    await functions.dataContainsInColumn(ColumnNo, filteredRows);

    console.log(`Filter "${option}" | expected ${expectedCount} | got ${filteredRows.length}`);

    // Counters must reflect the FILTERED subset only
    const totalAfterFilter = Number(await commonPaginationLocators.totalNoOfItem.innerText());
    expect(totalAfterFilter).toBe(filteredRows.length);
    expect(totalAfterFilter).toBe(expectedCount);

    // Reset filter
    await functions.clickAndWait(thisPageFilter.filterResetbtn);
    await functions.waitForProcessing();

});





test('TC_Verify_Pagination_PageSize_Max_50', async ({ }) => {

    await functions.navigateToFirstPage();
    await functions.waitForProcessing();

    // Walk forward while pages are full — each page must hold <= 50 rows
    const total = Number(await commonPaginationLocators.totalNoOfItem.innerText());

    if (total > 50) {

        let guard = 0;

        while (guard < 20) {           // safety guard: never loop forever

            const currentPageRowCount = await table.rowCells1.count();

            console.log(`Page ${await commonPaginationLocators.currentPage.innerText()} rows: ${currentPageRowCount}`);

            expect(currentPageRowCount).toBeLessThanOrEqual(50);

            if (await commonPaginationLocators.IsNextPageDisabled.isVisible()) break;

            await functions.clickAndWait(commonPaginationLocators.goToNextPageBtn);
            await functions.waitForProcessing();

            guard++;
        }

    } else {

        // Single page — just validate the current page size
        const rows = await table.rowCells1.count();
        expect(rows).toBeLessThanOrEqual(50);

    }

});





test('TC_Verify_Pagination_Empty_Result', async ({ }) => {

    // Apply a Customer Id that cannot exist
    await thisPageFilter.CustomerIdFieldInput.fill('NONEXISTENT-ID-000000');
    await functions.clickAndWait(thisPageFilter.CustomerIdLoadbtn);
    await functions.waitForProcessing();

    // The grid must reach a clean empty state, not crash
    const rows = await table.rowCells1.count();
    console.log(`Empty-result rows: ${rows}`);

    expect(rows).toBe(0);

    const total = Number(await commonPaginationLocators.totalNoOfItem.innerText());
    expect(total).toBe(0);

    // Restore
    await functions.clickAndWait(thisPageFilter.CustomerIdClearbtn);
    await functions.waitForProcessing();

});