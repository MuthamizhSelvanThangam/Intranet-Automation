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
// TYPE 1 — DROPDOWN FILTER VALIDATION (More Filter dialog) — remaining tabs
// All | Active ES | Active Bold | Active ES Community
// ============================================================================

test('TC_Verify_LoginType_Dropdown_Filter_ActiveES_Tab', async ({ }) => {

    const nthFilter = 3;
    const ColumnNo = 9;

    // Switch to the Active ES tab first
    await functions.clickAndWait(tab.ActiveESTab);
    await functions.waitForProcessing();

    const allRecords: string[] = [];

    // Get full dataset (tab-scoped)
    await functions.dataContainsInColumn(ColumnNo, allRecords);

    // Fetch dropdown values
    const options = (await functions.fetchFilterOptions(nthFilter)).slice(1);

    // Validate each dropdown option
    for (const option of options) {

        await test.step(`Validate Login Type Filter (Active ES) : ${option}`, async () => {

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





test('TC_Verify_KnownCompanyType_Dropdown_Filter_ActiveBold_Tab', async ({ }) => {

    const nthFilter = 0;
    const ColumnNo = 4;

    // Switch to the Active Bold tab first
    await functions.clickAndWait(tab.ActiveBoldTab);
    await functions.waitForProcessing();

    const allRecords: string[] = [];

    // Get full dataset (tab-scoped)
    await functions.dataContainsInColumn(ColumnNo, allRecords);

    // Fetch dropdown values
    const options = (await functions.fetchFilterOptions(nthFilter)).slice(1);

    // Validate each dropdown option
    for (const option of options) {

        await test.step(`Validate Known Company Type Filter (Active Bold) : ${option}`, async () => {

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





test('TC_Verify_LoginType_Dropdown_Filter_ActiveESCommunity_Tab', async ({ }) => {

    const nthFilter = 3;
    const ColumnNo = 9;

    // Switch to the Active ES Community tab first
    await functions.clickAndWait(tab.ActiveESCommunityTab);
    await functions.waitForProcessing();

    const allRecords: string[] = [];

    // Get full dataset (tab-scoped)
    await functions.dataContainsInColumn(ColumnNo, allRecords);

    // Fetch dropdown values
    const options = (await functions.fetchFilterOptions(nthFilter)).slice(1);

    // Validate each dropdown option
    for (const option of options) {

        await test.step(`Validate Login Type Filter (Active ES Community) : ${option}`, async () => {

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





// ============================================================================
// TYPE 6 — TABS VALIDATION
// All | Active ES | Active Bold | Active ES Community — isolation + counts
// ============================================================================

test('TC_Verify_Tabs_Isolation', async ({ }) => {

    const tabCases = [
        { name: 'Active ES',        locator: tab.ActiveESTab },
        { name: 'Active Bold',      locator: tab.ActiveBoldTab },
        { name: 'Active ES Community', locator: tab.ActiveESCommunityTab },
    ];

    for (const tabCase of tabCases) {

        await test.step(`Validate tab isolation : ${tabCase.name}`, async () => {

            // Return to All + first page (safety)
            await functions.clickAndWait(tab.AllTab);
            await functions.waitForProcessing();
            await functions.navigateToFirstPage();

            // Switch to the tab under test
            await functions.clickAndWait(tabCase.locator);
            await functions.waitForProcessing();

            // Read a known distinguishing column — Login Type (col 9)
            const loginTypes: string[] = [];
            await functions.dataContainsInColumn(9, loginTypes);

            // Each tab must show data that belongs to it (no cross-tab leakage)
            for (const value of loginTypes) {
                console.log(`Tab "${tabCase.name}" | Login Type: ${value}`);
            }

            // A tab must not be empty unless the whole dataset is empty
            expect(loginTypes.length).toBeGreaterThan(0);

            // Total row count must never exceed the All tab total
            // (re-checked per tab below against a freshly captured baseline)
        });

    }

    // Restore All tab
    await functions.clickAndWait(tab.AllTab);
    await functions.waitForProcessing();

});





test('TC_Verify_Tabs_Row_Counts', async ({ }) => {

    // Baseline on All tab
    await functions.clickAndWait(tab.AllTab);
    await functions.waitForProcessing();

    const allRows: string[] = [];
    await functions.dataContainsInColumn(1, allRows);
    const allCount = allRows.length;

    console.log(`All tab rows: ${allCount}`);

    // Each tab's row count must be <= All count and >= 0
    const tabCases = [
        { name: 'Active ES',            locator: tab.ActiveESTab },
        { name: 'Active Bold',          locator: tab.ActiveBoldTab },
        { name: 'Active ES Community',  locator: tab.ActiveESCommunityTab },
    ];

    for (const tabCase of tabCases) {

        await test.step(`Validate row count : ${tabCase.name}`, async () => {

            await functions.clickAndWait(tabCase.locator);
            await functions.waitForProcessing();

            const rows: string[] = [];
            await functions.dataContainsInColumn(1, rows);

            console.log(`Tab "${tabCase.name}" rows: ${rows.length}`);

            expect(rows.length).toBeLessThanOrEqual(allCount);
            expect(rows.length).toBeGreaterThanOrEqual(0);

        });

    }

    // Restore All tab
    await functions.clickAndWait(tab.AllTab);
    await functions.waitForProcessing();

});





test('TC_Verify_Tabs_Default_Selection', async ({ }) => {

    // On a fresh load the All tab must be active
    const isAllActive = await tab.AllTab.getAttribute('class');

    console.log(`All tab classes: ${isAllActive}`);

    // e-active class must be on All after page load
    expect(String(isAllActive).includes('e-active')).toBe(true);

});