import { test, expect, BrowserContext, Page } from '@playwright/test';
import { defaultBrowser } from '../helpers/GlobalSetup';
import { site } from '../Utils/weblink';

let browser: BrowserContext;
let page: Page;
let setup: Awaited<ReturnType<typeof defaultBrowser>>;

// Columns (1-based): 1 Customer ID | 2 Customer Name | ... | 11 IPAddress | 14 URL

test.beforeAll(async () => {

    setup = await defaultBrowser();
    await setup.page.goto(site.Dev_ClearOutEmailLogs);
    await setup.page.locator('.body-section').first().waitFor({ state: 'visible' });
    await setup.page.waitForLoadState('networkidle').catch(() => { });
    await setup.page.waitForTimeout(5000);
});



test.afterEach(async () => {

    // If a same-tab navigation happened, come back to the page
    await setup.thisPageFunctions.returnToPage(site.Dev_ClearOutEmailLogs);

    // Reset to the default Syncfusion tab
    const isSyncfusion = await setup.thisPageFunctions.isTabActive(setup.thisPageFilter.SyncfusionTab).catch(() => false);
    if (!isSyncfusion) {
        await setup.thisPageFunctions.switchTab(setup.thisPageFilter.SyncfusionTab);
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
//   Customer ID (col 1) + Customer Name (col 2) -> customer site
//   IPAddress (col 11) + URL (col 14) -> attached link target
// ============================================================================

test('TC_Verify_CustomerID_Links_Navigate_To_Customer_Site', async ({ }) => {

    const linkCount = await setup.thisPageLocators.CustomerIDColumnLink.count();
    console.log(`Customer ID links on page: ${linkCount}`);
    expect(linkCount, 'Customer ID column must contain links').toBeGreaterThan(0);

    // Verify hrefs of ALL rows (sample data is small — "1 - 4 of 4")
    for (let i = 0; i < linkCount; i++) {
        const href = String(await setup.thisPageLocators.CustomerIDColumnLink.nth(i).getAttribute('href'));
        console.log(`Row ${i + 1} Customer ID href: ${href}`);

        expect(href, 'Customer ID link must not be empty').toBeTruthy();
        expect(href, 'Customer ID must link into the customer site').toMatch(/customer|intranet/i);
    }
});



test('TC_Verify_CustomerName_Links_Navigate_To_Customer_Site', async ({ }) => {

    const linkCount = await setup.thisPageLocators.CustomerNameColumnLink.count();
    console.log(`Customer Name links on page: ${linkCount}`);
    expect(linkCount, 'Customer Name column must contain links').toBeGreaterThan(0);

    for (let i = 0; i < linkCount; i++) {
        const href = String(await setup.thisPageLocators.CustomerNameColumnLink.nth(i).getAttribute('href'));
        console.log(`Row ${i + 1} Customer Name href: ${href}`);

        expect(href, 'Customer Name link must not be empty').toBeTruthy();
        expect(href, 'Customer Name must link into the customer site').toMatch(/customer|intranet/i);
    }
});



test('TC_Verify_IPAddress_Links_Navigate', async ({ }) => {

    const linkCount = await setup.thisPageLocators.IPAddressColumnLink.count();
    console.log(`IPAddress links on page: ${linkCount}`);
    expect(linkCount, 'IPAddress column must contain links').toBeGreaterThan(0);

    for (let i = 0; i < linkCount; i++) {
        const href = String(await setup.thisPageLocators.IPAddressColumnLink.nth(i).getAttribute('href'));
        console.log(`Row ${i + 1} IPAddress href: ${href}`);

        expect(href, 'IPAddress link must not be empty').toBeTruthy();
    }

    // Click the first one and confirm navigation happens
    const navigatedUrl = await setup.thisPageFunctions.openRowLink(0, 11);
    console.log(`IPAddress click navigated to: ${navigatedUrl}`);
    expect(navigatedUrl, 'IPAddress link must actually navigate').toBeTruthy();
});



test('TC_Verify_URL_Column_Links_Navigate', async ({ }) => {

    const linkCount = await setup.thisPageLocators.URLColumnLink.count();
    console.log(`URL links on page: ${linkCount}`);
    expect(linkCount, 'URL column must contain links').toBeGreaterThan(0);

    for (let i = 0; i < linkCount; i++) {
        const href = String(await setup.thisPageLocators.URLColumnLink.nth(i).getAttribute('href'));
        console.log(`Row ${i + 1} URL href: ${href}`);

        expect(href, 'URL link must not be empty').toBeTruthy();
    }

    const navigatedUrl = await setup.thisPageFunctions.openRowLink(0, 14);
    console.log(`URL click navigated to: ${navigatedUrl}`);
    expect(navigatedUrl, 'URL link must actually navigate').toBeTruthy();
});



test('TC_Verify_All_Link_Columns_Non_Empty_Hrefs', async ({ }) => {

    // Sweep every link column once: no empty hrefs anywhere
    const columns = [
        ['Customer ID', setup.thisPageLocators.CustomerIDColumnLink],
        ['Customer Name', setup.thisPageLocators.CustomerNameColumnLink],
        ['IPAddress', setup.thisPageLocators.IPAddressColumnLink],
        ['URL', setup.thisPageLocators.URLColumnLink],
    ] as const;

    for (const [name, locator] of columns) {
        const count = await locator.count();
        console.log(`${name} links: ${count}`);

        for (let i = 0; i < count; i++) {
            const href = String(await locator.nth(i).getAttribute('href'));
            expect(href, `${name} link (row ${i + 1}) must not be empty`).toBeTruthy();
        }
    }
});
