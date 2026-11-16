import { Page, Locator, expect } from "@playwright/test";

/**
 * Filter.ts
 * ----------------------------------------------------------------------------
 * ClearOut Email Logs — product tabs + "Filters" (filter-inside-filter) dialog.
 *
 * Tabs (screenshot): Syncfusion (default) | Bold BI | Bold Reports | BoldDesk | BoldSign
 *
 * Filters dialog contains a NESTED filter structure:
 *   - "Verified On (EST)"  date-range filter (default 11/9/2026 - 11/11/2026,
 *     described as "last 3 months")
 *   - "Tier"               dropdown filter (inside the same dialog)
 */

export class ThisPageFilter {

    readonly FiltersBtn: Locator;              // "Filters" button in the toolbar
    readonly dialogBox: Locator;               // open filter dialog container
    readonly closeFiltersDialog: Locator;      // close icon of the filter dialog
    readonly FilterPlaceholders: Locator;      // each filter row inside the dialog

    // ---- Verified On (EST) date-range filter (inside the dialog) ----
    readonly VerifiedOnDateRange: Locator;     // the "Select a range" input
    readonly calendarIcon: Locator;            // calendar icon of the range picker
    readonly defaultRangeSet: Locator;         // preset list items (Today / Last 3 Months / ...)

    // ---- Tier dropdown filter (inside the dialog) ----
    readonly TierDropdown: Locator;            // Tier multi/single-select wrapper

    // ---- Product tabs ----
    readonly SyncfusionTab: Locator;
    readonly BoldBITab: Locator;
    readonly BoldReportsTab: Locator;
    readonly BoldDeskTab: Locator;
    readonly BoldSignTab: Locator;


    constructor(public page: Page) {

        // "Filters" toolbar button (with the green dot indicator on the screenshot)
        this.FiltersBtn = page.locator('#moreFilters').nth(0)

        // Open filter dialog popup
        this.dialogBox = page.locator('.e-popup-open')

        // Close icon for the Filters dialog
        this.closeFiltersDialog = page.locator('.e-dlg-closeicon-btn').nth(0)

        // Filter rows inside the More-filters/Filters dialog
        this.FilterPlaceholders = page.locator('//*[@id="morefilters-dialog_dialog-content"]/div/div[2]/div')

        // ---- Verified On (EST) ----
        this.VerifiedOnDateRange = page.getByPlaceholder('Select a range').nth(0)
        this.calendarIcon = page.locator('.e-range-icon').nth(0)
        this.defaultRangeSet = page.locator('.e-list-item')

        // ---- Tier dropdown ----
        this.TierDropdown = page.locator('.e-multi-select-wrapper').nth(0) // verify index on live DOM

        // ---- Product tabs (text-based, each uniquely addressable) ----
        this.SyncfusionTab = page.locator('//div[@role="tab"]//div[@class="e-tab-text" and text()="Syncfusion"]')
        this.BoldBITab = page.locator('//div[@role="tab"]//div[@class="e-tab-text" and text()="Bold BI"]')
        this.BoldReportsTab = page.locator('//div[@role="tab"]//div[@class="e-tab-text" and text()="Bold Reports"]')
        this.BoldDeskTab = page.locator('//div[@role="tab"]//div[@class="e-tab-text" and text()="BoldDesk"]')
        this.BoldSignTab = page.locator('//div[@role="tab"]//div[@class="e-tab-text" and text()="BoldSign"]')

    }


    async clickAndWait(locator: Locator): Promise<void> {
        await locator.waitFor({ state: 'visible' });
        await locator.click();
        await this.page.waitForTimeout(500);
    }

    async isNoRecord() {
        let isNoRecordFound: boolean = await this.page.locator('.e-emptyrow').nth(0).isVisible();
        let noOfItem: number = Number(await this.page.locator('#record-total').innerText());

        if (isNoRecordFound) {
            expect(noOfItem).toBe(0)
        }
    }

}
