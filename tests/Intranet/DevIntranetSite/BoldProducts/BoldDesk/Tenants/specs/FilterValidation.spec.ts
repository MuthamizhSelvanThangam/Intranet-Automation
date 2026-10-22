import { test, expect } from '@playwright/test';
import { defaultBrowser } from '../helpers/GlobalSetup';
import { site } from '../Utils/weblink';
import { Functions } from 'tests/Intranet/DevIntranetSite/Customer/CustomerList/Utils/functions';


let setup: Awaited<ReturnType<typeof defaultBrowser>>;

test.beforeAll(async () => {

    setup = await defaultBrowser();
    await setup.page.goto('https://dev-intranetweb.syncfusion.com/boldhub/bolddesk/tenants');
    await setup.thisPageFunctions.waitUtilLoad();
    await setup.page.waitForLoadState('networkidle').catch(() => { });

});



test.afterEach(async () => {

    const isAllTab = await setup.thisPageTab.AllTab.isVisible();

    if (!isAllTab) {
        await setup.functions.clickAndWait(setup.thisPageTab.AllTab);
        await setup.functions.waitForProcessing();
    }

    const isFirstPage = await setup.paginationLocators.FirstPageBtn.isVisible();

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
    const ColumnNo = 10;

    let allRecords: string[] = [];


    // Get full dataset
    await setup.functions.dataContainsInColumn(ColumnNo, allRecords);

    console.log('done')

    // Normalize records
    const cleanedRecords = setup.thisPageFunctions.filterPlanNameFromPlanColumn(allRecords);


    // Get unique plans available in grid data
    const availablePlans = [...new Set(cleanedRecords)];

    // Fetch dropdown options and remove unwanted options
    const options: string[] = (await setup.thisPageFunctions.fetchFilterOptions(nthFilter)).slice(1).filter((option: string) => !['Active', 'Archived'].includes(option));

    // Keep only plans that actually exist in the grid data
    const filteredOptions = options.filter((option: string) => availablePlans.includes(option));

    console.log(filteredOptions)


    // Validate each available plan
    for (const option of filteredOptions) {

        await test.step(`Validate Plan Filter : ${option}`, async () => {


            // Calculate expected count
            const expectedCount = cleanedRecords.filter((value: string) => value === option).length;

            // Apply filter
            await setup.thisPageFunctions.applyDropdownFilter(nthFilter, option);
            await setup.thisPageFunctions.waitUtilLoad();


            // Get filtered data
            const filteredRecords: string[] = [];

            await setup.functions.dataContainsInColumn(ColumnNo, filteredRecords);


            const cleanedFiltered = setup.thisPageFunctions.filterPlanNameFromPlanColumn(filteredRecords);


            // Validate values
            for (const value of cleanedFiltered) {

                if (value !== option) {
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


});



test('TC_Verify_PaymentInterval_Dropdown_Filter_All_Tab', async ({ }) => {


    const nthFilter = 1;
    const ColumnNo = 10;

    let allRecords: string[] = [];


    // Get full dataset
    await setup.thisPageFunctions.dataContainsInColumn(ColumnNo, allRecords);


    // Fetch dropdown values
    const options: string[] = (await setup.thisPageFunctions.fetchFilterOptions(nthFilter)).filter((option: string) => !['All', 'Select All'].includes(option));

    // Validate each dropdown option
    for (const currentOption of options) {

        await test.step(`Validate Payment Interval Filter : ${currentOption}`, async () => {



            // Calculate expected count
            const expectedCount = allRecords.filter(value => value.includes(`(${currentOption})`)).length;

            // Apply filter
            await setup.thisPageFunctions.applyDropdownFilter(nthFilter, currentOption);

            // Get filtered data
            const filteredRecords: string[] = [];

            await setup.thisPageFunctions.dataContainsInColumn(ColumnNo, filteredRecords);

            console.log(filteredRecords)

            // Validate values
            for (const value of filteredRecords) {

                if (!value.includes(`(${currentOption})`)) {
                    console.log(`Selected Filter: "${currentOption}" | Actual Value: "${value}"`);
                }

                expect(value).toContain(`(${currentOption})`);
            }

            // Validate count
            if (filteredRecords.length !== expectedCount) {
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


console.log(await setup.page.locator('.e-spin-hide').first().isVisible())

await setup.gridLocators.columnHeader.nth(1).click()

console.log(await setup.page.locator('.e-spin-hide').first().isHidden())




    // const nthFilter = 2;
    // const ColumnNo = 9;

    // const allRecords: string[] = [];

    // // Get complete dataset before filtering
    // await setup.thisPageFunctions.dataContainsInColumn(ColumnNo, allRecords);

    // console.log(allRecords)

    // // Fetch dropdown values
    // const options: string[] = (await setup.thisPageFunctions.fetchFilterOptions(nthFilter)).slice(1);

    // // Validate each dropdown option
    // for (const option of options) {

    //     await test.step(`Validate Tenant Status Filter : ${option}`, async () => {

    //         // Calculate expected count
    //         const expectedCount = allRecords.filter(value => value.replace(/\s+/g, ' ').trim() === option.trim()).length;

    //         // Apply filter
    //         await setup.thisPageFunctions.applyDropdownFilter(nthFilter, option);

    //         // Get filtered data
    //         const filteredRecords: string[] = [];

    //         await setup.thisPageFunctions.dataContainsInColumn(ColumnNo, filteredRecords);

    //         // Validate values
    //         for (const value of filteredRecords) {

    //             if (value !== option) {
    //                 console.log(`Selected Filter: "${option}" | Expected Value: "${option}" | Actual Value: "${value}"`);
    //             }

    //             expect(value).toBe(option);
    //         }

    //         // Validate count
    //         if (filteredRecords.length !== expectedCount) {
    //             console.log(`Selected Filter: "${option}" | Expected Count: ${expectedCount} | Actual Count: ${filteredRecords.length}`);
    //         }

    //         expect(filteredRecords.length).toBe(expectedCount);

    //     });

    // }

});






test('TC_Verify_Region_Filter_All_Tab', async ({ }) => {

    const nthFilter = 3;
    const ColumnNo = 15;

    const allRecords: string[] = [];

    // Get complete dataset before filtering
    await setup.functions.dataContainsInColumn(ColumnNo, allRecords);


    // Fetch dropdown values
    const options: string[] = (await setup.thisPageFunctions.fetchFilterOptions(nthFilter)).slice(1);

    // Validate each dropdown option
    for (const option of options) {

        await test.step(`Validate Region Filter : ${option}`, async () => {

            // Calculate expected count
            const expectedCount = allRecords.filter(value => value.replace(/\s+/g, ' ').trim() === option.trim()).length;

            // Apply filter
            await setup.thisPageFunctions.applyDropdownFilter(nthFilter, option);

            // Get filtered data
            const filteredRecords: string[] = [];

            await setup.functions.dataContainsInColumn(ColumnNo, filteredRecords);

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






test('TC_Verify_plan_Type_Filter_All_Tab', async ({ }) => {

    const nthFilter = 3;
    const ColumnNo = 11;

    const allRecords: string[] = [];

    // Get complete dataset before filtering
    await setup.functions.dataContainsInColumn(ColumnNo, allRecords);


    // Fetch dropdown values
    const options: string[] = (await setup.thisPageFunctions.fetchFilterOptions(nthFilter)).slice(1);

    // Validate each dropdown option
    for (const option of options) {

        await test.step(`Validate Plan Type Filter : ${option}`, async () => {

            // Calculate expected count
            const expectedCount = allRecords.filter(value => value.replace(/\s+/g, ' ').trim() === option.trim()).length;

            // Apply filter
            await setup.thisPageFunctions.applyDropdownFilter(nthFilter, option);

            // Get filtered data
            const filteredRecords: string[] = [];

            await setup.functions.dataContainsInColumn(ColumnNo, filteredRecords);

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


