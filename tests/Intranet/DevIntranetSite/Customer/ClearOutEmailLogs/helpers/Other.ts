import { Page, Locator, expect } from "@playwright/test";

/**
 * Other.ts
 * ----------------------------------------------------------------------------
 * ClearOut Email Logs page locators — BoldBI / BoldReports "btn&more.ts"
 * conventions (ThisPageLocators class, XPath grid selectors,
 * #gridcollection_* ids, #record-* counter ids).
 *
 * Columns (1-based):
 *   1 Customer ID (link)      2 Customer Name (link)   3 Tenant Name
 *   4 Company                 5 Source                 6 StatusCode
 *   7 Status                  8 Sub Status Code        9 Sub Status Message
 *  10 Verified On (EST)      11 IPAddress (link)      12 Country
 *  13 Tier                   14 URL (link)            15 Is Corporate Mail
 *
 * NOT under test (per requirement): top Search bar, Exceptioless,
 * Create Ticket.
 */

export class ThisPageLocators {


    readonly excelExportBtn: Locator;
    readonly InfoIcon: Locator;
    readonly RefreshBtn: Locator;
    readonly GridSearchBar: Locator;
    readonly GridSearchIcon: Locator;
    readonly recordTotal: Locator;
    readonly isNoRecord: Locator;

    // Link columns
    readonly CustomerIDColumnLink: Locator;      // -> customer site
    readonly CustomerNameColumnLink: Locator;    // -> customer site
    readonly IPAddressColumnLink: Locator;       // -> attached link target
    readonly URLColumnLink: Locator;             // -> attached link target


    constructor(public page: Page) {

        // Excel Export — same id pattern BoldBI / BoldReports use
        this.excelExportBtn = page.locator('//*[@id="gridcollection_excelexport"]/span[2]').nth(0) // Excel button

        // Grid toolbar
        this.InfoIcon = page.locator('.info-icon, i[class*="info"], [title="Info"]').nth(0) // verify class on live DOM
        this.RefreshBtn = page.getByText('Refresh', { exact: true }).nth(0)

        // In-grid search (top search bar is OUT of scope)
        this.GridSearchBar = page.locator('//*[@id="gridcollection_searchbar"]').nth(0)
        this.GridSearchIcon = page.locator('//*[@id="gridcollection_searchbutton"]').nth(0)

        // Record counter ("1 - 4 of 4")
        this.recordTotal = page.locator('#record-total').nth(0)

        // Empty state row
        this.isNoRecord = page.locator('.e-emptyrow').nth(0)

        // ---------------- Link columns ----------------
        this.CustomerIDColumnLink = page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[1]/a') // Customer ID -> customer site
        this.CustomerNameColumnLink = page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[2]/a') // Customer Name -> customer site
        this.IPAddressColumnLink = page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[11]/a') // IPAddress -> attached link
        this.URLColumnLink = page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[14]/a') // URL -> attached link

    }



    // Click + 500ms app reaction buffer
    async clickAndWait(locator: Locator): Promise<void> {
        await locator.waitFor({ state: 'visible' });
        await locator.click();
        await this.page.waitForTimeout(500);
    }

    // Hover + 500ms app reaction buffer
    async hoverAndWait(locator: Locator): Promise<void> {
        await locator.waitFor({ state: 'visible' });
        await locator.hover();
        await this.page.waitForTimeout(500);
    }

}


export async function formatDate(date: Date): Promise<string> {
    const month = date.getMonth() + 1; // months are 0-based
    const day = date.getDate();
    const year = date.getFullYear();
    return `${month}/${day}/${year}`;
}
