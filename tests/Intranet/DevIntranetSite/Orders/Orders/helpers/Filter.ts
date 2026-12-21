import { Page, Locator, expect } from "@playwright/test";

/**
 * Filter.ts
 * ----------------------------------------------------------------------------
 * Orders — More Filter dialog locators, BoldBI Tenants structure:
 *   filterBtn -> open dialog
 *   FilterPlaceholders.nth(N) -> one filter row (hover shows clear icon)
 *   OpenDropdown.nth(N)       -> the dropdown arrow of row N
 *   dialogBox.nth(1)         -> the opened dropdown POPUP (option list)
 *   clearFilter.nth(N)       -> clear icon of filter row N
 *   closeMoreFilterDialog    -> X icon (applies + closes)
 *
 * Dropdown order (screenshot 2, top -> bottom):
 *   nth 0: Payment Interval   -> grid column 7
 *   nth 1: Product Type       -> grid column 8
 *   nth 2: Order Type         -> grid column 9
 *   nth 3: License Type       -> grid column 17
 *   nth 4: Order Status       -> grid column 6
 *   nth 5: Purchase Type      -> grid column 18 (Primary->No, Renewal->Yes)
 */

export class ThisPageFilter {

    readonly OpenDropdown: Locator;
    readonly SelectRange: Locator;
    readonly dialogBox: Locator;
    readonly clearFilter: Locator;
    readonly FilterPlaceholders: Locator;
    readonly closeMoreFilterDialog: Locator;
    readonly filterResetbtn: Locator;
    readonly filterBtn: Locator;
    readonly calendarIcon: Locator;
    readonly defaultRangeSet: Locator;
    readonly SetLastYearCheckbox: Locator;
    readonly applyBtn: Locator;
    


    constructor(public page: Page) {

        // BoldBI Tenants structure — same XPath skeleton
        this.OpenDropdown = page.locator('//*[@id="morefilters-dialog_dialog-content"]/div/div[2]/div/div/span[5]')
        this.dialogBox = page.locator('.e-popup-open')
        this.clearFilter = page.locator('//*[@id="morefilters-dialog_dialog-content"]/div/div[2]/div/div/span[4]')
        this.FilterPlaceholders = page.locator('//*[@id="morefilters-dialog_dialog-content"]/div/div[2]/div')
        this.closeMoreFilterDialog = page.locator('.e-dlg-closeicon-btn').nth(0)
        this.filterResetbtn = page.locator('.clear-filter').nth(0)
        this.filterBtn = page.locator('#moreFilters').nth(0)

        // Ordered On date range input ("11/1/2021 - 11/30/2021")
        this.SelectRange = page.getByPlaceholder('Select a range').nth(0)
        this.calendarIcon = page.locator('.e-range-icon').nth(0)
        this.defaultRangeSet = page.locator('.e-list-item')

        // Set Last Year checkbox — TODO verify nth on live DOM
        this.SetLastYearCheckbox = page.locator('.e-checkbox-wrapper').nth(0)

        // APPLY button of the More Filter dialog — Orders-specific
        // (BoldBI pages have no Apply; the X icon applies there. Here the
        //  filters are applied ONLY via this button.)
        this.applyBtn = page.locator('.apply-button').nth(0)
    }

async setCustomRange( x : string)
    {
        await this.page.locator('#moreFilters').nth(0).click();
        await this.page.getByPlaceholder('Select a range').nth(0).fill(x);
        await this.page.keyboard.press('Enter');
        await this.page.locator('.apply-button').nth(0).click();
        // await this.page.waitForTimeout(200);
        // await this.page.locator('.e-dlg-closeicon-btn').nth(0).click();
        await this.page.waitForTimeout(2000);
    }
    
}
