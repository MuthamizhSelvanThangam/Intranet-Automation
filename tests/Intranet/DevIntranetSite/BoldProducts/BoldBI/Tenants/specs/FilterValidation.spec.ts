import { test, expect } from '@playwright/test';
import { defaultBrowser } from '../helpers/GlobalSetup';
import { site} from '../Utils/weblink';
import console from 'node:console';


let setup: Awaited<ReturnType<typeof defaultBrowser>>;

test.beforeAll(async () => {

    setup = await defaultBrowser();
    await setup.page.goto(site.Dev_BoldBI_TenantDetail);
    await setup.page.locator('.body-section').first().waitFor({ state: 'visible' });
    await setup.page.waitForLoadState('networkidle').catch(() => { });
    await setup.page.waitForTimeout(5000);

});


test.afterEach(async () => {


    const isAllTab = await setup.page.locator('.e-active').getByText('All').isVisible();

        if (!isAllTab) {
            await setup.functions.clickAndWait(setup.thisPageTab.AllTab);
            await setup.functions.waitForProcessing();
        }

    const isFirstPage = await setup.page.locator('.e-currentitem').first().getByText('1').isVisible();

        if (!isFirstPage) {
            await setup.functions.navigateToFirstPage();
        }

    await setup.functions.fullReload();

});


test.afterAll(async () => {
    await setup.page.close();
    await setup.browser.close();
});

// ----------------------------------------------------------------------------
// Shared dropdown filter validation
//  1. Collect the full (unfiltered) column data.
//  2. Read every dropdown option (first option "All" is skipped).
//  3. Skip options that have no records in the source data.
//  4. Apply each option and validate: rows returned, every row matches, count matches.
// ----------------------------------------------------------------------------
interface DropdownFilterCase {
    filterName: string;
    nthFilter: number;
    columnNo: number;
    /** Dropdown options that are not data values (e.g. Plan: Active / Archived). */
    excludeOptions?: string[];
    /** Normalises grid values before comparing (e.g. strips the billing period from Plan). */
    transform?: (records: string[]) => string[];
    /** Whether a grid value belongs to the option. Defaults to a trimmed exact match. */
    matches?: (record: string, option: string) => boolean;
}

async function validateDropdownFilter(config: DropdownFilterCase): Promise<void> {

    const { filterName, nthFilter, columnNo, excludeOptions = [] } = config;
    const transform = config.transform ?? ((records: string[]) => records);
    const matches = config.matches ?? ((record: string, option: string) => record.trim() === option.trim());

    const allRecords: string[] = [];

    // Collect complete dataset
    await setup.functions.dataContainsInColumn(columnNo, allRecords);

    // Fail if grid has no data
    expect(
        allRecords.length,
        'No records available in grid before filter validation.'
    ).toBeGreaterThan(0);

    const sourceRecords = transform(allRecords);

    // Get dropdown options
    const options = await setup.thisPageFunctions.fetchFilterOptions(nthFilter);

    // Skip first option ("All") and any non-data options
    const filterOptions = options.slice(1).filter(option => !excludeOptions.includes(option));

    for (const currentOption of filterOptions) {

        const expectedCount = sourceRecords.filter(value => matches(value, currentOption)).length;

        // Skip options that have no data in source dataset
        if (expectedCount === 0) {

            console.log(
                `Skipping Filter : ${currentOption} | Reason : No records available in source data`
            );

            continue;
        }

        await test.step(`Validate ${filterName} Filter : ${currentOption}`, async () => {

            await setup.functions.navigateToFirstPage();

            // Apply filter
            await setup.thisPageFunctions.applyDropdownFilter(nthFilter, currentOption);

            const rawFilteredRecords: string[] = [];

            // Collect filtered data
            await setup.functions.dataContainsInColumn(columnNo, rawFilteredRecords);

            const filteredRecords = transform(rawFilteredRecords);

            // Expected data exists but filter returned no rows
            if (filteredRecords.length === 0) {

                throw new Error(
                    [
                        `Filter Validation Failed`,
                        `Filter          : ${filterName}`,
                        `Selected Filter : ${currentOption}`,
                        `Expected Count  : ${expectedCount}`,
                        `Actual Count    : 0`,
                        `Reason          : No records displayed after applying filter although matching records exist.`
                    ].join('\n')
                );
            }

            // Validate every returned record
            const invalidRecord = filteredRecords.find(value => !matches(value, currentOption));

            if (invalidRecord !== undefined) {

                throw new Error(
                    [
                        `Filter Validation Failed`,
                        `Filter          : ${filterName}`,
                        `Selected Filter : ${currentOption}`,
                        `Expected Value  : ${currentOption}`,
                        `Actual Value    : ${invalidRecord}`
                    ].join('\n')
                );
            }

            // Validate count
            expect(
                filteredRecords.length,
                [
                    `Filter          : ${filterName}`,
                    `Selected Filter : ${currentOption}`,
                    `Expected Count  : ${expectedCount}`,
                    `Actual Count    : ${filteredRecords.length}`
                ].join('\n')
            ).toBe(expectedCount);

        });
    }
}

test('TC_Verify_ProductType_Dropdown_Filter_All_Tab', async ({ }) => {

    await validateDropdownFilter({
        filterName: 'Product Type',
        nthFilter: 0,
        columnNo: 8,
    });

});



test('TC_Verify_Provisional_Dropdown_Filter_All_Tab', async ({ }) => {

    await validateDropdownFilter({
        filterName: 'Provisional',
        nthFilter: 1,
        columnNo: 9,
    });

});









test('TC_Verify_Plan_Dropdown_Filter_All_Tab', async ({ }) => {

    await validateDropdownFilter({
        filterName: 'Plan',
        nthFilter: 2,
        columnNo: 5,
        excludeOptions: ['Active', 'Archived'],
        transform: records => setup.thisPageFunctions.filterPlanNameFromPlanColumn(records),
    });

});


test('TC_Verify_Plan_Filter_Options_Without_Records', async () => {


 
const nthFilter = 2;
const ColumnNo = 5;

let hasFailure = false;

// Get all records from Plan column
const allRecords: string[] = [];

await setup.functions.dataContainsInColumn(
    ColumnNo,
    allRecords
);

console.log(allRecords)

// Extract plan names from grid
const cleanedRecords =
    setup.thisPageFunctions.filterPlanNameFromPlanColumn(
        allRecords
    );

const availablePlans = [
    ...new Set(cleanedRecords)
];

// Remove billing period and normalize
const normalizedAvailablePlans = new Set(
    availablePlans.map(plan =>
        plan
            .replace(/\s*\(.*?\)/g, '')
            .trim()
            .toLowerCase()
    )
);

// Get dropdown options
const dropdownOptions = (
    await setup.thisPageFunctions.fetchFilterOptions(
        nthFilter
    )
)
    .slice(1)
    .filter(
        (option: string) =>
            !['Active', 'Archived'].includes(option)
    );

// Options with records
const optionsWithValues = dropdownOptions.filter(
    (option: string) =>
        normalizedAvailablePlans.has(
            option.trim().toLowerCase()
        )
);

// Options without records
const optionsWithoutValues = dropdownOptions.filter(
    (option: string) =>
        !normalizedAvailablePlans.has(
            option.trim().toLowerCase()
        )
);

// Print options with records
console.log(
    `\nOptions with records count : ${optionsWithValues.length}\n`
);

console.log(
    '============ OPTIONS WITH RECORDS ============'
);

optionsWithValues.forEach((option, index) => {
    console.log(`${index + 1}. ${option}`);
});

console.log(
    '==============================================\n'
);

// Print options without records
console.log(
    `\nOptions without records count : ${optionsWithoutValues.length}\n`
);

console.log(
    '========== OPTIONS WITHOUT RECORDS =========='
);

optionsWithoutValues.forEach((option, index) => {
    console.log(`${index + 1}. ${option}`);
});

console.log(
    '=============================================\n'
);

// Apply only options without records
for (const option of optionsWithoutValues) {

    await test.step(
        `Verify No Records Found for '${option}'`,
        async () => {

            await setup.functions.navigateToFirstPage();

            // Apply filter
            await setup.thisPageFunctions.applyDropdownFilter(
                nthFilter,
                option
            );

            // Validate no records found message
            const isNoRecordsFound =
                await setup.page
                    .getByText('No records to display')
                    .first()
                    .isVisible();

            if (!isNoRecordsFound) {

                hasFailure = true;

                console.log(
                    `❌ The selected '${option}' option has records.`
                );
            }

            expect(
                isNoRecordsFound,
                `The selected '${option}' option has records.`
            ).toBeTruthy();

        }
    );
}

// Final Result
if (optionsWithoutValues.length === 0) {

    console.log(
        'ℹ️ No dropdown options without records were found.'
    );

} else if (!hasFailure) {

    console.log(
        '✅ The Plan filter is functioning properly for all options without records.'
    );
}
});




test('TC_Verify_PaymentInterval_Dropdown_Filter_All_Tab', async ({ }) => {

    await validateDropdownFilter({
        filterName: 'Payment Interval',
        nthFilter: 3,
        columnNo: 5,
        matches: (record, option) => record.includes(`(${option})`),
    });

});





test('TC_Verify_TenantStatus_Dropdown_Filter_All_Tab', async ({ }) => {

    await validateDropdownFilter({
        filterName: 'Tenant Status',
        nthFilter: 4,
        columnNo: 4,
    });

});












test('TC_Verify_ServiceType_Dropdown_Filter_All_Tab', async ({ }) => {

    await validateDropdownFilter({
        filterName: 'Service Type',
        nthFilter: 5,
        columnNo: 10,
    });

});





test('TC_Verify_ProductType_Dropdown_Filter_Trail_Tab', async ({ }) => {

    await setup.thisPageFunctions.switchTab(setup.thisPageTab.TrialTab);

    await validateDropdownFilter({
        filterName: 'Product Type',
        nthFilter: 0,
        columnNo: 8,
    });

});


test('TC_Verify_Provisional_Dropdown_Filter_Trail_Tab', async ({ }) => {

    await setup.thisPageFunctions.switchTab(setup.thisPageTab.TrialTab);

    await validateDropdownFilter({
        filterName: 'Provisional',
        nthFilter: 1,
        columnNo: 9,
    });

});


test('TC_Verify_Plan_Dropdown_Filter_Trail_Tab', async ({ }) => {

    await setup.thisPageFunctions.switchTab(setup.thisPageTab.TrialTab);

    await validateDropdownFilter({
        filterName: 'Plan',
        nthFilter: 2,
        columnNo: 5,
        excludeOptions: ['Active', 'Archived'],
        transform: records => setup.thisPageFunctions.filterPlanNameFromPlanColumn(records),
    });

});


test('TC_Verify_PaymentInterval_Dropdown_Filter_Trail_Tab', async ({ }) => {

    await setup.thisPageFunctions.switchTab(setup.thisPageTab.TrialTab);

    await validateDropdownFilter({
        filterName: 'Payment Interval',
        nthFilter: 3,
        columnNo: 5,
        matches: (record, option) => record.includes(`(${option})`),
    });

});


test('TC_Verify_TenantStatus_Dropdown_Filter_Trail_Tab', async ({ }) => {

    await setup.thisPageFunctions.switchTab(setup.thisPageTab.TrialTab);

    await validateDropdownFilter({
        filterName: 'Tenant Status',
        nthFilter: 4,
        columnNo: 4,
    });

});


test('TC_Verify_ServiceType_Dropdown_Filter_Trail_Tab', async ({ }) => {

    await setup.thisPageFunctions.switchTab(setup.thisPageTab.TrialTab);

    await validateDropdownFilter({
        filterName: 'Service Type',
        nthFilter: 5,
        columnNo: 10,
    });

});




test('TC_Verify_ProductType_Dropdown_Filter_Active_Tab', async ({ }) => {

    await setup.thisPageFunctions.switchTab(setup.thisPageTab.ActiveTab);

    await validateDropdownFilter({
        filterName: 'Product Type',
        nthFilter: 0,
        columnNo: 8,
    });

});


test('TC_Verify_Provisional_Dropdown_Filter_Active_Tab', async ({ }) => {

    await setup.thisPageFunctions.switchTab(setup.thisPageTab.ActiveTab);

    await validateDropdownFilter({
        filterName: 'Provisional',
        nthFilter: 1,
        columnNo: 9,
    });

});


test('TC_Verify_Plan_Dropdown_Filter_Active_Tab', async ({ }) => {

    await setup.thisPageFunctions.switchTab(setup.thisPageTab.ActiveTab);

    await validateDropdownFilter({
        filterName: 'Plan',
        nthFilter: 2,
        columnNo: 5,
        excludeOptions: ['Active', 'Archived'],
        transform: records => setup.thisPageFunctions.filterPlanNameFromPlanColumn(records),
    });

});


test('TC_Verify_PaymentInterval_Dropdown_Filter_Active_Tab', async ({ }) => {

    await setup.thisPageFunctions.switchTab(setup.thisPageTab.ActiveTab);

    await validateDropdownFilter({
        filterName: 'Payment Interval',
        nthFilter: 3,
        columnNo: 5,
        matches: (record, option) => record.includes(`(${option})`),
    });

});


test('TC_Verify_TenantStatus_Dropdown_Filter_Active_Tab', async ({ }) => {

    await setup.thisPageFunctions.switchTab(setup.thisPageTab.ActiveTab);

    await validateDropdownFilter({
        filterName: 'Tenant Status',
        nthFilter: 4,
        columnNo: 4,
    });

});


test('TC_Verify_ServiceType_Dropdown_Filter_Active_Tab', async ({ }) => {

    await setup.thisPageFunctions.switchTab(setup.thisPageTab.ActiveTab);

    await validateDropdownFilter({
        filterName: 'Service Type',
        nthFilter: 5,
        columnNo: 10,
    });

});




test('TC_Verify_ProductType_Dropdown_Filter_Suspended_Tab', async ({ }) => {

    await setup.thisPageFunctions.switchTab(setup.thisPageTab.SuspendedTab);

    await validateDropdownFilter({
        filterName: 'Product Type',
        nthFilter: 0,
        columnNo: 8,
    });

});


test('TC_Verify_Provisional_Dropdown_Filter_Suspended_Tab', async ({ }) => {

    await setup.thisPageFunctions.switchTab(setup.thisPageTab.SuspendedTab);

    await validateDropdownFilter({
        filterName: 'Provisional',
        nthFilter: 1,
        columnNo: 9,
    });

});


test('TC_Verify_Plan_Dropdown_Filter_Suspended_Tab', async ({ }) => {

    await setup.thisPageFunctions.switchTab(setup.thisPageTab.SuspendedTab);

    await validateDropdownFilter({
        filterName: 'Plan',
        nthFilter: 2,
        columnNo: 5,
        excludeOptions: ['Active', 'Archived'],
        transform: records => setup.thisPageFunctions.filterPlanNameFromPlanColumn(records),
    });

});


test('TC_Verify_PaymentInterval_Dropdown_Filter_Suspended_Tab', async ({ }) => {

    await setup.thisPageFunctions.switchTab(setup.thisPageTab.SuspendedTab);

    await validateDropdownFilter({
        filterName: 'Payment Interval',
        nthFilter: 3,
        columnNo: 5,
        matches: (record, option) => record.includes(`(${option})`),
    });

});


test('TC_Verify_TenantStatus_Dropdown_Filter_Suspended_Tab', async ({ }) => {

    await setup.thisPageFunctions.switchTab(setup.thisPageTab.SuspendedTab);

    await validateDropdownFilter({
        filterName: 'Tenant Status',
        nthFilter: 4,
        columnNo: 4,
    });

});


test('TC_Verify_ServiceType_Dropdown_Filter_Suspended_Tab', async ({ }) => {

    await setup.thisPageFunctions.switchTab(setup.thisPageTab.SuspendedTab);

    await validateDropdownFilter({
        filterName: 'Service Type',
        nthFilter: 5,
        columnNo: 10,
    });

});





test('TC_Verify_ProductType_Dropdown_Filter_Deleted_Tab', async ({ }) => {

    await setup.thisPageFunctions.switchTab(setup.thisPageTab.DeletedTab);

    await validateDropdownFilter({
        filterName: 'Product Type',
        nthFilter: 0,
        columnNo: 8,
    });

});


test('TC_Verify_Provisional_Dropdown_Filter_Deleted_Tab', async ({ }) => {

    await setup.thisPageFunctions.switchTab(setup.thisPageTab.DeletedTab);

    await validateDropdownFilter({
        filterName: 'Provisional',
        nthFilter: 1,
        columnNo: 9,
    });

});


test('TC_Verify_Plan_Dropdown_Filter_Deleted_Tab', async ({ }) => {

    await setup.thisPageFunctions.switchTab(setup.thisPageTab.DeletedTab);

    await validateDropdownFilter({
        filterName: 'Plan',
        nthFilter: 2,
        columnNo: 5,
        excludeOptions: ['Active', 'Archived'],
        transform: records => setup.thisPageFunctions.filterPlanNameFromPlanColumn(records),
    });

});


test('TC_Verify_PaymentInterval_Dropdown_Filter_Deleted_Tab', async ({ }) => {

    await setup.thisPageFunctions.switchTab(setup.thisPageTab.DeletedTab);

    await validateDropdownFilter({
        filterName: 'Payment Interval',
        nthFilter: 3,
        columnNo: 5,
        matches: (record, option) => record.includes(`(${option})`),
    });

});


test('TC_Verify_TenantStatus_Dropdown_Filter_Deleted_Tab', async ({ }) => {

    await setup.thisPageFunctions.switchTab(setup.thisPageTab.DeletedTab);

    await validateDropdownFilter({
        filterName: 'Tenant Status',
        nthFilter: 4,
        columnNo: 4,
    });

});




test('TC_Verify_ServiceType_Dropdown_Filter_Deleted_Tab', async ({ }) => {

    await setup.thisPageFunctions.switchTab(setup.thisPageTab.DeletedTab);

    await validateDropdownFilter({
        filterName: 'Service Type',
        nthFilter: 5,
        columnNo: 10,
    });

});










    


















test('TC_Verify_Search_Bar_Filter_All_Columns', async ({ }) => {

    

    await setup.thisPageFilter.SetOneYearRange();
    // Major operation - filter range applied
    await setup.page.waitForLoadState('networkidle').catch(() => { });
    await setup.page.waitForTimeout(2000);

    // Capture keywords from table
    const keywords: string[] = await setup.gridLocators.columnCells.allInnerTexts();

    const columnNames: string[] = await setup.gridLocators.columnHeader.allInnerTexts();

    let failedColumns = 0;

    for (let i = 0; i < keywords.length; i++) {

        let keyword = keywords[i];

        // Handle special column formats
        if (i === 0) {
            keyword = keywords[i].split('(')[1]?.replace(')', '').trim();
        }

        if (i === 4) {
            keyword = keywords[i].split('(')[0].trim();
        }

        if (i === 5) {
            keyword = keywords[i].split('$')[1]?.trim();
        }

        // Apply search
        const searchBox = setup.page.getByPlaceholder('Search').nth(1);
        await searchBox.waitFor({ state: 'visible' });
        await searchBox.fill(keyword);
        await setup.page.keyboard.press('Enter');
        // Search is a major operation - prefer networkidle
        await setup.page.waitForLoadState('networkidle').catch(() => { });
        await setup.page.waitForTimeout(5000);

        const isNoRecord = await setup.page.getByText('No records to display').isVisible();

        // Validate: search should return results
        if (isNoRecord) {
            console.log(`Search failed for column: ${columnNames[i]}`);
            failedColumns++;
        }

        expect(isNoRecord).toBe(false);

        let totalRecords = Number(await setup.page.locator('#record-total').first().innerText());

        // Validate all pages
        while (totalRecords > 0) {

            const rows = await setup.page.locator('//*[@id="gridcollection_content_table"]/tbody/tr').all();

            console.log(rows)

            for (const row of rows) {

                const cells = await row.allTextContents();

                const present = cells.some((cell: string) => cell.includes(keyword));

                // Each row must contain keyword
                if (!present) {
                    console.log(`Keyword "${keyword}" missing in filtered row`);
                }

                expect(present).toBe(true);
            }

            await setup.paginationLocators.goToNextPageBtn.waitFor({ state: 'visible' });
            await setup.paginationLocators.goToNextPageBtn.click();
            await setup.page.waitForTimeout(500);
            // Pagination requires processing time
            await setup.page.waitForLoadState('networkidle').catch(() => { });
            await setup.page.waitForTimeout(2000);

            totalRecords -= 50;
        }

        // Reset
        await setup.paginationLocators.FirstPageBtn.waitFor({ state: 'visible' });
        await setup.paginationLocators.FirstPageBtn.click();
        await setup.page.waitForTimeout(500);
        await setup.page.waitForLoadState('networkidle').catch(() => { });
        await setup.page.waitForTimeout(2000);
    }

    if (failedColumns === 0) {
        console.log('Search filter works across all columns');
    }
 


});



















test('TC_Verify_Search_Bar_Partial_And_CaseInsensitive', async ({ }) => {


    
    
    const keywords = ['Active', 'aCtIvE', 'a'];

    for (const keyword of keywords) {

        let beforeCount = 0;
        let afterCount = 0;

        // Initial state sync
        await setup.page.waitForLoadState('networkidle').catch(() => { });
        await setup.page.waitForTimeout(2000);

        let totalRecords = Number(await setup.page.locator('#record-total').first().innerText());


        // Count records BEFORE search
        while (totalRecords > 0) {

            const rows = await setup.page.locator('//*[@id="gridcollection_content_table"]/tbody/tr').all();



            for (const row of rows) {


                const cells = await row.allTextContents();

                if (cells.some((cell: string) => cell.toLowerCase().includes(keyword.toLowerCase()))) {
                    beforeCount++;
                }
            }

            await setup.paginationLocators.goToNextPageBtn.waitFor({ state: 'visible' });
            await setup.paginationLocators.goToNextPageBtn.click();
            await setup.page.waitForTimeout(500);
            await setup.page.waitForLoadState('networkidle').catch(() => { });
            await setup.page.waitForTimeout(2000);

            totalRecords -= 50;
        }

        await setup.paginationLocators.FirstPageBtn.waitFor({ state: 'visible' });
        await setup.paginationLocators.FirstPageBtn.click();
        await setup.page.waitForTimeout(500);
        await setup.page.waitForLoadState('networkidle').catch(() => { });
        await setup.page.waitForTimeout(2000);

        // Apply search
        const searchBox = setup.page.getByPlaceholder('Search').nth(1);
        await searchBox.waitFor({ state: 'visible' });
        await searchBox.fill(keyword);
        await setup.page.keyboard.press('Enter');
        // Search is a major operation
        await setup.page.waitForLoadState('networkidle').catch(() => { });
        await setup.page.waitForTimeout(5000);

        totalRecords = Number(await setup.page.locator('#record-total').first().innerText());

        // Count records AFTER search
        while (totalRecords > 0) {

            const rows = await setup.page.locator('//*[@id="gridcollection_content_table"]/tbody/tr').all();

            for (const row of rows) {

                const cells = await row.allTextContents();

                const present = cells.some((c: string) => c.toLowerCase().includes(keyword.toLowerCase()));

                // Validate filtered rows
                if (!present) {
                    console.log(`Keyword "${keyword}" missing after filter`);
                }

                expect(present).toBe(true);

                if (present) {
                    afterCount++;
                }
            }

            await setup.paginationLocators.goToNextPageBtn.waitFor({ state: 'visible' });
            await setup.paginationLocators.goToNextPageBtn.click();
            await setup.page.waitForTimeout(500);
            await setup.page.waitForLoadState('networkidle').catch(() => { });
            await setup.page.waitForTimeout(2000);

            totalRecords -= 50;
        }

        // Final count validation
        if (beforeCount !== afterCount) {
            console.log(`Count mismatch for keyword "${keyword}"`);
            console.log(`Before: ${beforeCount}, After: ${afterCount}`);
        }

        expect(afterCount).toBe(beforeCount);

        // Reset search
        const searchBoxReset = setup.page.getByPlaceholder('Search').nth(1);
        await searchBoxReset.waitFor({ state: 'visible' });
        await searchBoxReset.clear();
        await setup.page.keyboard.press('Enter');
        // Major operation - search clear refresh
        await setup.page.waitForLoadState('networkidle').catch(() => { });
        await setup.page.waitForTimeout(2000);

        await setup.paginationLocators.FirstPageBtn.waitFor({ state: 'visible' });
        await setup.paginationLocators.FirstPageBtn.click();
        await setup.page.waitForTimeout(500);
        await setup.page.waitForLoadState('networkidle').catch(() => { });
        await setup.page.waitForTimeout(2000);
    }
  
});



