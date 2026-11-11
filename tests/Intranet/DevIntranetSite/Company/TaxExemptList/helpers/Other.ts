import { Page, Locator, expect } from "@playwright/test";

/**
 * Other.ts
 * ----------------------------------------------------------------------------
 * KC TaxExempt List page locators — follows the BoldBI / BoldReports
 * "btn&more.ts" locator conventions (ThisPageLocators class, XPath grid
 * selectors, #gridcollection_* ids, #record-* counter ids).
 *
 * Columns (1-based): 1 Company ID | 2 Company Name | 3 TaxExempt Status |
 *                    4 TaxExempt Reason | 5 LastModifiedDate (EST) | 6 LastModifiedBy
 *
 * Toolbar (from the page screenshot):
 *   top Search (+ gear) | Create Ticket | Exceptioless | ? help | bell |
 *   Info | Refresh | "1 - 50 of 474945" counter | pagination arrows |
 *   Excel Export | in-grid Search
 */

export class ThisPageLocators {


    readonly excelExportBtn: Locator;
    readonly InfoIcon: Locator;
    readonly RefreshBtn: Locator;
    readonly TopSearchBar: Locator;
    readonly TopSearchIcon: Locator;
    readonly GridSearchBar: Locator;
    readonly GridSearchIcon: Locator;
    readonly CreateTicketBtn: Locator;
    readonly ExceptiolessBtn: Locator;
    readonly HelpIcon: Locator;
    readonly NotificationBell: Locator;
    readonly recordTotal: Locator;
    readonly isNoRecord: Locator;


    constructor(public page: Page) {

        // Excel Export — same id pattern BoldBI / BoldReports use
        this.excelExportBtn = page.locator('//*[@id="gridcollection_excelexport"]/span[2]').nth(0) // Excel button

        // Info icon (grid toolbar, left of the record counter)
        this.InfoIcon = page.locator('.info-icon, i[class*="info"], [title="Info"]').nth(0) // verify class on live DOM

        // Refresh button (grid toolbar, text button like the screenshot shows)
        this.RefreshBtn = page.getByText('Refresh', { exact: true }).nth(0)

        // Top search bar + its settings gear (header search)
        this.TopSearchBar = page.locator('#gridcollection_searchbar').nth(0) // verify on live DOM
        this.TopSearchIcon = page.locator('#gridcollection_searchbutton').nth(0) // verify on live DOM

        // In-grid search (same ids BoldBI grids use)
        this.GridSearchBar = page.locator('//*[@id="gridcollection_searchbar"]').nth(0)
        this.GridSearchIcon = page.locator('//*[@id="gridcollection_searchbutton"]').nth(0)

        // Header action buttons
        this.CreateTicketBtn = page.getByRole('button', { name: 'Create Ticket' }).nth(0)
        this.ExceptiolessBtn = page.getByRole('button', { name: 'Exceptioless' }).nth(0)
        this.HelpIcon = page.locator('.e-icons.e-help, .help-icon, [title="Help"]').nth(0) // verify on live DOM
        this.NotificationBell = page.locator('.notification-bell, [title="Notifications"]').nth(0) // verify on live DOM

        // Record counter "1 - 50 of 474945" (same ids BoldBI grids use)
        this.recordTotal = page.locator('#record-total').nth(0)
        this.isNoRecord = page.locator('.e-emptyrow').nth(0)
    }


    // Click + 500ms app reaction buffer (BoldBI helper style)
    async clickAndWait(locator: Locator): Promise<void> {
        await locator.waitFor({ state: 'visible' });
        await locator.click();
        await this.page.waitForTimeout(500);
    }

    // Hover + 500ms app reaction buffer (BoldBI helper style)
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
