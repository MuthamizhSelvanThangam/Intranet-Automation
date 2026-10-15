import { test, expect } from '@playwright/test';
import { defaultBrowser} from '../helpers/GlobalSetup';
import { site} from '../Utils/weblink';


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

});


test.afterAll(async () => {
    await setup.page.close();
    await setup.browser.close();
});


test('TC_Verify_Bottom_Pagination_Next_Previous_And_Count', async ({ }) => {


    test.setTimeout(2000000);


    await setup.thisPageFilter.setCustomRange('1/1/2026 - 1/31/2026');


    let actualStartFrom = Number(await setup.paginationLocators.startFrom.innerText());
    let actualEndAt = Number(await setup.paginationLocators.endAt.innerText());
    let actualTotalNoOfItem = Number(await setup.paginationLocators.totalNoOfItem.innerText());
    let actualCurrentPage = Number(await setup.paginationLocators.currentPage.innerText());

    let expectedStartFrom = 1;
    let expectedEndAt = 0;
    let expectedCurrentPage = 1;
    let expectedTotalNoOfItem = 0;

    // Forward Pagination Validation
    while (true) {

        const currentPageRowCount = await setup.gridLocators.rowCells1.count();

        expectedTotalNoOfItem += currentPageRowCount;
        expectedEndAt += currentPageRowCount;

        actualStartFrom = Number(await setup.paginationLocators.startFrom.innerText());
        actualEndAt = Number(await setup.paginationLocators.endAt.innerText());
        actualCurrentPage = Number(await setup.paginationLocators.currentPage.innerText());

        console.log(`Page ${actualCurrentPage} | Expected: ${expectedStartFrom}-${expectedEndAt} | Actual: ${actualStartFrom}-${actualEndAt}`);

        expect(actualStartFrom).toBe(expectedStartFrom);
        expect(actualEndAt).toBe(expectedEndAt);
        expect(actualCurrentPage).toBe(expectedCurrentPage);

        const isNextPageDisabled = await setup.paginationLocators.IsNextPageDisabled.isVisible();

        if (isNextPageDisabled) {

            expect(actualEndAt).toBe(actualTotalNoOfItem);

            break;
        }

        await setup.functions.clickAndWait(setup.paginationLocators.goToNextPageBtn);

        await setup.functions.waitForProcessing();

        expectedCurrentPage++;
        expectedStartFrom += 50;
    }

    // Validate total records
    expect(actualTotalNoOfItem).toBe(expectedTotalNoOfItem);


    // Backward Pagination Validation
    while (true) {

        const isFirstPageDisabled = await setup.paginationLocators.IsFirstPageDisabled.isVisible();

        if (isFirstPageDisabled) {

            actualStartFrom = Number(await setup.paginationLocators.startFrom.innerText());
            actualCurrentPage = Number(await setup.paginationLocators.currentPage.innerText());

            expect(actualStartFrom).toBe(1);
            expect(actualCurrentPage).toBe(1);

            break;
        }

        await setup.functions.clickAndWait(setup.paginationLocators.goToPreviousPageBtn);

        await setup.functions.waitForProcessing();

        expectedCurrentPage--;
        expectedStartFrom -= 50;

        actualStartFrom = Number(await setup.paginationLocators.startFrom.innerText());
        actualEndAt = Number(await setup.paginationLocators.endAt.innerText());
        actualCurrentPage = Number(await setup.paginationLocators.currentPage.innerText());

        const currentPageRowCount = await setup.gridLocators.rowCells1.count();

        expectedEndAt -= currentPageRowCount;

        console.log(`Page ${actualCurrentPage} | Expected Start: ${expectedStartFrom} | Actual Start: ${actualStartFrom}`);

        expect(actualStartFrom).toBe(expectedStartFrom);
        expect(actualCurrentPage).toBe(expectedCurrentPage);
    }

    console.log('Bottom pagination is functioning properly');


});















test('TC_Verify_Top_Pagination_Next_Previous_Buttons_And_Count', async ({ }) => {


    test.setTimeout(2000000);


    await setup.thisPageFilter.setCustomRange('1/1/2026 - 1/31/2026');


    let actualStartFrom = Number(await setup.paginationLocators.startFrom.innerText());
    let actualEndAt = Number(await setup.paginationLocators.endAt.innerText());
    let actualTotalNoOfItem = Number(await setup.paginationLocators.totalNoOfItem.innerText());
    let actualCurrentPage = Number(await setup.paginationLocators.currentPage.innerText());

    let expectedStartFrom = 1;
    let expectedEndAt = 0;
    let expectedCurrentPage = 1;
    let expectedTotalNoOfItem = 0;

    // Forward Pagination Validation
    while (true) {

        const currentPageRowCount = await setup.gridLocators.rowCells1.count();

        expectedTotalNoOfItem += currentPageRowCount;
        expectedEndAt += currentPageRowCount;

        actualStartFrom = Number(await setup.paginationLocators.startFrom.innerText());
        actualEndAt = Number(await setup.paginationLocators.endAt.innerText());
        actualCurrentPage = Number(await setup.paginationLocators.currentPage.innerText());

        console.log(`Page ${actualCurrentPage} | Expected: ${expectedStartFrom}-${expectedEndAt} | Actual: ${actualStartFrom}-${actualEndAt}`);

        expect(actualStartFrom).toBe(expectedStartFrom);
        expect(actualEndAt).toBe(expectedEndAt);
        expect(actualCurrentPage).toBe(expectedCurrentPage);

        const isNextPageDisabled = await setup.paginationLocators.IsNextPageDisabled.isVisible();

        if (isNextPageDisabled) {

            expect(actualEndAt).toBe(actualTotalNoOfItem);

            break;
        }

        await setup.functions.clickAndWait(setup.paginationLocators.NextPageBtn);

        await setup.functions.waitForProcessing();

        expectedCurrentPage++;
        expectedStartFrom += 50;
    }

    // Validate total records
    expect(actualTotalNoOfItem).toBe(expectedTotalNoOfItem);


    // Backward Pagination Validation
    while (true) {

        const isFirstPageDisabled =
            await setup.paginationLocators.IsFirstPageDisabled.isVisible();

        if (isFirstPageDisabled) {

            actualStartFrom = Number(await setup.paginationLocators.startFrom.innerText());
            actualCurrentPage = Number(await setup.paginationLocators.currentPage.innerText());

            expect(actualStartFrom).toBe(1);
            expect(actualCurrentPage).toBe(1);

            break;
        }

        await setup.functions.clickAndWait(setup.paginationLocators.PreviousPageBtn);

        await setup.functions.waitForProcessing();

        expectedCurrentPage--;
        expectedStartFrom -= 50;

        actualStartFrom = Number(await setup.paginationLocators.startFrom.innerText());
        actualEndAt = Number(await setup.paginationLocators.endAt.innerText());
        actualCurrentPage = Number(await setup.paginationLocators.currentPage.innerText());

        const currentPageRowCount = await setup.gridLocators.rowCells1.count();

        expectedEndAt -= currentPageRowCount;

        console.log(`Page ${actualCurrentPage} | Expected Start: ${expectedStartFrom} | Actual Start: ${actualStartFrom}`);

        expect(actualStartFrom).toBe(expectedStartFrom);
        expect(actualCurrentPage).toBe(expectedCurrentPage);
    }

    console.log('Top pagination is functioning properly');

});
















test('TC_Verify_Top_X_Bottom_Pagination_and_Specficpage', async ({ }) => {


    const specficPage = '3';

    // Check if specific page number exists
    if (await setup.page.locator('.e-numericcontainer').getByText(specficPage).isVisible()) {

        // Click specific page number
        await setup.functions.clickAndWait(setup.page.locator('.e-numericcontainer').getByText(specficPage));
        await setup.functions.waitForProcessing()

        // Validate page selection
        expect(Number(await setup.paginationLocators.currentPage.innerText())).toBe(Number(specficPage));

        // Click next (top pagination)
        await setup.paginationLocators.goToNextPageBtn.click();
        await setup.functions.waitForProcessing()

        expect(Number(await setup.paginationLocators.currentPage.innerText())).toBe(Number(specficPage) + 1);

        // Click previous (top pagination)
        await setup.paginationLocators.goToPreviousPageBtn.click();
        await setup.functions.waitForProcessing()

        expect(Number(await setup.paginationLocators.currentPage.innerText())).toBe(Number(specficPage));

        // Bottom pagination next
        await setup.paginationLocators.NextPageBtn.click();
        await setup.functions.waitForProcessing()

        expect(Number(await setup.paginationLocators.currentPage.innerText())).toBe(Number(specficPage) + 1);

        // Bottom pagination previous
        await setup.paginationLocators.NextPageBtn.click();
        await setup.functions.waitForProcessing()

        expect(Number(await setup.paginationLocators.currentPage.innerText())).toBe(Number(specficPage));
    }

    console.log('Top X bottom pagination is funtioning properly');

});

