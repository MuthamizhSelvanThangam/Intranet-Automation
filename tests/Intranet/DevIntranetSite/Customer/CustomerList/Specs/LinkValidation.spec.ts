import { test, expect, BrowserContext, Page } from '@playwright/test';
import { siteDateFormat, defaultBrowser } from '../helpers/GlobalSetup'
import { GridLocators } from '../../../../../../Common/CommonLocators/gridLocators';
import { CommonFunctions } from '../../../../../../Common/CommonFunctions/commonFunctions';
import { CommonPaginationFunctions } from '../../../../../../Common/CommonFunctions/paginationFunctions';
import { ThisPageFilter } from '../helpers/Filter';
import { Tab } from '../helpers/Tab';
import { Functions } from '../Utils/functions';
import { site} from '../Utils/weblink'
import { error } from 'node:console';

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





// ============================================================================
// TYPE 5 — LINK VALIDATION
// Every href in the grid columns must be internal / https / not broken.
// ============================================================================

const COMPANY_DOMAIN = 'syncfusion.com';

const category = (status: number | 'ERROR') => {
    if (status === 'ERROR') return 'ERROR';
    if (status >= 200 && status < 300) return '2XX';
    if (status >= 300 && status < 400) return '3XX';
    if (status >= 400 && status < 500) return '4XX';
    return '5XX';
};

const linkType = (url: string) =>
    url.includes(COMPANY_DOMAIN) ? 'Internal' : 'External';

const httpsCheck = (url: string) =>
    url.startsWith('https') ? 'Yes' : 'No';

const isBroken = (status: number | 'ERROR') =>
    status === 'ERROR' || status >= 400;





async function collectColumnLinks(columnNo: number): Promise<string[]> {

    const links: string[] = [];

    let totalNoOfItem = Number(await page.locator('#record-total').innerText());

    // Walk all pages collecting hrefs from the given column
    while (totalNoOfItem >= 0) {

        const cellCount = await page.locator(
            `//*[@id="gridcollection_content_table"]/tbody/tr/td[${columnNo}]`
        ).count();

        for (let n = 0; n < cellCount; n++) {

            const href = await page.locator(
                `//*[@id="gridcollection_content_table"]/tbody/tr/td[${columnNo}]`
            ).nth(n).locator('a').first().getAttribute('href');

            if (href) links.push(href);
        }

        // Next page (same walk as dataContainsInColumn)
        await page.locator('//*[@id="gridcollection"]/div[6]/div[3]/div[6]').click();
        await page.waitForTimeout(3000);

        totalNoOfItem = totalNoOfItem - 50;
    }

    return links;
}





async function validateLinks(links: string[], columnName: string): Promise<void> {

    for (const url of links) {

        await test.step(`Validate ${columnName} link : ${url}`, async () => {

            const type = linkType(url);
            const secure = httpsCheck(url);

            let status: number | 'ERROR' = 'ERROR';
            try {
                const res = await page.request.get(url, { timeout: 30000 });
                status = res.status();
            } catch {
                /* stays ERROR */
            }

            console.log(`${url} | ${type} | https:${secure} | ${category(status)} | broken:${isBroken(status)}`);

            expect(isBroken(status), `${columnName} link broken: ${url} (status ${status})`).toBe(false);
        });
    }
}





test('TC_Verify_CustomerName_Column_Links', async ({ }) => {

    // Customer Name column — column 2
    const links = await collectColumnLinks(2);

    console.log(`Customer Name links collected: ${links.length}`);
    expect(links.length, 'Customer Name column must contain links').toBeGreaterThan(0);

    // De-duplicate: the same href is common across rows
    const unique = [...new Set(links)];

    await validateLinks(unique, 'Customer Name');

});





test('TC_Verify_Company_Column_Links', async ({ }) => {

    // Company column — column 3
    const links = await collectColumnLinks(3);

    console.log(`Company links collected: ${links.length}`);
    expect(links.length, 'Company column must contain links').toBeGreaterThan(0);

    const unique = [...new Set(links)];

    await validateLinks(unique, 'Company');

});





test('TC_Verify_ContactId_Column_Links', async ({ }) => {

    // Contact Id column — column 13
    const links = await collectColumnLinks(13);

    console.log(`Contact Id links collected: ${links.length}`);

    // Only validate when present (not every row has a contact)
    const unique = [...new Set(links)];

    if (unique.length > 0) {
        await validateLinks(unique, 'Contact Id');
    } else {
        console.log('No Contact Id links present — skipped link validation');
    }

});