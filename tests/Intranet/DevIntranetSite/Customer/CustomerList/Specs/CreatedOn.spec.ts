import { test, expect, BrowserContext, Page } from '@playwright/test';
import { siteDateFormat, defaultBrowser } from '../helpers/GlobalSetup'
import { GridLocators } from '../../../../../../Common/CommonLocators/gridLocators';
import { CommonFunctions } from '../../../../../../Common/CommonFunctions/commonFunctions';
import { CommonPaginationFunctions } from '../../../../../../Common/CommonFunctions/paginationFunctions';
import { ThisPageFilter } from '../helpers/Filter';
import { Tab } from '../helpers/Tab';
import { Functions } from '../Utils/functions';
import { site} from '../Utils/weblink'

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





test('TC_Verify_CreatedOn_Range_Today', async ({ }) => {


    // Apply Today Filter
    await thisPageFilter.SetTodayRange();
    const ActualRange = await thisPageFilter.SelectRange.inputValue();

    // Calculate expected date range
    const today = new Date();

    const rangeStart = new Date(today);
    rangeStart.setHours(0, 0, 0, 0);

    const rangeEnd = new Date(today);
    rangeEnd.setHours(23, 59, 59, 999);

    const ExpectedRange = `${await siteDateFormat(rangeStart)} - ${await siteDateFormat(rangeEnd)}`;

    if (ExpectedRange != ActualRange) {
        console.log(
            `Created On field | Expected Range: ${ExpectedRange} Actual Range: ${ActualRange}`
        );
    }

    expect(ExpectedRange).toBe(ActualRange);

    const allDates: string[] = [];

    // Collect all values from Created On column
    await functions.dataContainsInColumn(9, allDates);



    if (allDates.length >= 0) {

        // Validate all records
        for (const dateValue of allDates) {

            const actualDate = new Date(dateValue);

            const isWithinRange = actualDate.getTime() >= rangeStart.getTime() && actualDate.getTime() <= rangeEnd.getTime();

            expect(isWithinRange, `Expected Range: ${rangeStart.toLocaleString()} - ${rangeEnd.toLocaleString()}| Actual Date: ${actualDate.toLocaleString()}`).toBeTruthy();
        }

        console.log(`Successfully validated the Today Days filter`);

    }
    else {
        console.log('No Records found')
    }

});





test('TC_Verify_CreatedOn_Range_Yesterday', async () => {

    // Apply Today Filter
    await thisPageFilter.SetTodayRange();
    const ActualRange = await thisPageFilter.SelectRange.inputValue();

    // Calculate expected date range
    const today = new Date();

    const rangeStart = new Date(today);
    rangeStart.setDate(today.getDate() - 1);
    rangeStart.setHours(0, 0, 0, 0);

    const rangeEnd = new Date(today);
    rangeEnd.setDate(today.getDate() - 1);
    rangeEnd.setHours(23, 59, 59, 999);

    const ExpectedRange = `${await siteDateFormat(rangeStart)} - ${await siteDateFormat(rangeEnd)}`;

    if (ExpectedRange != ActualRange) {
        console.log(`Created On field | Excepted Range: ${ExpectedRange} Actual Range ${ActualRange}`)
    }

    expect(ExpectedRange).toBe(ActualRange)


    const allDates: string[] = [];

    // Collect all values from Created On column
    await functions.dataContainsInColumn(9, allDates);



    if (allDates.length >= 0) {

        // Validate all records
        for (const dateValue of allDates) {

            const actualDate = new Date(dateValue);

            expect(isNaN(actualDate.getTime()), `Invalid date format found: ${dateValue}`).toBeFalsy();

            const isWithinRange = actualDate.getTime() >= rangeStart.getTime() && actualDate.getTime() <= rangeEnd.getTime();

            expect(isWithinRange, `Expected Range: ${rangeStart.toLocaleString()} - ${rangeEnd.toLocaleString()}| Actual Date: ${actualDate.toLocaleString()}`).toBeTruthy();
        }

        console.log(`Successfully validated the Yesterday filter`);

    }
    else {
        console.log('No Records found')
    }


});





test('TC_Verify_CreatedOn_Range_Last3Days', async ({ }) => {

        // Apply Today Filter
    await thisPageFilter.SetLast3DaysRange();
    const ActualRange = await thisPageFilter.SelectRange.inputValue();

    // Calculate expected date range
    const today = new Date();

    const rangeStart = new Date(today);
    rangeStart.setDate(today.getDate() - 2);
    rangeStart.setHours(0, 0, 0, 0);

    const rangeEnd = new Date(today);
    rangeEnd.setHours(23, 59, 59, 999);

    const ExpectedRange = `${await siteDateFormat(rangeStart)} - ${await siteDateFormat(rangeEnd)}`;

    if (ExpectedRange != ActualRange) {
        console.log(`Created On field | Expected Range: ${ExpectedRange} Actual Range: ${ActualRange}`);
    }

    expect(ExpectedRange).toBe(ActualRange);

    const allDates: string[] = [];

    // Collect all values from Created On column
    await functions.dataContainsInColumn(9, allDates);



    if (allDates.length >= 0) {

        // Validate all records
        for (const dateValue of allDates) {

            const actualDate = new Date(dateValue);

            const isWithinRange = actualDate.getTime() >= rangeStart.getTime() && actualDate.getTime() <= rangeEnd.getTime();

            expect(isWithinRange, `Expected Range: ${rangeStart.toLocaleString()} - ${rangeEnd.toLocaleString()}| Actual Date: ${actualDate.toLocaleString()}`).toBeTruthy();
        }

        console.log(`Successfully validated the Last 3 Days filter`);

    }
    else {
        console.log('No Records found')
    }

});


test('TC_Verify_CreatedOn_Range_ThisMonth', async ({ }) => {


        // Apply Today Filter
    await thisPageFilter.SetThisMonthRange();
    const ActualRange = await thisPageFilter.SelectRange.inputValue();

    // Calculate expected date range
    const today = new Date();

    const rangeStart = new Date(today.getFullYear(), today.getMonth(), 1);
    rangeStart.setHours(0, 0, 0, 0);

    const rangeEnd = new Date(today);
    rangeEnd.setHours(23, 59, 59, 999);

    const ExpectedRange = `${await siteDateFormat(rangeStart)} - ${await siteDateFormat(rangeEnd)}`;

    if (ExpectedRange != ActualRange) {
        console.log(
            `Created On field | Expected Range: ${ExpectedRange} Actual Range: ${ActualRange}`
        );
    }

    expect(ExpectedRange).toBe(ActualRange);

    const allDates: string[] = [];

    // Collect all values from Created On column
    await functions.dataContainsInColumn(9, allDates);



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




test('TC_Verify_CreatedOn_Range_LastMonth', async ({ }) => {


        // Apply Today Filter
    await thisPageFilter.SetLastMonthRange();
    const ActualRange = await thisPageFilter.SelectRange.inputValue();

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

    const ExpectedRange = `${await siteDateFormat(rangeStart)} - ${await siteDateFormat(rangeEnd)}`;

    if (ExpectedRange != ActualRange) {
        console.log(
            `Created On field | Expected Range: ${ExpectedRange} Actual Range: ${ActualRange}`
        );
    }

    expect(ExpectedRange).toBe(ActualRange);

    const allDates: string[] = [];

    // Collect all values from Created On column
    await functions.dataContainsInColumn(9, allDates);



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


test('TC_Verify_CreatedOn_Range_currentYear', async ({ }) => {


        // Apply Today Filter
    await thisPageFilter.SetCurrentYearRange();
    const ActualRange = await thisPageFilter.SelectRange.inputValue();

    // Calculate expected date range
    const today = new Date();

    const rangeStart = new Date(today);
    rangeStart.setMonth(0); // January
    rangeStart.setDate(1);
    rangeStart.setHours(0, 0, 0, 0);

    const rangeEnd = new Date(today);
    rangeEnd.setHours(23, 59, 59, 999);

    const ExpectedRange = `${await siteDateFormat(rangeStart)} - ${await siteDateFormat(rangeEnd)}`;

    if (ExpectedRange != ActualRange) {
        console.log(
            `Created On field | Expected Range: ${ExpectedRange} Actual Range: ${ActualRange}`
        );
    }

    expect(ExpectedRange).toBe(ActualRange);

    const allDates: string[] = [];

    // Collect all values from Created On column
    await functions.dataContainsInColumn(9, allDates);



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

        // Apply Today Filter
    await thisPageFilter.setCustomRange(customRange);
    const ActualRange = await thisPageFilter.SelectRange.inputValue();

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

    const ExpectedRange = `${await siteDateFormat(rangeStart)} - ${await siteDateFormat(rangeEnd)}`;

    if (ExpectedRange != ActualRange) {
        console.log(
            `Created On field | Expected Range: ${ExpectedRange} Actual Range: ${ActualRange}`
        );
    }

    expect(ExpectedRange).toBe(ActualRange);

    const allDates: string[] = [];

    // Collect all values from Created On column
    await functions.dataContainsInColumn(9, allDates);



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

