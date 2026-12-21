import { Page, Locator } from "@playwright/test";

/**
 * Filter.ts
 * ----------------------------------------------------------------------------
 * New Customer Revenue List — "Filters" (More Filter) dialog.
 *
 * Dialog content:
 *   - Opp. Closed Date             date-range picker (this page's equivalent of BoldBI "Created On")
 *   - Set Last Year   (i)          checkbox
 *   - Show Fortune 500 Companies   checkbox
 *   - header icons: reset (refresh) and close (X)
 *
 * Date-range popup presets:
 *   Today | Yesterday | Last 3 Days | This Month | Last Month | Current Year | Custom Range
 *   with an APPLY / CANCEL footer.
 *
 * Locators marked "TODO verify" were not confirmed on the live DOM yet.
 */

export class ThisPageFilter {

    readonly filterBtn: Locator;               // "Filters" toolbar button
    readonly dialogContent: Locator;           // More Filter dialog body
    readonly closeMoreFilterDialog: Locator;   // X icon of the dialog
    readonly filterResetbtn: Locator;          // reset icon in the dialog header

    // ---- Opp. Closed Date range ----
    readonly OppClosedDateRange: Locator;      // "Select a range" textbox
    readonly calendarIcon: Locator;            // calendar icon of the range picker
    readonly rangePopup: Locator;              // opened date-range popup
    readonly rangeApplyBtn: Locator;           // APPLY button of the popup
    readonly rangeCancelBtn: Locator;          // CANCEL button of the popup
    readonly rangeStartLabel: Locator;         // start date shown in the popup header (e.g. "Jun 1, 2020")
    readonly rangeEndLabel: Locator;           // end date shown in the popup header (e.g. "Jan 31, 2027")
    readonly rangeDaysLabel: Locator;          // day count shown in the popup header (e.g. "2436 days")

    // ---- Checkbox filters ----
    readonly setLastYearCheckbox: Locator;     // "Set Last Year"
    readonly setLastYearInfoIcon: Locator;     // (i) next to "Set Last Year"
    readonly fortune500Checkbox: Locator;      // "Show Fortune 500 Companies"
    readonly defaultRangeSet: Locator;         // the default set of date-range presets in the popup
    readonly SelectRange: Locator;             // Created on filter textbox
    

    constructor(public page: Page) {

        this.filterBtn = page.locator('#moreFilters').nth(0);
        this.dialogContent = page.locator('#morefilters-dialog_dialog-content');
        this.closeMoreFilterDialog = page.locator('.e-dlg-closeicon-btn').nth(0);
        this.filterResetbtn = page.locator('.clear-filter').nth(0); // TODO verify — same class BoldBI Tenants uses

        this.OppClosedDateRange = page.getByPlaceholder('Select a range').nth(0);
        this.calendarIcon = this.dialogContent.locator('.e-range-icon').nth(0); // TODO verify
        this.rangePopup = page.locator('.e-daterangepicker.e-popup-open').nth(0);
        this.rangeApplyBtn = page.locator('.e-daterangepicker .e-apply').nth(0);
        this.rangeCancelBtn = page.locator('.e-daterangepicker .e-cancel').nth(0);
        this.rangeStartLabel = page.locator('.e-daterangepicker .e-start-label').nth(0); // TODO verify
        this.rangeEndLabel = page.locator('.e-daterangepicker .e-end-label').nth(0);     // TODO verify
        this.rangeDaysLabel = page.locator('.e-daterangepicker .e-day-span').nth(0);     // TODO verify
        this.defaultRangeSet = page.locator('.e-list-item')
        this.SelectRange = page.getByPlaceholder('Select a range').nth(0), // Created on filter textbox



        // Checkboxes are found by their label text, not by position in the dialog.
        this.setLastYearCheckbox = this.dialogContent.locator('.e-checkbox-wrapper').filter({ hasText: 'Set Last Year' }).first();
        this.fortune500Checkbox = this.dialogContent.locator('.e-checkbox-wrapper').filter({ hasText: 'Show Fortune 500 Companies' }).first();
        this.setLastYearInfoIcon = this.dialogContent.getByText('Set Last Year').locator('xpath=following::*[contains(@class,"info")][1]'); // TODO verify
    }

    /** Preset entry of the open date-range popup, matched by its visible text. */
    preset(name: string): Locator {
        return this.page.locator('.e-daterangepicker .e-list-item').filter({ hasText: new RegExp(`^\\s*${name}\\s*$`) }).first();
    }


    async setCustomRange( x : string)
    {
        await this.page.locator('#moreFilters').nth(0).click();
        await this.page.getByPlaceholder('Select a range').nth(0).fill(x);
        await this.page.keyboard.press('Enter');
        await this.page.locator('.e-dlg-closeicon-btn').nth(0).click();
        await this.page.waitForTimeout(2000);
    }
   
}


