import { test, expect } from '@playwright/test';
import { defaultBrowser} from '../helpers/GlobalSetup';
import { site} from '../Utils/weblink';


let setup: Awaited<ReturnType<typeof defaultBrowser>>;

test.beforeAll(async () => {

    setup = await defaultBrowser();
    await setup.page.goto(site.Dev_BoldSign_TenantList);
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







test('TC_Verify_Plan_Dropdown_Filter_All_Tab', async ({ }) => {


    

const nthFilter = 0;
const ColumnNo = 7;


let allRecords: string[] = [];

// Get full dataset
await setup.functions.dataContainsInColumn(ColumnNo,allRecords);

// Normalize records
const cleanedRecords = await setup.thisPageFunctions.filterPlanNameFromPlanColumn(allRecords)


// Get unique plans available in grid data
const availablePlans = [...new Set(cleanedRecords)];

// Fetch dropdown options and remove unwanted options
const options: string[] = (await setup.thisPageFunctions.fetchFilterOptions(nthFilter)).slice(1).filter((option: string) =>!['Active', 'Archived'].includes(option));

// Keep only plans that actually exist in the grid data
const filteredOptions = options.filter((option: string) =>availablePlans.includes(option));

console.log(filteredOptions)




// Validate each available plan
for (const option of filteredOptions) {

    await test.step(`Validate Plan Filter : ${option}`, async () => {


            // Calculate expected count
            const expectedCount = cleanedRecords.filter((value: string) => value === option ).length;

            // Apply filter
            await setup.thisPageFunctions.applyDropdownFilter(nthFilter, option);

            // Get filtered data
            const filteredRecords: string[] = [];

            await setup.functions.dataContainsInColumn(ColumnNo,filteredRecords);

            const cleanedFiltered = await setup.thisPageFunctions.filterPlanNameFromPlanColumn(filteredRecords);

            // Validate values
            for (const value of cleanedFiltered) {

                if (value !== option)
                     {
                    console.log(`Selected Filter: "${option}" | Expected Value: "${option}" | Actual Value: "${value}"`);
                     }

                expect(value).toBe(option);
            }

            // Validate count
            if (cleanedFiltered.length !== expectedCount) {

                console.log(
                    `Selected Filter: "${option}" | Expected Count: ${expectedCount} | Actual Count: ${cleanedFiltered.length}`
                );
            }

            expect(cleanedFiltered.length).toBe(expectedCount);

        }
    );

    
}

// Reset page before next option
    await setup.functions.fullReload();

});




test('TC_Verify_PaymentInterval_Dropdown_Filter_All_Tab', async ({ }) => {


    const nthFilter = 1;
    const ColumnNo = 7;

    const allRecords: string[] = [];

    // Get full dataset
    await setup.functions.dataContainsInColumn(ColumnNo,allRecords);

    

    // Fetch dropdown values
    const options: string[] = (await setup.thisPageFunctions.fetchFilterOptions(nthFilter)).filter((option: string) => !['All', 'Select All'].includes(option));

    // Validate each dropdown option
    for (const currentOption of options) {

        await test.step( `Validate Payment Interval Filter : ${currentOption}`, async () => {

                

                // Calculate expected count
                const expectedCount = allRecords.filter(value => value.includes(`(${currentOption})`)).length;

                // Apply filter
                await setup.thisPageFunctions.applyDropdownFilter(nthFilter,currentOption);

                // Get filtered data
                const filteredRecords: string[] = [];

                await setup.functions.dataContainsInColumn(ColumnNo,filteredRecords);

                // Validate values
                for (const value of filteredRecords) {

                    if (!value.includes(`(${currentOption})`)) {
                        console.log(`Selected Filter: "${currentOption}" | Actual Value: "${value}"`);
                    }

                    expect(value).toContain(`(${currentOption})`);
                }

                // Validate count
                if ( filteredRecords.length !== expectedCount)

                     {
                        console.log(`Selected Filter: "${currentOption}" | Expected Count: ${expectedCount} | Actual Count: ${filteredRecords.length}`);
                     }

                expect(filteredRecords.length).toBe(expectedCount);

            }
        );
    }

    // Reload page 
    await setup.functions.fullReload();

});

























test('TC_Verify_TenantStatus_Dropdown_Filter_All_Tab', async ({ }) => {

    const nthFilter = 2;
    const ColumnNo = 6;

    const allRecords: string[] = [];

    // Get complete dataset before filtering
    await setup.functions.dataContainsInColumn(ColumnNo,allRecords);


    // Fetch dropdown values
    const options: string[] = (await setup.thisPageFunctions.fetchFilterOptions(nthFilter)).slice(1);

    // Validate each dropdown option
    for (const option of options) {

        await test.step(`Validate Tenant Status Filter : ${option}`, async () => {

            // Calculate expected count
            const expectedCount = allRecords.filter(value => value.replace(/\s+/g, ' ').trim() === option.trim()).length;
            
           // Apply filter
            await setup.thisPageFunctions.applyDropdownFilter(nthFilter, option);

            // Get filtered data
            const filteredRecords: string[] = [];

            await setup.functions.dataContainsInColumn(ColumnNo,filteredRecords);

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






test('TC_Verify_SignUp_PlatForm_Filter_All_Tab', async ({ }) => {

    const nthFilter = 3;
    const ColumnNo = 9;

    const allRecords: string[] = [];

    // Get complete dataset before filtering
    await setup.functions.dataContainsInColumn(ColumnNo,allRecords);

    
    // Fetch dropdown values
    const options: string[] = (await setup.thisPageFunctions.fetchFilterOptions(nthFilter)).slice(1);

    // Validate each dropdown option
    for (const option of options) {

        await test.step(`Validate Provisional Filter : ${option}`, async () => {


            // Calculate expected count
            const expectedCount = allRecords.filter(value => value === option).length;

            // Apply filter
            await setup.thisPageFunctions.applyDropdownFilter(nthFilter, option);

            // Get filtered data
            const filteredRecords: string[] = [];

            await setup.functions.dataContainsInColumn(ColumnNo,filteredRecords);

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

        await setup.functions.fullReload();


});









