import { test, expect } from '@playwright/test';
import { defaultBrowser } from '../helpers/GlobalSetup';
import { site } from '../Utils/weblink';


let setup: Awaited<ReturnType<typeof defaultBrowser>>;

test.beforeAll(async () => {

    setup = await defaultBrowser();
    await setup.page.goto('https://dev-intranetweb.syncfusion.com/boldhub/bolddesk/tenants');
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

});


test.afterAll(async () => {
    await setup.page.close();
    await setup.browser.close();
});



test('TC_Verify_Default_DateRange_Applied_On_CreatedOn_Filter', async ({ }) => {


    await setup.functions.clickAndWait(setup.thisPageFilter.filterBtn);

    const ActualRange = await setup.thisPageFilter.SelectRange.nth(0).inputValue();

    await setup.functions.clickAndWait(setup.thisPageFilter.closeMoreFilterDialog.first());

    await setup.functions.waitForProcessing();

    // Calculate expected date range
    const today = new Date();

    const rangeStart = new Date();
    rangeStart.setDate(rangeStart.getDate() - 29);
    rangeStart.setHours(0, 0, 0, 0);

    const rangeEnd = new Date(today);
    rangeEnd.setHours(23, 59, 59, 999);

    const ExpectedRange = `${await setup.functions.siteDateFormat(rangeStart)} - ${await setup.functions.siteDateFormat(rangeEnd)}`;

    if (ExpectedRange != ActualRange) {
        console.log(
            `Created On field | Expected Range: ${ExpectedRange} Actual Range: ${ActualRange}`
        );
    }

    expect(ExpectedRange).toBe(ActualRange);

    const allDates: string[] = [];

    // Collect all values from Created On column
    await setup.functions.dataContainsInColumn(3, allDates);



    if (allDates.length >= 0) {

        // Validate all records
        for (const dateValue of allDates) {

            const actualDate = new Date(dateValue);

            const isWithinRange = actualDate.getTime() >= rangeStart.getTime() && actualDate.getTime() <= rangeEnd.getTime();

            expect(isWithinRange, `Expected Range: ${rangeStart.toLocaleString()} - ${rangeEnd.toLocaleString()}| Actual Date: ${actualDate.toLocaleString()}`).toBeTruthy();
        }

        console.log(`Successfully validated the Last 30 Days filter`);

    }
    else {
        console.log('No Records found')
    }



});


test('TC_Verify_CreatedOn_Range_Today', async ({ }) => {


    // Apply Today Filter
    await setup.functions.clickAndWait(setup.thisPageFilter.filterBtn);

    await setup.functions.clickAndWait(setup.thisPageFilter.calendarIcon);

    await setup.functions.clickAndWait(setup.thisPageFilter.defaultRangeSet.first());

    const ActualRange = await setup.thisPageFilter.SelectRange.nth(0).inputValue();

    await setup.functions.clickAndWait(setup.thisPageFilter.closeMoreFilterDialog.first());

    await setup.functions.waitForProcessing();

    // Calculate expected date range
    const today = new Date();

    const rangeStart = new Date(today);
    rangeStart.setHours(0, 0, 0, 0);

    const rangeEnd = new Date(today);
    rangeEnd.setHours(23, 59, 59, 999);

    const ExpectedRange = `${await setup.functions.siteDateFormat(rangeStart)} - ${await setup.functions.siteDateFormat(rangeEnd)}`;

    if (ExpectedRange != ActualRange) {
        console.log(
            `Created On field | Expected Range: ${ExpectedRange} Actual Range: ${ActualRange}`
        );
    }

    expect(ExpectedRange).toBe(ActualRange);

    const allDates: string[] = [];

    // Collect all values from Created On column
    await setup.functions.dataContainsInColumn(3, allDates);



    if (allDates.length >= 0) {

        // Validate all records
        for (const dateValue of allDates) {

            const actualDate = new Date(dateValue);

            const isWithinRange = actualDate.getTime() >= rangeStart.getTime() && actualDate.getTime() <= rangeEnd.getTime();

            expect(isWithinRange, `Expected Range: ${rangeStart.toLocaleString()} - ${rangeEnd.toLocaleString()}| Actual Date: ${actualDate.toLocaleString()}`).toBeTruthy();
        }

        console.log(`Successfully validated the Last 2 Days filter`);

    }
    else {
        console.log('No Records found')
    }

});





test('TC_Verify_CreatedOn_Range_Yesterday', async () => {


    // Apply Last 2 Days Filter
    await setup.functions.clickAndWait(setup.thisPageFilter.filterBtn);
    await setup.functions.clickAndWait(setup.thisPageFilter.calendarIcon);
    await setup.functions.clickAndWait(setup.thisPageFilter.defaultRangeSet.nth(1));
    const ActualRange = await setup.thisPageFilter.SelectRange.nth(0).inputValue();
    await setup.functions.clickAndWait(setup.thisPageFilter.closeMoreFilterDialog.first());
    await setup.functions.waitForProcessing();

    // Calculate expected date range
    const today = new Date();

    const rangeStart = new Date(today);
    rangeStart.setDate(today.getDate() - 1);
    rangeStart.setHours(0, 0, 0, 0);

    const rangeEnd = new Date(today);
    rangeEnd.setDate(today.getDate() - 1);
    rangeEnd.setHours(23, 59, 59, 999);

    const ExpectedRange = `${await setup.functions.siteDateFormat(rangeStart)} - ${await setup.functions.siteDateFormat(rangeEnd)}`;

    if (ExpectedRange != ActualRange) {
        console.log(`Created On field | Excepted Range: ${ExpectedRange} Actual Range ${ActualRange}`)
    }

    expect(ExpectedRange).toBe(ActualRange)


    const allDates: string[] = [];

    // Collect all values from Created On column
    await setup.functions.dataContainsInColumn(3, allDates);



    if (allDates.length >= 0) {

        // Validate all records
        for (const dateValue of allDates) {

            const actualDate = new Date(dateValue);

            expect(isNaN(actualDate.getTime()), `Invalid date format found: ${dateValue}`).toBeFalsy();

            const isWithinRange = actualDate.getTime() >= rangeStart.getTime() && actualDate.getTime() <= rangeEnd.getTime();

            expect(isWithinRange, `Expected Range: ${rangeStart.toLocaleString()} - ${rangeEnd.toLocaleString()}| Actual Date: ${actualDate.toLocaleString()}`).toBeTruthy();
        }

        console.log(`Successfully validated the Today filter`);

    }
    else {
        console.log('No Records found')
    }


});





test('TC_Verify_CreatedOn_Range_Last7Days', async ({ }) => {

    // Apply Last 7 Days Filter
    await setup.functions.clickAndWait(setup.thisPageFilter.filterBtn);

    await setup.functions.clickAndWait(setup.thisPageFilter.calendarIcon);

    await setup.functions.clickAndWait(setup.thisPageFilter.defaultRangeSet.nth(2));

    const ActualRange = await setup.thisPageFilter.SelectRange.nth(0).inputValue();

    await setup.functions.clickAndWait(setup.thisPageFilter.closeMoreFilterDialog.first());

    await setup.functions.waitForProcessing();

    // Calculate expected date range
    const today = new Date();

    const rangeStart = new Date(today);
    rangeStart.setDate(today.getDate() - 6);
    rangeStart.setHours(0, 0, 0, 0);

    const rangeEnd = new Date(today);
    rangeEnd.setHours(23, 59, 59, 999);

    const ExpectedRange = `${await setup.functions.siteDateFormat(rangeStart)} - ${await setup.functions.siteDateFormat(rangeEnd)}`;

    if (ExpectedRange != ActualRange) {
        console.log(`Created On field | Expected Range: ${ExpectedRange} Actual Range: ${ActualRange}`);
    }

    expect(ExpectedRange).toBe(ActualRange);

    const allDates: string[] = [];

    // Collect all values from Created On column
    await setup.thisPageFunctions.dataContainsInColumn(3, allDates);



    if (allDates.length >= 0) {

        // Validate all records
        for (const dateValue of allDates) {

            const actualDate = new Date(dateValue);

            const isWithinRange = actualDate.getTime() >= rangeStart.getTime() && actualDate.getTime() <= rangeEnd.getTime();

            expect(isWithinRange, `Expected Range: ${rangeStart.toLocaleString()} - ${rangeEnd.toLocaleString()}| Actual Date: ${actualDate.toLocaleString()}`).toBeTruthy();
        }

        console.log(`Successfully validated the Last 7 Days filter`);

    }
    else {
        console.log('No Records found')
    }

});


test('TC_Verify_CreatedOn_Range_ThisMonth', async ({ }) => {


    // Apply This Month Filter
    await setup.functions.clickAndWait(setup.thisPageFilter.filterBtn);

    await setup.functions.clickAndWait(setup.thisPageFilter.calendarIcon);

    await setup.functions.clickAndWait(setup.thisPageFilter.defaultRangeSet.nth(3));

    const ActualRange = await setup.thisPageFilter.SelectRange.nth(0).inputValue();

    await setup.functions.clickAndWait(setup.thisPageFilter.closeMoreFilterDialog.first());

    await setup.functions.waitForProcessing();

    // Calculate expected date range
    const today = new Date();

    const rangeStart = new Date(today.getFullYear(), today.getMonth(), 1);
    rangeStart.setHours(0, 0, 0, 0);

    const rangeEnd = new Date(today);
    rangeEnd.setHours(23, 59, 59, 999);

    const ExpectedRange = `${await setup.functions.siteDateFormat(rangeStart)} - ${await setup.functions.siteDateFormat(rangeEnd)}`;

    if (ExpectedRange != ActualRange) {
        console.log(
            `Created On field | Expected Range: ${ExpectedRange} Actual Range: ${ActualRange}`
        );
    }

    expect(ExpectedRange).toBe(ActualRange);

    const allDates: string[] = [];

    // Collect all values from Created On column
    await setup.functions.dataContainsInColumn(3, allDates);



    if (allDates.length >= 0) {

        // Validate all records
        for (const dateValue of allDates) {

            const actualDate = new Date(dateValue);

            const isWithinRange = actualDate.getTime() >= rangeStart.getTime() && actualDate.getTime() <= rangeEnd.getTime();

            expect(isWithinRange, `Expected Range: ${rangeStart.toLocaleString()} - ${rangeEnd.toLocaleString()}| Actual Date: ${actualDate.toLocaleString()}`).toBeTruthy();
        }

        console.log(`Successfully validated this Month filter`);

    }
    else {
        console.log('No Records found')
    }
});


test('TC_Verify_CreatedOn_Range_Last30Days', async ({ }) => {


    // Apply This Month Filter
    await setup.functions.clickAndWait(setup.thisPageFilter.filterBtn);

    await setup.functions.clickAndWait(setup.thisPageFilter.calendarIcon);

    await setup.functions.clickAndWait(setup.thisPageFilter.defaultRangeSet.nth(4));


    const ActualRange = await setup.thisPageFilter.SelectRange.nth(0).inputValue();

    await setup.functions.clickAndWait(setup.thisPageFilter.closeMoreFilterDialog.first());

    await setup.functions.waitForProcessing();

    // Calculate expected date range
    const today = new Date();

    const rangeStart = new Date();
    rangeStart.setDate(rangeStart.getDate() - 29);
    rangeStart.setHours(0, 0, 0, 0);

    const rangeEnd = new Date(today);
    rangeEnd.setHours(23, 59, 59, 999);

    const ExpectedRange = `${await setup.functions.siteDateFormat(rangeStart)} - ${await setup.functions.siteDateFormat(rangeEnd)}`;

    if (ExpectedRange != ActualRange) {
        console.log(
            `Created On field | Expected Range: ${ExpectedRange} Actual Range: ${ActualRange}`
        );
    }

    expect(ExpectedRange).toBe(ActualRange);

    const allDates: string[] = [];

    // Collect all values from Created On column
    await setup.functions.dataContainsInColumn(3, allDates);



    if (allDates.length >= 0) {

        // Validate all records
        for (const dateValue of allDates) {

            const actualDate = new Date(dateValue);

            const isWithinRange = actualDate.getTime() >= rangeStart.getTime() && actualDate.getTime() <= rangeEnd.getTime();

            expect(isWithinRange, `Expected Range: ${rangeStart.toLocaleString()} - ${rangeEnd.toLocaleString()}| Actual Date: ${actualDate.toLocaleString()}`).toBeTruthy();
        }

        console.log(`Successfully validated the Last 30 Days filter`);

    }
    else {
        console.log('No Records found')
    }

});


test('TC_Verify_CreatedOn_Range_LastMonth', async ({ }) => {


    // Apply Last Month Filter
    await setup.functions.clickAndWait(setup.thisPageFilter.filterBtn);

    await setup.functions.clickAndWait(setup.thisPageFilter.calendarIcon);

    await setup.functions.clickAndWait(setup.thisPageFilter.defaultRangeSet.nth(5));

    const ActualRange = await setup.thisPageFilter.SelectRange.nth(0).inputValue();

    await setup.functions.clickAndWait(setup.thisPageFilter.closeMoreFilterDialog.first());

    await setup.functions.waitForProcessing();

    // Calculate expected date range
    const today = new Date();

    const rangeStart = new Date(
        today.getFullYear(),
        today.getMonth() - 1,
        1
    );
    rangeStart.setHours(0, 0, 0, 0);

    const rangeEnd = new Date(
        today.getFullYear(),
        today.getMonth(),
        0
    );
    rangeEnd.setHours(23, 59, 59, 999);

    const ExpectedRange = `${await setup.functions.siteDateFormat(rangeStart)} - ${await setup.functions.siteDateFormat(rangeEnd)}`;

    if (ExpectedRange != ActualRange) {
        console.log(
            `Created On field | Expected Range: ${ExpectedRange} Actual Range: ${ActualRange}`
        );
    }

    expect(ExpectedRange).toBe(ActualRange);

    const allDates: string[] = [];

    // Collect all values from Created On column
    await setup.functions.dataContainsInColumn(3, allDates);



    if (allDates.length >= 0) {

        // Validate all records
        for (const dateValue of allDates) {

            const actualDate = new Date(dateValue);

            const isWithinRange = actualDate.getTime() >= rangeStart.getTime() && actualDate.getTime() <= rangeEnd.getTime();

            expect(isWithinRange, `Expected Range: ${rangeStart.toLocaleString()} - ${rangeEnd.toLocaleString()}| Actual Date: ${actualDate.toLocaleString()}`).toBeTruthy();
        }

        console.log(`Successfully validated the Last Month filter`);

    }
    else {
        console.log('No Records found')
    }


});


test('TC_Verify_CreatedOn_Range_LastYear', async ({ }) => {

    // Apply Last Year Filter
    await setup.functions.clickAndWait(setup.thisPageFilter.filterBtn);

    await setup.functions.clickAndWait(setup.thisPageFilter.calendarIcon);

    await setup.functions.clickAndWait(setup.thisPageFilter.defaultRangeSet.nth(6));

    const ActualRange =
        await setup.thisPageFilter.SelectRange.nth(0).inputValue();

    await setup.functions.clickAndWait(
        setup.thisPageFilter.closeMoreFilterDialog.first()
    );

    await setup.functions.waitForProcessing();

    // Calculate expected date range
    const today = new Date();

    const rangeStart = new Date(
        today.getFullYear() - 1, 0, 1);

    rangeStart.setHours(0, 0, 0, 0);

    const rangeEnd = new Date(today.getFullYear() - 1, 11, 31);

    rangeEnd.setHours(23, 59, 59, 999);

    const ExpectedRange =
        `${await setup.functions.siteDateFormat(rangeStart)} - ${await setup.functions.siteDateFormat(rangeEnd)}`;

    if (ExpectedRange != ActualRange) {

        console.log(
            `Created On field | Expected Range: ${ExpectedRange} Actual Range: ${ActualRange}`
        );
    }

    expect(ExpectedRange).toBe(ActualRange);

    const allDates: string[] = [];

    // Collect all values from Created On column
    await setup.functions.dataContainsInColumn(3, allDates);
    console.log(allDates)

    if (allDates.length > 0) {

        // Validate all records
        for (const dateValue of allDates) {

            const actualDate = new Date(dateValue);

            const isWithinRange =
                actualDate.getTime() >= rangeStart.getTime() &&
                actualDate.getTime() <= rangeEnd.getTime();

            expect(
                isWithinRange,
                `Expected Range: ${rangeStart.toLocaleString()} - ${rangeEnd.toLocaleString()} | Actual Date: ${actualDate.toLocaleString()}`
            ).toBeTruthy();
        }

        console.log(
            'Successfully validated the Last Year filter'
        );
    }
    else {

        console.log('No Records found');
    }
});




test('TC_Verify_CreatedOn_Range_currentYear', async ({ }) => {


    // Apply Last 90 Days Filter
    await setup.functions.clickAndWait(setup.thisPageFilter.filterBtn);

    await setup.functions.clickAndWait(setup.thisPageFilter.calendarIcon);

    await setup.functions.clickAndWait(setup.thisPageFilter.defaultRangeSet.nth(7));

    const ActualRange = await setup.thisPageFilter.SelectRange.nth(0).inputValue();

    await setup.functions.clickAndWait(setup.thisPageFilter.closeMoreFilterDialog.first());

    await setup.functions.waitForProcessing();

    // Calculate expected date range
    const today = new Date();

    const rangeStart = new Date(today);
    rangeStart.setMonth(0); // January
    rangeStart.setDate(1);
    rangeStart.setHours(0, 0, 0, 0);

    const rangeEnd = new Date(today);
    rangeEnd.setHours(23, 59, 59, 999);

    const ExpectedRange = `${await setup.functions.siteDateFormat(rangeStart)} - ${await setup.functions.siteDateFormat(rangeEnd)}`;

    if (ExpectedRange != ActualRange) {
        console.log(
            `Created On field | Expected Range: ${ExpectedRange} Actual Range: ${ActualRange}`
        );
    }

    expect(ExpectedRange).toBe(ActualRange);

    const allDates: string[] = [];

    // Collect all values from Created On column
    await setup.functions.dataContainsInColumn(3, allDates);



    if (allDates.length >= 0) {

        // Validate all records
        for (const dateValue of allDates) {

            const actualDate = new Date(dateValue);

            const isWithinRange = actualDate.getTime() >= rangeStart.getTime() && actualDate.getTime() <= rangeEnd.getTime();

            expect(isWithinRange, `Expected Range: ${rangeStart.toLocaleString()} - ${rangeEnd.toLocaleString()}| Actual Date: ${actualDate.toLocaleString()}`).toBeTruthy();
        }

        console.log(`Successfully validated the Last 90 Days filter`);

    }
    else {
        console.log('No Records found')
    }

});


test('TC_Verify_CreatedOn_Range_Custom', async ({ }) => {


    const customRange = '1/1/2025 - 12/31/2025';

    await setup.page.locator('.body-section').first().waitFor({ state: 'visible' });

    await setup.functions.waitForProcessing();

    // Apply Custom Range Filter
    await setup.thisPageFilter.setCustomRange(customRange);

    const ActualRange = await setup.thisPageFilter.SelectRange.nth(0).inputValue();

    await setup.functions.waitForProcessing();

    // Parse Date Range
    const [start, end] = customRange.split('-').map(value => value.trim());

    const [startMonth, startDay, startYear] = start.split('/');

    const [endMonth, endDay, endYear] = end.split('/');

    const rangeStart = new Date(
        Number(startYear),
        Number(startMonth) - 1,
        Number(startDay)
    );
    rangeStart.setHours(0, 0, 0, 0);

    const rangeEnd = new Date(
        Number(endYear),
        Number(endMonth) - 1,
        Number(endDay)
    );
    rangeEnd.setHours(23, 59, 59, 999);

    const ExpectedRange = `${await setup.functions.siteDateFormat(rangeStart)} - ${await setup.functions.siteDateFormat(rangeEnd)}`;

    if (ExpectedRange != ActualRange) {
        console.log(
            `Created On field | Expected Range: ${ExpectedRange} Actual Range: ${ActualRange}`
        );
    }

    expect(ExpectedRange).toBe(ActualRange);

    const allDates: string[] = [];

    // Collect all values from Created On column
    await setup.functions.dataContainsInColumn(3, allDates);



    if (allDates.length >= 0) {

        // Validate all records
        for (const dateValue of allDates) {

            const actualDate = new Date(dateValue);

            const isWithinRange = actualDate.getTime() >= rangeStart.getTime() && actualDate.getTime() <= rangeEnd.getTime();

            expect(isWithinRange, `Expected Range: ${rangeStart.toLocaleString()} - ${rangeEnd.toLocaleString()}| Actual Date: ${actualDate.toLocaleString()}`).toBeTruthy();
        }

        console.log(`Successfully validated the Custom range filter`);

    }
    else {
        console.log('No Records found')
    }

});

