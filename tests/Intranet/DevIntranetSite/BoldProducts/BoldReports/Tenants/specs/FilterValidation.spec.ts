import { test, expect } from '@playwright/test';
import { defaultBrowser} from '../helpers/GlobalSetup';
import { site} from '../Utils/weblink';


let setup: Awaited<ReturnType<typeof defaultBrowser>>;

test.beforeAll(async () => {

    setup = await defaultBrowser();
    await setup.page.goto(site.Dev_BoldReports_TenantList);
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


test('TC_Verify_ProductType_Dropdown_Filter_All_Tab', async ({ }) => {

    const nthFilter = 0;
    const ColumnNo = 8;

    const allRecords: string[] = [];

    // Get complete dataset before filtering
    await setup.functions.dataContainsInColumn(ColumnNo,allRecords);


    // Fetch dropdown values
    const options: string[] = (await setup.thisPageFunctions.fetchFilterOptions(nthFilter)).slice(1);

    // Validate each dropdown option
    for (const option of options) {

        await test.step(`Validate Provisional Filter : ${option}`, async () => {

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






test('TC_Verify_Provisional_Dropdown_Filter_All_Tab', async ({ }) => {

    const nthFilter = 1;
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









test('TC_Verify_Plan_Dropdown_Filter_All_Tab', async ({ }) => {


    

const nthFilter = 2;
const ColumnNo = 5;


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


    const nthFilter = 3;
    const ColumnNo = 5;

    const allRecords: string[] = [];

    // Get full dataset
    await setup.functions.dataContainsInColumn(ColumnNo,allRecords);

    

    // Fetch dropdown values
    const options: string[] = (await setup.thisPageFunctions.fetchFilterOptions(nthFilter)).slice(1);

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


    const nthFilter = 4;
    const ColumnNo = 4;

    const allRecords: string[] = [];

    // Get full dataset
    await setup.functions.dataContainsInColumn( ColumnNo, allRecords );

    

    // Fetch dropdown values
    const options = await setup.thisPageFunctions.fetchFilterOptions( nthFilter );

    // Validate each dropdown option
    for (const currentOption of options.slice(1)) {

        await test.step(`Validate Product Type Filter : ${currentOption}`, async () => {

            

            // Calculate expected count
            const expectedCount = allRecords.filter( value => value === currentOption ).length;

            // Apply filter
            await setup.thisPageFunctions.applyDropdownFilter( nthFilter, currentOption );

            // Get filtered data
            const filteredRecords: string[] = [];
            await setup.functions.dataContainsInColumn( ColumnNo, filteredRecords );

            // Validate values
            for (const value of filteredRecords) {

                if (value !== currentOption) {

                    console.log(
                        `Selected Filter: "${currentOption}" | Expected Value: "${currentOption}" | Actual Value: "${value}"`
                    );
                }

                expect(value).toBe(currentOption);
            }

            // Validate count
            if (filteredRecords.length !== expectedCount) {

                console.log(
                    `Selected Filter: "${currentOption}" | Expected Count: ${expectedCount} | Actual Count: ${filteredRecords.length}`
                );
            }

            expect(filteredRecords.length).toBe(expectedCount);

        });

    }


        await setup.functions.fullReload();

});







test('TC_Verify_Revenue_Filter_All_Tab', async () => {

       const nthFilter = 5;
       const ColumnNo = 6;

    const filterOptions: string[] = (await setup.thisPageFunctions.fetchFilterOptions(nthFilter)).filter((option: string) => option !== 'Select All');

    for (const option of filterOptions) {

        // Apply Filter
        await setup.thisPageFunctions.applyDropdownFilter(nthFilter, option);

        const allRecords: string[] = [];

        

        await setup.functions.dataContainsInColumn(ColumnNo, allRecords);

        // Validate
        for (const revenueValue of allRecords) {

            const revenue = Number(revenueValue.replace(/[$,]/g, '') );

            if (option === 'Revenue > 0') {

                if (!(revenue > 0)) {

                    console.log(
                        `Filter: ${option} | Actual Revenue: ${revenueValue}`
                    );
                }

                expect(revenue > 0).toBeTruthy();
            }
            else {

                if (!(revenue <= 0)) {

                    console.log(
                        `Filter: ${option} | Actual Revenue: ${revenueValue}`
                    );
                }

                expect(revenue <= 0).toBeTruthy();
            }
        }

    }
});








test('TC_Verify_ProductType_Dropdown_Filter_Trail_Tab', async ({ }) => {

    await setup.thisPageFunctions.switchTab(setup.thisPageTab.TrialTab);

   const nthFilter = 0;
    const ColumnNo = 8;

    const allRecords: string[] = [];

    // Get full dataset
    await setup.functions.dataContainsInColumn( ColumnNo, allRecords );

    

    // Fetch dropdown values
    const options = await setup.thisPageFunctions.fetchFilterOptions( nthFilter );

    // Validate each dropdown option
    for (const currentOption of options.slice(1)) {

        await test.step(`Validate Product Type Filter : ${currentOption}`, async () => {

            

            // Calculate expected count
            const expectedCount = allRecords.filter( value => value === currentOption ).length;

            // Apply filter
            await setup.thisPageFunctions.applyDropdownFilter( nthFilter, currentOption );

            // Get filtered data
            const filteredRecords: string[] = [];
            await setup.functions.dataContainsInColumn( ColumnNo, filteredRecords );

            // Validate values
            for (const value of filteredRecords) {

                if (value !== currentOption) {
                    console.log(`Selected Filter: "${currentOption}" | Expected Value: "${currentOption}" | Actual Value: "${value}"`);
                }
                expect(value).toBe(currentOption);
            }

            // Validate count
            if (filteredRecords.length !== expectedCount) {

                console.log(`Selected Filter: "${currentOption}" | Expected Count: ${expectedCount} | Actual Count: ${filteredRecords.length}`);
            }

            expect(filteredRecords.length).toBe(expectedCount);

        });

    }
        await setup.functions.fullReload();
});


test('TC_Verify_Provisional_Dropdown_Filter_Trail_Tab', async ({ }) => {



    await setup.thisPageFunctions.switchTab(setup.thisPageTab.TrialTab);

    const nthFilter = 1;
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


test('TC_Verify_Plan_Dropdown_Filter_Trail_Tab', async ({ }) => {

    

    await setup.thisPageFunctions.switchTab(setup.thisPageTab.TrialTab);

   
const nthFilter = 2;
const ColumnNo = 5;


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


test('TC_Verify_PaymentInterval_Dropdown_Filter_Trail_Tab', async ({ }) => {


    await setup.thisPageFunctions.switchTab(setup.thisPageTab.TrialTab);

   const nthFilter = 3;
    const ColumnNo = 5;

    const allRecords: string[] = [];

    // Get full dataset
    await setup.functions.dataContainsInColumn(ColumnNo,allRecords);

    

    // Fetch dropdown values
    const options: string[] = (await setup.thisPageFunctions.fetchFilterOptions(nthFilter)).slice(1);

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


test('TC_Verify_TenantStatus_Dropdown_Filter_Trail_Tab', async ({ }) => {

    await setup.thisPageFunctions.switchTab(setup.thisPageTab.TrialTab);

    const nthFilter = 4;
    const ColumnNo = 4;

    const allRecords: string[] = [];

    // Get full dataset
    await setup.functions.dataContainsInColumn( ColumnNo, allRecords );

    

    // Fetch dropdown values
    const options = await setup.thisPageFunctions.fetchFilterOptions( nthFilter );

    // Validate each dropdown option
    for (const currentOption of options.slice(1)) {

        await test.step(`Validate Product Type Filter : ${currentOption}`, async () => {

            

            // Calculate expected count
            const expectedCount = allRecords.filter( value => value === currentOption ).length;

            // Apply filter
            await setup.thisPageFunctions.applyDropdownFilter( nthFilter, currentOption );

            // Get filtered data
            const filteredRecords: string[] = [];
            await setup.functions.dataContainsInColumn( ColumnNo, filteredRecords );

            // Validate values
            for (const value of filteredRecords) {

                if (value !== currentOption) {

                    console.log(
                        `Selected Filter: "${currentOption}" | Expected Value: "${currentOption}" | Actual Value: "${value}"`
                    );
                }

                expect(value).toBe(currentOption);
            }

            // Validate count
            if (filteredRecords.length !== expectedCount) {

                console.log(
                    `Selected Filter: "${currentOption}" | Expected Count: ${expectedCount} | Actual Count: ${filteredRecords.length}`
                );
            }

            expect(filteredRecords.length).toBe(expectedCount);

        });

    }


        await setup.functions.fullReload();
});


test('TC_Verify_Revenue_Filter_Trail_Tab', async ({ }) => {

    await setup.thisPageFunctions.switchTab(setup.thisPageTab.TrialTab);

     const nthFilter = 5;
       const ColumnNo = 6;

    const filterOptions: string[] = (await setup.thisPageFunctions.fetchFilterOptions(nthFilter)).filter((option: string) => option !== 'Select All');

    for (const option of filterOptions) {

        // Apply Filter
        await setup.thisPageFunctions.applyDropdownFilter(nthFilter, option);

        const allRecords: string[] = [];

        

        await setup.functions.dataContainsInColumn(ColumnNo, allRecords);

        // Validate
        for (const revenueValue of allRecords) {

            const revenue = Number(revenueValue.replace(/[$,]/g, '') );

            if (option === 'Revenue > 0') {

                if (!(revenue > 0)) {

                    console.log(
                        `Filter: ${option} | Actual Revenue: ${revenueValue}`
                    );
                }

                expect(revenue > 0).toBeTruthy();
            }
            else {

                if (!(revenue <= 0)) {

                    console.log(
                        `Filter: ${option} | Actual Revenue: ${revenueValue}`
                    );
                }

                expect(revenue <= 0).toBeTruthy();
            }
        }

    }
});




test('TC_Verify_ProductType_Dropdown_Filter_Active_Tab', async ({ }) => {

    await setup.thisPageFunctions.switchTab(setup.thisPageTab.ActiveTab);

    const nthFilter = 0;
    const ColumnNo = 8;

    const allRecords: string[] = [];

    // Get full dataset
    await setup.functions.dataContainsInColumn( ColumnNo, allRecords );

    

    // Fetch dropdown values
    const options = await setup.thisPageFunctions.fetchFilterOptions( nthFilter );

    // Validate each dropdown option
    for (const currentOption of options.slice(1)) {

        await test.step(`Validate Product Type Filter : ${currentOption}`, async () => {

            

            // Calculate expected count
            const expectedCount = allRecords.filter( value => value === currentOption ).length;

            // Apply filter
            await setup.thisPageFunctions.applyDropdownFilter( nthFilter, currentOption );

            // Get filtered data
            const filteredRecords: string[] = [];
            await setup.functions.dataContainsInColumn( ColumnNo, filteredRecords );

            // Validate values
            for (const value of filteredRecords) {

                if (value !== currentOption) {
                    console.log(`Selected Filter: "${currentOption}" | Expected Value: "${currentOption}" | Actual Value: "${value}"`);
                }
                expect(value).toBe(currentOption);
            }

            // Validate count
            if (filteredRecords.length !== expectedCount) {

                console.log(`Selected Filter: "${currentOption}" | Expected Count: ${expectedCount} | Actual Count: ${filteredRecords.length}`);
            }

            expect(filteredRecords.length).toBe(expectedCount);

        });

    }
        await setup.functions.fullReload();
});


test('TC_Verify_Provisional_Dropdown_Filter_Active_Tab', async ({ }) => {


    await setup.thisPageFunctions.switchTab(setup.thisPageTab.ActiveTab);

     const nthFilter = 1;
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


test('TC_Verify_Plan_Dropdown_Filter_Active_Tab', async ({ }) => {


    

    await setup.thisPageFunctions.switchTab(setup.thisPageTab.ActiveTab);

    
const nthFilter = 2;
const ColumnNo = 5;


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


test('TC_Verify_PaymentInterval_Dropdown_Filter_Active_Tab', async ({ }) => {



    await setup.thisPageFunctions.switchTab(setup.thisPageTab.ActiveTab);

   const nthFilter = 3;
    const ColumnNo = 5;

    const allRecords: string[] = [];

    // Get full dataset
    await setup.functions.dataContainsInColumn(ColumnNo,allRecords);

    

    // Fetch dropdown values
    const options: string[] = (await setup.thisPageFunctions.fetchFilterOptions(nthFilter)).slice(1);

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


test('TC_Verify_TenantStatus_Dropdown_Filter_Active_Tab', async ({ }) => {



    await setup.thisPageFunctions.switchTab(setup.thisPageTab.ActiveTab);

    const nthFilter = 4;
    const ColumnNo = 4;

    const allRecords: string[] = [];

    // Get full dataset
    await setup.functions.dataContainsInColumn( ColumnNo, allRecords );

    

    // Fetch dropdown values
    const options = await setup.thisPageFunctions.fetchFilterOptions( nthFilter );

    // Validate each dropdown option
    for (const currentOption of options.slice(1)) {

        await test.step(`Validate Product Type Filter : ${currentOption}`, async () => {

            

            // Calculate expected count
            const expectedCount = allRecords.filter( value => value === currentOption ).length;

            // Apply filter
            await setup.thisPageFunctions.applyDropdownFilter( nthFilter, currentOption );

            // Get filtered data
            const filteredRecords: string[] = [];
            await setup.functions.dataContainsInColumn( ColumnNo, filteredRecords );

            // Validate values
            for (const value of filteredRecords) {

                if (value !== currentOption) {

                    console.log(
                        `Selected Filter: "${currentOption}" | Expected Value: "${currentOption}" | Actual Value: "${value}"`
                    );
                }

                expect(value).toBe(currentOption);
            }

            // Validate count
            if (filteredRecords.length !== expectedCount) {

                console.log(
                    `Selected Filter: "${currentOption}" | Expected Count: ${expectedCount} | Actual Count: ${filteredRecords.length}`
                );
            }

            expect(filteredRecords.length).toBe(expectedCount);

        });

    }


        await setup.functions.fullReload();
});


test('TC_Verify_Revenue_Filter_Active_Tab', async ({ }) => {


    await setup.thisPageFunctions.switchTab(setup.thisPageTab.ActiveTab);

    const nthFilter = 5;
       const ColumnNo = 6;

    const filterOptions: string[] = (await setup.thisPageFunctions.fetchFilterOptions(nthFilter)).filter((option: string) => option !== 'Select All');

    for (const option of filterOptions) {

        // Apply Filter
        await setup.thisPageFunctions.applyDropdownFilter(nthFilter, option);

        const allRecords: string[] = [];

        

        await setup.functions.dataContainsInColumn(ColumnNo, allRecords);

        // Validate
        for (const revenueValue of allRecords) {

            const revenue = Number(revenueValue.replace(/[$,]/g, '') );

            if (option === 'Revenue > 0') {

                if (!(revenue > 0)) {

                    console.log(
                        `Filter: ${option} | Actual Revenue: ${revenueValue}`
                    );
                }

                expect(revenue > 0).toBeTruthy();
            }
            else {

                if (!(revenue <= 0)) {

                    console.log(
                        `Filter: ${option} | Actual Revenue: ${revenueValue}`
                    );
                }

                expect(revenue <= 0).toBeTruthy();
            }
        }

    }
});




test('TC_Verify_ProductType_Dropdown_Filter_Suspended_Tab', async ({ }) => {

    await setup.thisPageFunctions.switchTab(setup.thisPageTab.SuspendedTab);

  const nthFilter = 0;
    const ColumnNo = 8;

    const allRecords: string[] = [];

    // Get full dataset
    await setup.functions.dataContainsInColumn( ColumnNo, allRecords );

    

    // Fetch dropdown values
    const options = await setup.thisPageFunctions.fetchFilterOptions( nthFilter );

    // Validate each dropdown option
    for (const currentOption of options.slice(1)) {

        await test.step(`Validate Product Type Filter : ${currentOption}`, async () => {

            

            // Calculate expected count
            const expectedCount = allRecords.filter( value => value === currentOption ).length;

            // Apply filter
            await setup.thisPageFunctions.applyDropdownFilter( nthFilter, currentOption );

            // Get filtered data
            const filteredRecords: string[] = [];
            await setup.functions.dataContainsInColumn( ColumnNo, filteredRecords );

            // Validate values
            for (const value of filteredRecords) {

                if (value !== currentOption) {
                    console.log(`Selected Filter: "${currentOption}" | Expected Value: "${currentOption}" | Actual Value: "${value}"`);
                }
                expect(value).toBe(currentOption);
            }

            // Validate count
            if (filteredRecords.length !== expectedCount) {

                console.log(`Selected Filter: "${currentOption}" | Expected Count: ${expectedCount} | Actual Count: ${filteredRecords.length}`);
            }

            expect(filteredRecords.length).toBe(expectedCount);

        });

    }
        await setup.functions.fullReload();
});


test('TC_Verify_Provisional_Dropdown_Filter_Suspended_Tab', async ({ }) => {



    await setup.thisPageFunctions.switchTab(setup.thisPageTab.SuspendedTab);

     const nthFilter = 1;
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


test('TC_Verify_Plan_Dropdown_Filter_Suspended_Tab', async ({ }) => {


    

    await setup.thisPageFunctions.switchTab(setup.thisPageTab.SuspendedTab);

    
const nthFilter = 2;
const ColumnNo = 5;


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


test('TC_Verify_PaymentInterval_Dropdown_Filter_Suspended_Tab', async ({ }) => {


    await setup.thisPageFunctions.switchTab(setup.thisPageTab.SuspendedTab);

    const nthFilter = 3;
    const ColumnNo = 5;

    const allRecords: string[] = [];

    // Get full dataset
    await setup.functions.dataContainsInColumn(ColumnNo,allRecords);

    

    // Fetch dropdown values
    const options: string[] = (await setup.thisPageFunctions.fetchFilterOptions(nthFilter)).slice(1);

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


test('TC_Verify_TenantStatus_Dropdown_Filter_Suspended_Tab', async ({ }) => {

    

    await setup.thisPageFunctions.switchTab(setup.thisPageTab.SuspendedTab);

    const nthFilter = 4;
    const ColumnNo = 4;

    const allRecords: string[] = [];

    // Get full dataset
    await setup.functions.dataContainsInColumn( ColumnNo, allRecords );

    

    // Fetch dropdown values
    const options = await setup.thisPageFunctions.fetchFilterOptions( nthFilter );

    // Validate each dropdown option
    for (const currentOption of options.slice(1)) {

        await test.step(`Validate Product Type Filter : ${currentOption}`, async () => {

            

            // Calculate expected count
            const expectedCount = allRecords.filter( value => value === currentOption ).length;

            // Apply filter
            await setup.thisPageFunctions.applyDropdownFilter( nthFilter, currentOption );

            // Get filtered data
            const filteredRecords: string[] = [];
            await setup.functions.dataContainsInColumn( ColumnNo, filteredRecords );

            // Validate values
            for (const value of filteredRecords) {

                if (value !== currentOption) {

                    console.log(
                        `Selected Filter: "${currentOption}" | Expected Value: "${currentOption}" | Actual Value: "${value}"`
                    );
                }

                expect(value).toBe(currentOption);
            }

            // Validate count
            if (filteredRecords.length !== expectedCount) {

                console.log(
                    `Selected Filter: "${currentOption}" | Expected Count: ${expectedCount} | Actual Count: ${filteredRecords.length}`
                );
            }

            expect(filteredRecords.length).toBe(expectedCount);

        });

    }


        await setup.functions.fullReload();
});


test('TC_Verify_Revenue_Filter_Suspended_Tab', async ({ }) => {


    await setup.thisPageFunctions.switchTab(setup.thisPageTab.SuspendedTab);

    const nthFilter = 5;
       const ColumnNo = 6;

    const filterOptions: string[] = (await setup.thisPageFunctions.fetchFilterOptions(nthFilter)).filter((option: string) => option !== 'Select All');

    for (const option of filterOptions) {

        // Apply Filter
        await setup.thisPageFunctions.applyDropdownFilter(nthFilter, option);

        const allRecords: string[] = [];

        

        await setup.functions.dataContainsInColumn(ColumnNo, allRecords);

        // Validate
        for (const revenueValue of allRecords) {

            const revenue = Number(revenueValue.replace(/[$,]/g, '') );

            if (option === 'Revenue > 0') {

                if (!(revenue > 0)) {

                    console.log(
                        `Filter: ${option} | Actual Revenue: ${revenueValue}`
                    );
                }

                expect(revenue > 0).toBeTruthy();
            }
            else {

                if (!(revenue <= 0)) {

                    console.log(
                        `Filter: ${option} | Actual Revenue: ${revenueValue}`
                    );
                }

                expect(revenue <= 0).toBeTruthy();
            }
        }

    }
});





test('TC_Verify_ProductType_Dropdown_Filter_Deleted_Tab', async ({ }) => {

    
    await setup.thisPageFunctions.switchTab(setup.thisPageTab.DeletedTab);

    const nthFilter = 0;
    const ColumnNo = 8;

    const allRecords: string[] = [];

    // Get full dataset
    await setup.functions.dataContainsInColumn( ColumnNo, allRecords );

    

    // Fetch dropdown values
    const options = await setup.thisPageFunctions.fetchFilterOptions( nthFilter );

    // Validate each dropdown option
    for (const currentOption of options.slice(1)) {

        await test.step(`Validate Product Type Filter : ${currentOption}`, async () => {

            

            // Calculate expected count
            const expectedCount = allRecords.filter( value => value === currentOption ).length;

            // Apply filter
            await setup.thisPageFunctions.applyDropdownFilter( nthFilter, currentOption );

            // Get filtered data
            const filteredRecords: string[] = [];
            await setup.functions.dataContainsInColumn( ColumnNo, filteredRecords );

            // Validate values
            for (const value of filteredRecords) {

                if (value !== currentOption) {
                    console.log(`Selected Filter: "${currentOption}" | Expected Value: "${currentOption}" | Actual Value: "${value}"`);
                }
                expect(value).toBe(currentOption);
            }

            // Validate count
            if (filteredRecords.length !== expectedCount) {

                console.log(`Selected Filter: "${currentOption}" | Expected Count: ${expectedCount} | Actual Count: ${filteredRecords.length}`);
            }

            expect(filteredRecords.length).toBe(expectedCount);

        });

    }
        await setup.functions.fullReload();

});


test('TC_Verify_Provisional_Dropdown_Filter_Deleted_Tab', async ({ }) => {



    await setup.thisPageFunctions.switchTab(setup.thisPageTab.DeletedTab);

    const nthFilter = 1;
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


test('TC_Verify_Plan_Dropdown_Filter_Deleted_Tab', async ({ }) => {


    

    await setup.thisPageFunctions.switchTab(setup.thisPageTab.DeletedTab)

    
const nthFilter = 2;
const ColumnNo = 5;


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


test('TC_Verify_PaymentInterval_Dropdown_Filter_Deleted_Tab', async ({ }) => {


    
    await setup.thisPageFunctions.switchTab(setup.thisPageTab.DeletedTab);

    const nthFilter = 3;
    const ColumnNo = 5;

    const allRecords: string[] = [];

    // Get full dataset
    await setup.functions.dataContainsInColumn(ColumnNo,allRecords);

    

    // Fetch dropdown values
    const options: string[] = (await setup.thisPageFunctions.fetchFilterOptions(nthFilter)).slice(1);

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


test('TC_Verify_TenantStatus_Dropdown_Filter_Deleted_Tab', async ({ }) => {


    
    await setup.thisPageFunctions.switchTab(setup.thisPageTab.DeletedTab);

    const nthFilter = 4;
    const ColumnNo = 4;

    const allRecords: string[] = [];

    // Get full dataset
    await setup.functions.dataContainsInColumn( ColumnNo, allRecords );

    

    // Fetch dropdown values
    const options = await setup.thisPageFunctions.fetchFilterOptions( nthFilter );

    // Validate each dropdown option
    for (const currentOption of options.slice(1)) {

        await test.step(`Validate Product Type Filter : ${currentOption}`, async () => {

            

            // Calculate expected count
            const expectedCount = allRecords.filter( value => value === currentOption ).length;

            // Apply filter
            await setup.thisPageFunctions.applyDropdownFilter( nthFilter, currentOption );

            // Get filtered data
            const filteredRecords: string[] = [];
            await setup.functions.dataContainsInColumn( ColumnNo, filteredRecords );

            // Validate values
            for (const value of filteredRecords) {

                if (value !== currentOption) {

                    console.log(
                        `Selected Filter: "${currentOption}" | Expected Value: "${currentOption}" | Actual Value: "${value}"`
                    );
                }

                expect(value).toBe(currentOption);
            }

            // Validate count
            if (filteredRecords.length !== expectedCount) {

                console.log(
                    `Selected Filter: "${currentOption}" | Expected Count: ${expectedCount} | Actual Count: ${filteredRecords.length}`
                );
            }

            expect(filteredRecords.length).toBe(expectedCount);

        });

    }


        await setup.functions.fullReload();
});




test('TC_Verify_Revenue_Filter_Deleted_Tab', async ({ }) => {


    
    await setup.thisPageFunctions.switchTab(setup.thisPageTab.DeletedTab);

    const nthFilter = 5;
       const ColumnNo = 6;

    const filterOptions: string[] = (await setup.thisPageFunctions.fetchFilterOptions(nthFilter)).filter((option: string) => option !== 'Select All');

    for (const option of filterOptions) {

        // Apply Filter
        await setup.thisPageFunctions.applyDropdownFilter(nthFilter, option);

        const allRecords: string[] = [];

        

        await setup.functions.dataContainsInColumn(ColumnNo, allRecords);

        // Validate
        for (const revenueValue of allRecords) {

            const revenue = Number(revenueValue.replace(/[$,]/g, '') );

            if (option === 'Revenue > 0') {

                if (!(revenue > 0)) {

                    console.log(
                        `Filter: ${option} | Actual Revenue: ${revenueValue}`
                    );
                }

                expect(revenue > 0).toBeTruthy();
            }
            else {

                if (!(revenue <= 0)) {

                    console.log(
                        `Filter: ${option} | Actual Revenue: ${revenueValue}`
                    );
                }

                expect(revenue <= 0).toBeTruthy();
            }
        }

    }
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

    await setup.page.reload();
    await setup.page.waitForLoadState('networkidle').catch(() => { });
    await setup.page.waitForTimeout(2000);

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
    await setup.page.reload();
    await setup.page.waitForLoadState('networkidle').catch(() => { });
    await setup.page.waitForTimeout(2000);
});



