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




test('TC_Verify_ProductType_Dropdown_Filter_All_Tab', async ({ }) => {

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

            await setup.functions.navigateToFirstPage();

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
        

});






test('TC_Verify_Provisional_Dropdown_Filter_All_Tab', async ({ }) => {

    const nthFilter = 1;
    const ColumnNo = 9;

    const allRecords: string[] = [];

    // Get complete dataset before filtering
    await setup.functions.dataContainsInColumn(ColumnNo,allRecords);

    console.log(allRecords)

    // Fetch dropdown values
    const options: string[] = (await setup.thisPageFunctions.fetchFilterOptions(nthFilter)).slice(1);

    // Validate each dropdown option
    for (const option of options) {

        await test.step(`Validate Provisional Filter : ${option}`, async () => {

            await setup.functions.navigateToFirstPage();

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


});









test('TC_Verify_Plan_Dropdown_Filter_All_Tab', async ({ }) => {


    

const nthFilter = 2;
const ColumnNo = 5;


let allRecords: string[] = [];

// Get full dataset
await setup.functions.dataContainsInColumn(ColumnNo,allRecords);

// Normalize records
const cleanedRecords =  setup.thisPageFunctions.filterPlanNameFromPlanColumn(allRecords)

// Get unique plans available in grid data
const availablePlans = [...new Set(cleanedRecords)];

// Fetch dropdown options and remove unwanted options
const options: string[] = (await setup.thisPageFunctions.fetchFilterOptions(nthFilter)).slice(1).filter((option: string) =>!['Active', 'Archived'].includes(option));

// Keep only plans that actually exist in the grid data
const filteredOptions = options.filter((option: string) =>availablePlans.includes(option));



await setup.functions.navigateToFirstPage();

// Validate each available plan
for (const option of filteredOptions) {

    await test.step(`Validate Plan Filter : ${option}`, async () => {

            await setup.functions.navigateToFirstPage();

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

                await setup.functions.navigateToFirstPage();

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

            await setup.functions.navigateToFirstPage();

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


        

});












test('TC_Verify_ServiceType_Dropdown_Filter_All_Tab', async ({ }) => {

    const nthFilter = 5;
    const ColumnNo = 10;

   const allRecords: string[] = [];

    // Get full dataset
    await setup.functions.dataContainsInColumn( ColumnNo, allRecords );

    // Fetch dropdown values
    const options = await setup.thisPageFunctions.fetchFilterOptions( nthFilter );

    // Validate each dropdown option
    for (const currentOption of options.slice(1)) {

        await test.step(`Validate Product Type Filter : ${currentOption}`, async () => {

            await setup.functions.navigateToFirstPage();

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

            await setup.functions.navigateToFirstPage();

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

            await setup.functions.navigateToFirstPage();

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



await setup.functions.navigateToFirstPage();

// Validate each available plan
for (const option of filteredOptions) {

    await test.step(`Validate Plan Filter : ${option}`, async () => {

            await setup.functions.navigateToFirstPage();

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

                await setup.functions.navigateToFirstPage();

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

            await setup.functions.navigateToFirstPage();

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


        
});


test('TC_Verify_ServiceType_Dropdown_Filter_Trail_Tab', async ({ }) => {

    await setup.thisPageFunctions.switchTab(setup.thisPageTab.TrialTab);

    const nthFilter = 5;
    const ColumnNo = 10;

   const allRecords: string[] = [];

    // Get full dataset
    await setup.functions.dataContainsInColumn( ColumnNo, allRecords );

    // Fetch dropdown values
    const options = await setup.thisPageFunctions.fetchFilterOptions( nthFilter );

    // Validate each dropdown option
    for (const currentOption of options.slice(1)) {

        await test.step(`Validate Product Type Filter : ${currentOption}`, async () => {

            await setup.functions.navigateToFirstPage();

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

            await setup.functions.navigateToFirstPage();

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

            await setup.functions.navigateToFirstPage();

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



await setup.functions.navigateToFirstPage();

// Validate each available plan
for (const option of filteredOptions) {

    await test.step(`Validate Plan Filter : ${option}`, async () => {

            await setup.functions.navigateToFirstPage();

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
    
});


test('TC_Verify_PaymentInterval_Dropdown_Filter_Active_Tab', async ({ }) => {



    await setup.thisPageFunctions.switchTab(setup.thisPageTab.ActiveTab);

   const nthFilter = 3;
    const ColumnNo = 5;

    const allRecords: string[] = [];

    // Get full dataset
    await setup.functions.dataContainsInColumn(ColumnNo,allRecords);

    await setup.functions.navigateToFirstPage();

    // Fetch dropdown values
    const options: string[] = (await setup.thisPageFunctions.fetchFilterOptions(nthFilter)).slice(1);

    // Validate each dropdown option
    for (const currentOption of options) {

        await test.step( `Validate Payment Interval Filter : ${currentOption}`, async () => {

                await setup.functions.navigateToFirstPage();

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

            await setup.functions.navigateToFirstPage();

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


        
});


test('TC_Verify_ServiceType_Dropdown_Filter_Active_Tab', async ({ }) => {


    await setup.thisPageFunctions.switchTab(setup.thisPageTab.ActiveTab);

    const nthFilter = 5;
    const ColumnNo = 10;

   const allRecords: string[] = [];

    // Get full dataset
    await setup.functions.dataContainsInColumn( ColumnNo, allRecords );


    // Fetch dropdown values
    const options = await setup.thisPageFunctions.fetchFilterOptions( nthFilter );

    // Validate each dropdown option
    for (const currentOption of options.slice(1)) {

        await test.step(`Validate Product Type Filter : ${currentOption}`, async () => {

            await setup.functions.navigateToFirstPage();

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

            await setup.functions.navigateToFirstPage();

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

            await setup.functions.navigateToFirstPage();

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



await setup.functions.navigateToFirstPage();

// Validate each available plan
for (const option of filteredOptions) {

    await test.step(`Validate Plan Filter : ${option}`, async () => {

            await setup.functions.navigateToFirstPage();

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

                await setup.functions.navigateToFirstPage();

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

            await setup.functions.navigateToFirstPage();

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


        
});


test('TC_Verify_ServiceType_Dropdown_Filter_Suspended_Tab', async ({ }) => {


    await setup.thisPageFunctions.switchTab(setup.thisPageTab.SuspendedTab);

    const nthFilter = 5;
    const ColumnNo = 10;

   const allRecords: string[] = [];

    // Get full dataset
    await setup.functions.dataContainsInColumn( ColumnNo, allRecords );

    // Fetch dropdown values
    const options = await setup.thisPageFunctions.fetchFilterOptions( nthFilter );

    // Validate each dropdown option
    for (const currentOption of options.slice(1)) {

        await test.step(`Validate Product Type Filter : ${currentOption}`, async () => {

            await setup.functions.navigateToFirstPage();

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

            await setup.functions.navigateToFirstPage();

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

            await setup.functions.navigateToFirstPage();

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



await setup.functions.navigateToFirstPage();

// Validate each available plan
for (const option of filteredOptions) {

    await test.step(`Validate Plan Filter : ${option}`, async () => {

            await setup.functions.navigateToFirstPage();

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

                await setup.functions.navigateToFirstPage();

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

            await setup.functions.navigateToFirstPage();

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


        
});




test('TC_Verify_ServiceType_Dropdown_Filter_Deleted_Tab', async ({ }) => {


    
    await setup.thisPageFunctions.switchTab(setup.thisPageTab.DeletedTab);

    const nthFilter = 5;
    const ColumnNo = 10;

   const allRecords: string[] = [];

    // Get full dataset
    await setup.functions.dataContainsInColumn( ColumnNo, allRecords );

    // Fetch dropdown values
    const options = await setup.thisPageFunctions.fetchFilterOptions( nthFilter );

    // Validate each dropdown option
    for (const currentOption of options.slice(1)) {

        await test.step(`Validate Product Type Filter : ${currentOption}`, async () => {

            await setup.functions.navigateToFirstPage();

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



