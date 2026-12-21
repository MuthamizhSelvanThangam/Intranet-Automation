import { test, expect } from '@playwright/test';
import { defaultBrowser } from '../helpers/GlobalSetup';
import { site } from '../Utils/weblink';
import { GRID_COLUMNS } from '../helpers/Other';

/**
 * Link columns on the verification range 06/01/2020 - 01/31/2027.
 *   Customer Name (col 1) | Order Id (col 5) | Opportunity Name (col 11) |
 *   Activity (col 14): "Activity" and "Page Visit"
 */

let setup: Awaited<ReturnType<typeof defaultBrowser>>;

test.beforeAll(async () => {
    setup = await defaultBrowser();
    await setup.thisPageFunctions.openPage(site.Dev_NewCustomerRevenueList);
});

test.afterEach(async () => {
    // A same-tab navigation leaves the list; come back, then restore the baseline.
    await setup.thisPageFunctions.returnToPage(site.Dev_NewCustomerRevenueList);
    await setup.thisPageFunctions.restoreState();
});

test.afterAll(async () => {
    await setup.page.close();
    await setup.browser.close();
});


// Locators are read lazily because `setup` is only created in beforeAll.
const linkColumns = [
    { name: 'CustomerName', links: () => setup.thisPageLocators.CustomerNameLink, column: GRID_COLUMNS.CustomerName, linkIndex: 0 },
    { name: 'OrderId', links: () => setup.thisPageLocators.OrderIdLink, column: GRID_COLUMNS.OrderId, linkIndex: 0 },
    { name: 'OpportunityName', links: () => setup.thisPageLocators.OpportunityNameLink, column: GRID_COLUMNS.OpportunityName, linkIndex: 0 },
    { name: 'Activity', links: () => setup.thisPageLocators.ActivityColumnLinks, column: GRID_COLUMNS.Activity, linkIndex: 0 },
    { name: 'PageVisit', links: () => setup.thisPageLocators.ActivityColumnLinks, column: GRID_COLUMNS.Activity, linkIndex: 1 },
];

for (const { name, links, column, linkIndex } of linkColumns) {

    test(`TC_Verify_${name}_Links_Have_Valid_Href`, async () => {

        const locator = links();
        const count = await locator.count();
        expect(count, `${name} column must contain links`).toBeGreaterThan(0);

        for (let i = 0; i < count; i++) {
            const href = String(await locator.nth(i).getAttribute('href'));
            expect(href, `${name} link ${i + 1} must not be empty`).toBeTruthy();
            expect(href, `${name} link ${i + 1} must not be a placeholder`).not.toMatch(/^(#|javascript:|null|undefined)/i);
        }
    });

    test(`TC_Verify_${name}_Link_Navigates`, async () => {

        const url = await setup.thisPageFunctions.openRowLink(0, column, linkIndex);

        console.log(`${name} click navigated to: ${url}`);
        expect(url, `${name} link must navigate`).toBeTruthy();
        expect(url).not.toBe('about:blank');
    });
}


test('TC_Verify_Activity_And_PageVisit_Links_Exist_For_Every_Row', async () => {

    const rows = await setup.thisPageLocators.gridRows.count();
    expect(rows).toBeGreaterThan(0);
    expect(await setup.thisPageLocators.ActivityColumnLinks.count(), 'Each row carries an Activity and a Page Visit link').toBe(rows * 2);
});


test('TC_Verify_Customer_Name_Links_Show_Text', async () => {

    const texts = await setup.thisPageLocators.CustomerNameLink.allInnerTexts();
    expect(texts.length).toBeGreaterThan(0);

    texts.forEach((text, i) => expect(text.trim().length, `Customer Name link ${i + 1} must show text`).toBeGreaterThan(0));
});
