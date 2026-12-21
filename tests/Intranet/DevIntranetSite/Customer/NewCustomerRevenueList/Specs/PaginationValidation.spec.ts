import { test, expect } from '@playwright/test';
import { defaultBrowser } from '../helpers/GlobalSetup';
import { site } from '../Utils/weblink';
import { PAGE_SIZE } from '../Utils/functions';

/**
 * Pagination validation on the verification range 06/01/2020 - 01/31/2027 (page size 50).
 * That range may hold one page (19 records when written) or several. Tests that need more than
 * one page skip themselves with a reason when the data has only one.
 */

let setup: Awaited<ReturnType<typeof defaultBrowser>>;

test.beforeAll(async () => {
    setup = await defaultBrowser();
    await setup.thisPageFunctions.openPage(site.Dev_NewCustomerRevenueList);
});

test.afterEach(async () => {
    await setup.thisPageFunctions.restoreState();
});

test.afterAll(async () => {
    await setup.page.close();
    await setup.browser.close();
});


test('TC_Verify_Record_Counter_On_First_Page', async () => {

    const c = await setup.thisPageFunctions.readPagerCounter();
    const rows = await setup.thisPageLocators.gridRows.count();
    console.log(`Counter: ${c.start} - ${c.end} of ${c.total} | rows on page: ${rows}`);

    expect(c.total).toBeGreaterThan(0);
    expect(c.start).toBe(1);
    expect(c.page).toBe(1);
    expect(c.end).toBe(Math.min(PAGE_SIZE, c.total));
    expect(rows).toBe(c.end);
});


test('TC_Verify_First_And_Previous_Are_Disabled_On_First_Page', async () => {

    await expect(setup.paginationLocators.IsFirstPageDisabled).toBeVisible();
    await expect(setup.paginationLocators.IsPreviousPageDisabled).toBeVisible();
});


test('TC_Verify_Next_And_Last_Are_Disabled_When_Only_One_Page', async () => {

    const { total } = await setup.thisPageFunctions.readPagerCounter();
    test.skip(total > PAGE_SIZE, 'More than one page in this range');

    await expect(setup.paginationLocators.IsNextPageDisabled).toBeVisible();
    await expect(setup.paginationLocators.IsLastPageDisabled).toBeVisible();
});


test('TC_Verify_Bottom_Pagination_Next_Previous_And_Count', async () => {

    test.setTimeout(600000);

    const first = await setup.thisPageFunctions.readPagerCounter();
    test.skip(first.total <= PAGE_SIZE, 'Single page in this range; navigation not applicable');

    let seen = 0;
    let page = 1;

    // Forward through every page
    while (true) {
        const c = await setup.thisPageFunctions.readPagerCounter();
        const rows = await setup.thisPageLocators.gridRows.count();
        seen += rows;

        expect(c.page).toBe(page);
        expect(c.start).toBe((page - 1) * PAGE_SIZE + 1);
        expect(c.end).toBe(c.start + rows - 1);

        if (await setup.paginationLocators.IsNextPageDisabled.isVisible()) {
            expect(c.end).toBe(c.total);
            break;
        }
        await setup.thisPageFunctions.clickAndWait(setup.paginationLocators.goToNextPageBtn);
        await setup.thisPageFunctions.waitGridReady();
        page++;
    }
    expect(seen).toBe(first.total);

    // Backward to the first page
    while (!(await setup.paginationLocators.IsFirstPageDisabled.isVisible())) {
        await setup.thisPageFunctions.clickAndWait(setup.paginationLocators.goToPreviousPageBtn);
        await setup.thisPageFunctions.waitGridReady();
        page--;

        const c = await setup.thisPageFunctions.readPagerCounter();
        expect(c.page).toBe(page);
        expect(c.start).toBe((page - 1) * PAGE_SIZE + 1);
    }
    expect(page).toBe(1);
});


test('TC_Verify_Top_Pagination_Next_And_Previous_Buttons', async () => {

    const first = await setup.thisPageFunctions.readPagerCounter();
    test.skip(first.total <= PAGE_SIZE, 'Single page in this range; navigation not applicable');

    await setup.thisPageFunctions.clickAndWait(setup.paginationLocators.NextPageBtn);
    await setup.thisPageFunctions.waitGridReady();
    let c = await setup.thisPageFunctions.readPagerCounter();
    expect(c.page).toBe(2);
    expect(c.start).toBe(PAGE_SIZE + 1);

    await setup.thisPageFunctions.clickAndWait(setup.paginationLocators.PreviousPageBtn);
    await setup.thisPageFunctions.waitGridReady();
    c = await setup.thisPageFunctions.readPagerCounter();
    expect(c.page).toBe(1);
    expect(c.start).toBe(1);
});


test('TC_Verify_Last_And_First_Page_Buttons', async () => {

    const first = await setup.thisPageFunctions.readPagerCounter();
    test.skip(first.total <= PAGE_SIZE, 'Single page in this range; navigation not applicable');

    await setup.thisPageFunctions.clickAndWait(setup.paginationLocators.LastPageBtn);
    await setup.thisPageFunctions.waitGridReady();
    let c = await setup.thisPageFunctions.readPagerCounter();
    expect(c.page).toBe(Math.ceil(first.total / PAGE_SIZE));
    expect(c.end).toBe(c.total);

    await setup.thisPageFunctions.clickAndWait(setup.paginationLocators.FirstPageBtn);
    await setup.thisPageFunctions.waitGridReady();
    c = await setup.thisPageFunctions.readPagerCounter();
    expect(c.page).toBe(1);
    expect(c.start).toBe(1);
});


test('TC_Verify_Counter_Updates_When_Range_Changes', async () => {

    const base = await setup.thisPageFunctions.readPagerCounter();

    await setup.thisPageFunctions.setOppClosedRange('1/1/2023 - 12/31/2023');

    const narrow = await setup.thisPageFunctions.readPagerCounter();
    const rows = await setup.thisPageLocators.gridRows.count();
    console.log(`Base total ${base.total} | 2023 total ${narrow.total}`);

    expect(narrow.total).toBeLessThanOrEqual(base.total);
    if (narrow.total > 0) {
        expect(narrow.start).toBe(1);
        expect(narrow.end).toBe(Math.min(PAGE_SIZE, narrow.total));
        expect(rows).toBe(narrow.end);
    }
});


test('TC_Verify_Page_Resets_To_First_Page_When_Filter_Changes', async () => {

    const base = await setup.thisPageFunctions.readPagerCounter();
    test.skip(base.total <= PAGE_SIZE, 'Needs more than one page to leave page 1');

    await setup.thisPageFunctions.clickAndWait(setup.paginationLocators.goToNextPageBtn);
    await setup.thisPageFunctions.waitGridReady();
    expect((await setup.thisPageFunctions.readPagerCounter()).page).toBe(2);

    await setup.thisPageFunctions.setCheckbox(setup.thisPageFilter.fortune500Checkbox, true);
    expect((await setup.thisPageFunctions.readPagerCounter()).page).toBe(1);
});
