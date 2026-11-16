import { test, expect, BrowserContext, Page } from '@playwright/test';
import { defaultBrowser } from '../helpers/GlobalSetup';
import { site } from '../Utils/weblink';

let browser: BrowserContext;
let page: Page;
let setup: Awaited<ReturnType<typeof defaultBrowser>>;

// Columns: 1 Order ID | 2 Amount | ... | 10 Order On (EST) | 12 Customer ID |
// 13 Customer Name | 14 Company | 15 Known Company

test.beforeAll(async () => {

    setup = await defaultBrowser();
    await setup.page.goto(site.Dev_Orders);
    await setup.page.locator('.body-section').first().waitFor({ state: 'visible' });
    await setup.page.waitForLoadState('networkidle').catch(() => { });
    await setup.page.waitForTimeout(5000);
});



test.afterEach(async () => {

    // If a same-tab navigation happened, come back
    if (!setup.page.url().includes('/orders')) {
        await setup.thisPageFunctions.returnToPage(site.Dev_Orders);
    }

    const isFirstPage = await setup.page.locator('.e-currentitem').first().getByText('1').isVisible().catch(() => false);
    if (!isFirstPage) {
        await setup.paginationFunctions.navigateToFirstPage();
    }

});



test.afterAll(async () => {
    await setup.page.close();
    await setup.browser.close();
});




// ============================================================================
// LINK VALIDATION
//   Order ID (1) | Customer ID (12) | Customer Name (13) | Company (14) |
//   Known Company (15) — every row's link must be present, non-empty and
//   navigate (popup or same-tab) successfully.
// ============================================================================

test('TC_Verify_OrderID_Links_Navigate', async ({ }) => {

    const linkCount = await setup.thisPageLocators.OrderIDColumnLink.count();
    console.log(`Order ID links on page: ${linkCount}`);
    expect(linkCount, 'Order ID column must contain links').toBeGreaterThan(0);

    // check every link on the page (non-destructive href check + first click)
    for (let i = 0; i < linkCount; i++) {
        const href = await setup.thisPageLocators.OrderIDColumnLink.nth(i).getAttribute('href');
        expect(href, `Order ID link row ${i + 1} must have an href`).toBeTruthy();
    }

    // click the first one and verify navigation happened
    const url = await setup.thisPageFunctions.openLinkAndCaptureUrl(setup.thisPageLocators.OrderIDColumnLink.first());
    console.log(`Order ID first link -> ${url}`);
    expect(url, 'Order ID link must navigate somewhere').toBeTruthy();
});



test('TC_Verify_CustomerID_Links_Navigate', async ({ }) => {

    const linkCount = await setup.thisPageLocators.CustomerIDColumnLink.count();
    console.log(`Customer ID links on page: ${linkCount}`);
    expect(linkCount, 'Customer ID column must contain links').toBeGreaterThan(0);

    for (let i = 0; i < linkCount; i++) {
        const href = await setup.thisPageLocators.CustomerIDColumnLink.nth(i).getAttribute('href');
        expect(href, `Customer ID link row ${i + 1} must have an href`).toBeTruthy();
    }

    const url = await setup.thisPageFunctions.openLinkAndCaptureUrl(setup.thisPageLocators.CustomerIDColumnLink.first());
    console.log(`Customer ID first link -> ${url}`);
    expect(url).toBeTruthy();
});



test('TC_Verify_CustomerName_Links_Navigate', async ({ }) => {

    const linkCount = await setup.thisPageLocators.CustomerNameColumnLink.count();
    console.log(`Customer Name links on page: ${linkCount}`);
    expect(linkCount, 'Customer Name column must contain links').toBeGreaterThan(0);

    for (let i = 0; i < linkCount; i++) {
        const href = await setup.thisPageLocators.CustomerNameColumnLink.nth(i).getAttribute('href');
        expect(href, `Customer Name link row ${i + 1} must have an href`).toBeTruthy();
    }

    const url = await setup.thisPageFunctions.openLinkAndCaptureUrl(setup.thisPageLocators.CustomerNameColumnLink.first());
    console.log(`Customer Name first link -> ${url}`);
    expect(url).toBeTruthy();
});



test('TC_Verify_Company_Links_Navigate', async ({ }) => {

    const linkCount = await setup.thisPageLocators.CompanyColumnLink.count();
    console.log(`Company links on page: ${linkCount}`);
    expect(linkCount, 'Company column must contain links').toBeGreaterThan(0);

    for (let i = 0; i < linkCount; i++) {
        const href = await setup.thisPageLocators.CompanyColumnLink.nth(i).getAttribute('href');
        expect(href, `Company link row ${i + 1} must have an href`).toBeTruthy();
    }

    const url = await setup.thisPageFunctions.openLinkAndCaptureUrl(setup.thisPageLocators.CompanyColumnLink.first());
    console.log(`Company first link -> ${url}`);
    expect(url).toBeTruthy();
});



test('TC_Verify_KnownCompany_Links_Navigate', async ({ }) => {

    const linkCount = await setup.thisPageLocators.KnownCompanyColumnLink.count();
    console.log(`Known Company links on page: ${linkCount}`);

    // Known Company may be empty for some orders — only assert when links exist
    if (linkCount === 0) {
        console.log('No Known Company links on this page (all rows unmapped) — skipping navigation check');
        return;
    }

    for (let i = 0; i < linkCount; i++) {
        const href = await setup.thisPageLocators.KnownCompanyColumnLink.nth(i).getAttribute('href');
        expect(href, `Known Company link row ${i + 1} must have an href`).toBeTruthy();
    }

    const url = await setup.thisPageFunctions.openLinkAndCaptureUrl(setup.thisPageLocators.KnownCompanyColumnLink.first());
    console.log(`Known Company first link -> ${url}`);
    expect(url).toBeTruthy();
});
