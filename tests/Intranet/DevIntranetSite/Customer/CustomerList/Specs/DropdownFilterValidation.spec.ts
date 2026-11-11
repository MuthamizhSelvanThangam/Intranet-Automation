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
// TYPE 1 — DROPDOWN FILTER VALIDATION (More Filter dialog)
// Known Company Type (col 4) | Account Origin Type (col 10) | Login Type (col 9)
// ============================================================================

test('TC_Verify_KnownCompanyType_Dropdown_Filter_All_Tab', async ({ }) => {

    const nthFilter = 0;
    const ColumnNo = 4;

    const allRecords: string[] = [];

    // Get full dataset
    await functions.dataContainsInColumn(ColumnNo, allRecords);

    // Fetch dropdown values
    const options = (await functions.fetchFilterOptions(nthFilter)).slice(1);

    // Validate each dropdown option
    for (const option of options) {

        await test.step(`Validate Known Company Type Filter : ${option}`, async () => {

            await functions.navigateToFirstPage();

            // Calculate expected count
            const expectedCount = allRecords.filter(value => value === option).length;

            // Apply filter
            await functions.applyDropdownFilter(nthFilter, option);

            // Get filtered data
            const filteredRecords: string[] = [];
            await functions.dataContainsInColumn(ColumnNo, filteredRecords);

            // Validate values
            for (const value of filteredRecords) {

                if (value !== option) {
                    console.log(`Selected Filter: "${option}" | Expected Value: "${option}" | Actual Value: "${value}"`);
                }
                expect(value).toBe(option);
            }

            // Validate count
            if (filteredRecords.length !== expectedCount) {

                console.log(`Selected Filter: "${option}" | Expected Count: ${expectedCount} | Actual Count: ${filteredRecords.length}`);
            }

            expect(filteredRecords.length).toBe(expectedCount);

        });

    }

});





test('TC_Verify_AccountOriginType_Dropdown_Filter_All_Tab', async ({ }) => {

    const nthFilter = 1;
    const ColumnNo = 10;

    const allRecords: string[] = [];

    // Get full dataset
    await functions.dataContainsInColumn(ColumnNo, allRecords);

    // Fetch dropdown values
    const options = (await functions.fetchFilterOptions(nthFilter)).slice(1);

    // Validate each dropdown option
    for (const option of options) {

        await test.step(`Validate Account Origin Type Filter : ${option}`, async () => {

            await functions.navigateToFirstPage();

            // Calculate expected count
            const expectedCount = allRecords.filter(value => value === option).length;

            // Apply filter
            await functions.applyDropdownFilter(nthFilter, option);

            // Get filtered data
            const filteredRecords: string[] = [];
            await functions.dataContainsInColumn(ColumnNo, filteredRecords);

            // Validate values
            for (const value of filteredRecords) {

                if (value !== option) {
                    console.log(`Selected Filter: "${option}" | Expected Value: "${option}" | Actual Value: "${value}"`);
                }
                expect(value).toBe(option);
            }

            // Validate count
            if (filteredRecords.length !== expectedCount) {

                console.log(`Selected Filter: "${option}" | Expected Count: ${expectedCount} | Actual Count: ${filteredRecords.length}`);
            }

            expect(filteredRecords.length).toBe(expectedCount);

        });

    }

});





test('TC_Verify_LoginType_Dropdown_Filter_All_Tab', async ({ }) => {

    const nthFilter = 3;
    const ColumnNo = 9;

    const allRecords: string[] = [];

    // Get full dataset
    await functions.dataContainsInColumn(ColumnNo, allRecords);

    // Fetch dropdown values
    const options = (await functions.fetchFilterOptions(nthFilter)).slice(1);

    // Validate each dropdown option
    for (const option of options) {

        await test.step(`Validate Login Type Filter : ${option}`, async () => {

            await functions.navigateToFirstPage();

            // Calculate expected count
            const expectedCount = allRecords.filter(value => value === option).length;

            // Apply filter
            await functions.applyDropdownFilter(nthFilter, option);

            // Get filtered data
            const filteredRecords: string[] = [];
            await functions.dataContainsInColumn(ColumnNo, filteredRecords);

            // Validate values
            for (const value of filteredRecords) {

                if (value !== option) {
                    console.log(`Selected Filter: "${option}" | Expected Value: "${option}" | Actual Value: "${value}"`);
                }
                expect(value).toBe(option);
            }

            // Validate count
            if (filteredRecords.length !== expectedCount) {

                console.log(`Selected Filter: "${option}" | Expected Count: ${expectedCount} | Actual Count: ${filteredRecords.length}`);
            }

            expect(filteredRecords.length).toBe(expectedCount);

        });

    }

});





test('TC_Verify_MoreFilter_Combined_Dropdowns', async ({ }) => {

    const nthFilter = 0;               // Known Company Type
    const secondFilter = 3;            // Login Type
    const ColumnNo = 4;

    const allRecords: string[] = [];

    // Combined filter expected data
    await functions.dataContainsInColumn(ColumnNo, allRecords);

    // Fetch options from the first filter
    const options = (await functions.fetchFilterOptions(nthFilter)).slice(1);

    for (const option of options.slice(0, 2)) {          // keep the run short: first 2 options

        await test.step(`Combined filters — Known Company Type : ${option}`, async () => {

            await functions.navigateToFirstPage();

            // Apply first filter
            await functions.applyDropdownFilter(nthFilter, option);

            // Collect rows after first filter
            const afterFirst: string[] = [];
            await functions.dataContainsInColumn(ColumnNo, afterFirst);

            // Fetch a real option from the second filter
            const loginOptions = (await functions.fetchFilterOptions(secondFilter)).slice(1);
            const secondOption = loginOptions[0];

            // Apply second filter on top
            await functions.applyDropdownFilter(secondFilter, secondOption);

            // Collect rows after combined filter — must be a subset
            const afterBoth: string[] = [];
            await functions.dataContainsInColumn(ColumnNo, afterBoth);

            // Every remaining row must still match the first filter
            for (const value of afterBoth) {
                expect(value).toBe(option);
            }

            // Combined result cannot exceed the single-filter result
            expect(afterBoth.length).toBeLessThanOrEqual(afterFirst.length);

            // Clean up: reset filters
            await functions.clickAndWait(thisPageFilter.filterResetbtn);
            await functions.waitForProcessing();

        });

    }

});





test('TC_Verify_MoreFilter_Clear_Reset_Restores_Full_Dataset', async ({ }) => {

    const nthFilter = 0;
    const ColumnNo = 4;

    // Baseline (unfiltered) count
    const baseline: string[] = [];
    await functions.dataContainsInColumn(ColumnNo, baseline);

    // Apply a filter
    const options = (await functions.fetchFilterOptions(nthFilter)).slice(1);
    await functions.applyDropdownFilter(nthFilter, options[0]);

    const filtered: string[] = [];
    await functions.dataContainsInColumn(ColumnNo, filtered);

    // Filter must actually change the dataset (guard against false pass)
    expect(filtered.length).toBeLessThan(baseline.length);

    // Reset
    await functions.clickAndWait(thisPageFilter.filterResetbtn);
    await functions.waitForProcessing();

    // Dataset restored
    const restored: string[] = [];
    await functions.dataContainsInColumn(ColumnNo, restored);

    expect(restored.length).toBe(baseline.length);

});





test('TC_Verify_CustomerId_Load_Clear_Filter', async ({ }) => {

    // Baseline
    const baseline: string[] = [];
    await functions.dataContainsInColumn(1, baseline);
    const baselineCount = baseline.length;

    // Pick a real Customer Id from the grid (col 1)
    const firstCustomerId = baseline.find(v => v.trim() !== '');

    expect(firstCustomerId, 'grid must expose at least one Customer Id').toBeTruthy();

    // LOAD by Customer Id
    await thisPageFilter.CustomerIdFieldInput.fill(String(firstCustomerId));
    await functions.clickAndWait(thisPageFilter.CustomerIdLoadbtn);
    await functions.waitForProcessing();

    const loaded: string[] = [];
    await functions.dataContainsInColumn(1, loaded);

    // Exactly the requested customer must remain
    for (const value of loaded) {
        expect(value.trim()).toBe(String(firstCustomerId).trim());
    }
    expect(loaded.length).toBe(1);

    // CLEAR restores the full dataset
    await functions.clickAndWait(thisPageFilter.CustomerIdClearbtn);
    await functions.waitForProcessing();

    const restored: string[] = [];
    await functions.dataContainsInColumn(1, restored);

    expect(restored.length).toBe(baselineCount);

});





test('TC_Verify_CustomerEmail_Load_Clear_Filter', async ({ }) => {

    // Baseline
    const baseline: string[] = [];
    await functions.dataContainsInColumn(1, baseline);
    const baselineCount = baseline.length;

    // LOAD with a syntactically valid email (does not need to exist)
    const testEmail = 'automation.user@syncfusion.com';

    await thisPageFilter.CustomerEmailFieldInput.fill(testEmail);
    await functions.clickAndWait(thisPageFilter.CustomerEmailLoadbtn);
    await functions.waitForProcessing();

    // Empty result state must not crash
    const loaded: string[] = [];
    await functions.dataContainsInColumn(1, loaded);

    console.log(`Email "${testEmail}" loaded ${loaded.length} row(s)`);

    // CLEAR restores the full dataset
    await functions.clickAndWait(thisPageFilter.CustomerEmailClearbtn);
    await functions.waitForProcessing();

    const restored: string[] = [];
    await functions.dataContainsInColumn(1, restored);

    expect(restored.length).toBe(baselineCount);

});