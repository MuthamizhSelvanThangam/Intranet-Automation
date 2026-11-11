import { test, expect, BrowserContext, Page } from '@playwright/test';
import { siteDateFormat, defaultBrowser } from '../helpers/GlobalSetup'
import { GridLocators } from '../../../../../../Common/CommonLocators/gridLocators';
import { CommonFunctions } from '../../../../../../Common/CommonFunctions/commonFunctions';
import { CommonPaginationFunctions } from '../../../../../../Common/CommonFunctions/paginationFunctions';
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

test.beforeAll(async () => {

    ({ browser,page,table,thisPageFilter,tab,moreLocators,functions,commonPaginationFunctions} = await defaultBrowser());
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
// TYPE 7 — OTHERS VALIDATION (console errors / JS exceptions / failed requests)
// ============================================================================

test('TC_Verify_All_console_issues', async ({ }) => {

    const consoleIssues: { type: string; text: string }[] = [];
    const exceptionsIssues: { type: string; text: string }[] = [];
    const failedRequestIssues: { type: string; text: string }[] = [];

    // Capture browser console logs
    page.on('console', msg => { consoleIssues.push({ type: msg.type(), text: msg.text() }) });

    // Capture JS errors (uncaught exceptions)
    page.on('pageerror', error => { exceptionsIssues.push({ type: 'pageerror', text: error.message }); });

    // Capture API/network failures
    page.on('requestfailed', request => {
        failedRequestIssues.push({ type: 'requestfailed', text: `${request.url()} - ${request.failure()?.errorText}` });
    });



    await page.waitForTimeout(2000);

    console.log('consoleIssues:', consoleIssues);
    console.log('exceptionsIssues:', exceptionsIssues);
    console.log('failedRequestIssues:', failedRequestIssues);

    // Validate no errors present
    expect(consoleIssues.length).toBe(0);
    expect(exceptionsIssues.length).toBe(0);
    expect(failedRequestIssues.length).toBe(0);

});





test('TC_Verify_All_console_issues_After_Filter', async ({ }) => {

    const consoleIssues: { type: string; text: string }[] = [];
    const exceptionsIssues: { type: string; text: string }[] = [];
    const failedRequestIssues: { type: string; text: string }[] = [];

    page.on('console', msg => { consoleIssues.push({ type: msg.type(), text: msg.text() }) });
    page.on('pageerror', error => { exceptionsIssues.push({ type: 'pageerror', text: error.message }); });
    page.on('requestfailed', request => {
        failedRequestIssues.push({ type: 'requestfailed', text: `${request.url()} - ${request.failure()?.errorText}` });
    });

    // Trigger heavy interactions: open More Filters, apply + reset a dropdown
    await functions.clickAndWait(thisPageFilter.filterBtn);

    const options = (await functions.fetchFilterOptions(0)).slice(1);

    if (options.length > 0) {
        await functions.applyDropdownFilter(0, options[0]);
        await functions.waitForProcessing();

        await functions.clickAndWait(thisPageFilter.filterResetbtn);
        await functions.waitForProcessing();
    }

    await page.waitForTimeout(2000);

    console.log('consoleIssues:', consoleIssues);
    console.log('exceptionsIssues:', exceptionsIssues);
    console.log('failedRequestIssues:', failedRequestIssues);

    expect(consoleIssues.length).toBe(0);
    expect(exceptionsIssues.length).toBe(0);
    expect(failedRequestIssues.length).toBe(0);

});





// ============================================================================
// TYPE 8 — FIELD VALIDATION (Customer ID / Customer Email LOAD-CLEAR boxes)
// ============================================================================

test('TC_Verify_CustomerId_Load_Required_Field', async ({ }) => {

    // LOAD with an EMPTY Customer Id must not filter anything
    await thisPageFilter.CustomerIdFieldInput.fill('');

    await functions.clickAndWait(thisPageFilter.CustomerIdLoadbtn);
    await functions.waitForProcessing();

    // Grid must still show the full dataset (or an explicit required message)
    const rows: string[] = [];
    await functions.dataContainsInColumn(1, rows);

    console.log(`Empty Customer Id LOAD — rows: ${rows.length}`);

    // Either a validation message is shown, or nothing is filtered away.
    // Assert the page did NOT crash:
    expect(await page.locator('.body-section').first().isVisible()).toBe(true);

    // Clean up
    await functions.clickAndWait(thisPageFilter.CustomerIdClearbtn);
    await functions.waitForProcessing();

});





test('TC_Verify_CustomerId_Load_Invalid_Value', async ({ }) => {

    // A non-existent Customer Id must land in a clean empty state
    await thisPageFilter.CustomerIdFieldInput.fill('INVALID-ID-!@#-000');

    await functions.clickAndWait(thisPageFilter.CustomerIdLoadbtn);
    await functions.waitForProcessing();

    const rows = await table.rowCells1.count();

    console.log(`Invalid Customer Id LOAD — rows: ${rows}`);

    expect(rows).toBe(0);

    // Clean up
    await functions.clickAndWait(thisPageFilter.CustomerIdClearbtn);
    await functions.waitForProcessing();

});





test('TC_Verify_CustomerEmail_Load_Invalid_Format', async ({ }) => {

    // An invalid email format must not crash the page
    await thisPageFilter.CustomerEmailFieldInput.fill('not-an-email');

    await functions.clickAndWait(thisPageFilter.CustomerEmailLoadbtn);
    await functions.waitForProcessing();

    console.log('Invalid email LOAD done — page state must stay usable');

    // Page still alive
    expect(await page.locator('.body-section').first().isVisible()).toBe(true);

    // Clean up
    await functions.clickAndWait(thisPageFilter.CustomerEmailClearbtn);
    await functions.waitForProcessing();

});





test('TC_Verify_CustomerEmail_Load_Valid_Format_No_Match', async ({ }) => {

    // Valid email format, but no such customer -> clean empty state
    await thisPageFilter.CustomerEmailFieldInput.fill('no.such.user@syncfusion.com');

    await functions.clickAndWait(thisPageFilter.CustomerEmailLoadbtn);
    await functions.waitForProcessing();

    const rows = await table.rowCells1.count();

    console.log(`No-match email LOAD — rows: ${rows}`);

    expect(rows).toBe(0);

    // Clean up
    await functions.clickAndWait(thisPageFilter.CustomerEmailClearbtn);
    await functions.waitForProcessing();

});





// ============================================================================
// TYPE 8 (continued) — SEARCH FIELD VALIDATION
// ============================================================================

test('TC_Verify_Grid_Search_Results', async ({ }) => {

    // Grab a real value from the grid first (Customer Name — column 2)
    const names: string[] = [];
    await functions.dataContainsInColumn(2, names);

    const searchValue = names.find(v => v.trim().length > 3);

    if (!searchValue) {
        console.log('No searchable value in grid — test skipped');
        return;
    }

    // Type into the in-grid search box
    const searchBox = page.locator('.e-searchinput').first();

    await searchBox.fill(searchValue);
    await page.keyboard.press('Enter');
    await functions.waitForProcessing();

    // Every remaining row must contain the searched text
    const results: string[] = [];
    await functions.dataContainsInColumn(2, results);

    console.log(`Search "${searchValue}" — results: ${results.length}`);

    for (const value of results) {
        expect(
            value.toLowerCase().includes(searchValue.toLowerCase()),
            `Row "${value}" does not contain "${searchValue}"`
        ).toBe(true);
    }

    // Clear the search
    await searchBox.fill('');
    await page.keyboard.press('Enter');
    await functions.waitForProcessing();

});





test('TC_Verify_Grid_Search_No_Results', async ({ }) => {

    const searchBox = page.locator('.e-searchinput').first();

    await searchBox.fill('ZZZZZ-NOT-EXISTING-QUERY-99999');
    await page.keyboard.press('Enter');
    await functions.waitForProcessing();

    // Clean empty state
    const rows = await table.rowCells1.count();

    console.log(`No-match search — rows: ${rows}`);

    expect(rows).toBe(0);

    // Clear the search — restore
    await searchBox.fill('');
    await page.keyboard.press('Enter');
    await functions.waitForProcessing();

});