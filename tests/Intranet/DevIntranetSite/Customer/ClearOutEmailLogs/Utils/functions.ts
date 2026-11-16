import { Page, Locator, expect } from "@playwright/test";
import { CommonFunctions } from '../../../../../../Common/CommonFunctions/commonFunctions';
import { CommonPaginationLocators } from '../../../../../../Common/CommonLocators/paginationLocators';
import { GridLocators } from '../../../../../../Common/CommonLocators/gridLocators';
import { ThisPageFilter } from '../helpers/Filter';
import { ThisPageLocators } from '../helpers/Other';
import { PageActions } from '../../../../../../Common/PageActions';

/**
 * functions.ts
 * ----------------------------------------------------------------------------
 * PAGE-SPECIFIC utility methods ONLY. Generic helpers (dataContainsInColumn,
 * clickAndWait, waitForProcessing ...) already live in
 * Common/CommonFunctions — never duplicate them here.
 *
 * Methods:
 *   switchTab(tabLocator)                 - switch product tab
 *   openFiltersDialog() / closeFiltersDialog()
 *   getVerifiedOnRange()                  - read the applied range text
 *   applyDefaultVerifiedOnRange(index)    - preset range inside dialog
 *   getTierOptions() / selectTier(option)
 *   clearTierSelection()
 *   getGridRowCount() / getColumnValues(ColumnNo)
 *   openRowLink(row, columnNo)            - open link from a cell, capture popup URL
 */

export class ThisPageFunctions extends PageActions {

    constructor(
        page: Page,
        private filter: ThisPageFilter,
        private pagination: CommonPaginationLocators,
        private locators: ThisPageLocators,
        private grid: GridLocators,
        private common: CommonFunctions,
    ) {
        super(page, pagination.FirstPageBtn); }

    // ------------------------------------------------------------------
    // PRODUCT TABS
    // ------------------------------------------------------------------


    /** Switch to a product tab and wait for the grid to settle. */
    async switchTab(tabLocator: Locator): Promise<void> {
        await tabLocator.waitFor({ state: 'visible' });
        await tabLocator.click();
        await this.page.waitForTimeout(500);
        await this.page.waitForLoadState('networkidle').catch(() => { });
        await this.page.waitForTimeout(2000);
    }

    /** True when the given product tab is the active one. */
    async isTabActive(tabLocator: Locator): Promise<boolean> {
        const text = String(await tabLocator.innerText()).trim();
        return await this.page.locator('.e-active').getByText(text, { exact: true }).first().isVisible();
    }

    // ------------------------------------------------------------------
    // FILTERS DIALOG (filter-inside-filter)
    // ------------------------------------------------------------------

    /** Open the Filters dialog. */
    async openFiltersDialog(): Promise<void> {
        await this.common.clickAndWait(this.filter.FiltersBtn);
        await this.filter.dialogBox.first().waitFor({ state: 'visible', timeout: 10000 });
        await this.page.waitForTimeout(1000);
    }

    /** Close the Filters dialog and let the grid settle. */
    async closeFiltersDialog(): Promise<void> {
        await this.common.clickAndWait(this.filter.closeFiltersDialog);
        await this.common.waitForProcessing();
    }

    // ------------------------------------------------------------------
    // VERIFIED ON (EST) — date-range filter inside the dialog
    // ------------------------------------------------------------------

    /** Read the currently applied "Verified On (EST)" range text. */
    async getVerifiedOnRange(): Promise<string> {
        return String(await this.filter.VerifiedOnDateRange.inputValue());
    }

    /**
     * Apply a preset range to Verified On (EST) inside the Filters dialog
     * (0 = first preset, e.g. "Last 3 Months"). Dialog must already be open.
     */
    async applyDefaultVerifiedOnRange(rangeIndex: number): Promise<void> {
        await this.common.clickAndWait(this.filter.calendarIcon);
        await this.common.clickAndWait(this.filter.defaultRangeSet.nth(rangeIndex));
        await this.common.waitForProcessing();
    }

    /** Clear the Verified On (EST) range filter. */
    async clearVerifiedOnRange(): Promise<void> {
        await this.filter.VerifiedOnDateRange.locator('.e-clear-icon').first().click();
        await this.common.waitForProcessing();
    }

    // ------------------------------------------------------------------
    // TIER — dropdown filter inside the dialog
    // ------------------------------------------------------------------

    /** Open the Tier dropdown and read all its options. */
    async getTierOptions(): Promise<string[]> {
        await this.common.clickAndWait(this.filter.TierDropdown);
        await this.page.waitForTimeout(500);
        const items = this.page.locator('.e-list-item:visible');
        const count = await items.count();
        const options: string[] = [];
        for (let i = 0; i < count; i++) {
            options.push(String(await items.nth(i).innerText()).trim());
        }
        return options;
    }

    /** Select ONE Tier option (single-select behaviour). */
    async selectTier(option: string): Promise<void> {
        await this.common.clickAndWait(this.filter.TierDropdown);
        await this.page.locator('.e-list-item:visible').filter({ hasText: option }).first().click();
        await this.page.waitForTimeout(500);
        await this.common.clickAndWait(this.filter.closeFiltersDialog);
        await this.common.waitForProcessing();
    }

    /** Remove every selected Tier chip (reset the filter). */
    async clearTierSelection(): Promise<void> {
        const chips = this.page.locator('.e-multi-select-wrapper .e-chips-close');
        const count = await chips.count();
        for (let i = count - 1; i >= 0; i--) {
            await chips.nth(i).click();
            await this.page.waitForTimeout(300);
        }
    }

    // ------------------------------------------------------------------
    // GRID DATA
    // ------------------------------------------------------------------

    /** Rows currently displayed on the active page. */
    async getGridRowCount(): Promise<number> {
        return await this.page.locator('//*[@id="gridcollection_content_table"]/tbody/tr').count();
    }

    /** All visible values of one column (1-based) on the ACTIVE page. */
    async getColumnValues(ColumnNo: number): Promise<string[]> {
        const values: string[] = [];
        const cells = this.page.locator(`//*[@id="gridcollection_content_table"]/tbody/tr/td[${ColumnNo}]`);
        const count = await cells.count();
        for (let i = 0; i < count; i++) {
            values.push(String(await cells.nth(i).innerText()));
        }
        return values;
    }

    // ------------------------------------------------------------------
    // LINK NAVIGATION
    // ------------------------------------------------------------------

    /**
     * Open the link inside a cell and capture where it navigates.
     * Returns the popup/pag URL. Works for same-tab and new-tab links.
     */
    async openRowLink(rowIndex: number, ColumnNo: number): Promise<string> {
        const cell = this.page.locator(`//*[@id="gridcollection_content_table"]/tbody/tr/td[${ColumnNo}]`).nth(rowIndex);
        const link = cell.locator('a').first();

        const [popup] = await Promise.all([
            this.page.waitForEvent('popup', { timeout: 10000 }).catch(() => null),
            link.click(),
        ]);
        await this.page.waitForTimeout(1500);

        if (popup) {
            const url = popup.url();
            await popup.close();
            return url;
        }
        return this.page.url();
    }

    /** Navigate back to the ClearOut Email Logs page after a same-tab navigation. */
    async returnToPage(baseUrl: string): Promise<void> {
        if (!this.page.url().includes('clearout')) {
            await this.page.goto(baseUrl);
            await this.page.locator('.body-section').first().waitFor({ state: 'visible' });
            await this.page.waitForLoadState('networkidle').catch(() => { });
            await this.page.waitForTimeout(3000);
        }
    }
}
