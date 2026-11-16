import { Page, Locator, expect } from "@playwright/test";
import { CommonFunctions } from '../../../../../../Common/CommonFunctions/commonFunctions';
import { CommonPaginationLocators } from '../../../../../../Common/CommonLocators/paginationLocators';
import { GridLocators } from '../../../../../../Common/CommonLocators/gridLocators';
import { ThisPageFilter } from '../helpers/Filter';
import { ThisPageLocators } from '../helpers/Other';
import { Tab } from '../helpers/Tab';
import { PageActions } from '../../../../../../Common/PageActions';

/**
 * Fortune500CompaniesUtils.ts
 * ----------------------------------------------------------------------------
 * PAGE-SPECIFIC utility methods ONLY. Everything generic
 * (dataContainsInColumn, clickAndWait, waitForProcessing, reloadPage, the
 * sorting skeleton, ...) already lives in Common/CommonFunctions — never
 * duplicate it here.
 *
 * Methods:
 *   getGridRanks() / getGridCompanyNames() / getGridRowCount()
 *   getFortuneYearOptions() / selectFortuneYear(year)
 *   setTop100Checkbox(state) / set101To500Checkbox(state)
 *   openKnownCompanyDialog(rowIndex)
 *   getDialogMappedCompanies()        -> {id,name,idHref,nameHref}[]
 *   hasDialogEmptyMessage()            -> "No Known Companies are mapped."
 *   closeKnownCompanyDialog()
 *   selectKCFortuneCompanyFilter(option)  - More Filters, single-select
 */

export class Fortune500CompaniesUtils extends PageActions {

    constructor(
        page: Page,
        private filter: ThisPageFilter,
        private pagination: CommonPaginationLocators,
        private locators: ThisPageLocators,
        private tab: Tab,
        private grid: GridLocators,
        private common: CommonFunctions,
    ) {
        super(page, pagination.FirstPageBtn); }

    // ------------------------------------------------------------------
    // GRID DATA (single page — Fortune 500 has NO pagination)
    // ------------------------------------------------------------------

    /** All Rank values (col 1) currently displayed. */
    async getGridRanks(): Promise<number[]> {
        const ranks: number[] = [];
        const cells = this.page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[1]');
        const count = await cells.count();
        for (let i = 0; i < count; i++) {
            ranks.push(Number(await cells.nth(i).innerText()));
        }
        return ranks;
    }

    /** All Fortune Company names (col 2) currently displayed. */
    async getGridCompanyNames(): Promise<string[]> {
        const names: string[] = [];
        const cells = this.page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[2]');
        const count = await cells.count();
        for (let i = 0; i < count; i++) {
            names.push(String(await cells.nth(i).innerText()));
        }
        return names;
    }

    /** Row count currently displayed. */
    async getGridRowCount(): Promise<number> {
        return await this.page.locator('//*[@id="gridcollection_content_table"]/tbody/tr').count();
    }

    // ------------------------------------------------------------------
    // FORTUNE YEAR DROPDOWN (single-select)
    // ------------------------------------------------------------------

    /** Open the year dropdown and read its options (visible list items). */
    async getFortuneYearOptions(): Promise<string[]> {
        await this.common.clickAndWait(this.filter.FortuneYearDropdownFilterBtn);
        const options: string[] = [];
        const items = this.page.locator('.e-list-item:visible');
        const count = await items.count();
        for (let i = 0; i < count; i++) {
            options.push(String(await items.nth(i).innerText()));
        }
        return options;
    }

    /** Select one Fortune year (single-select dropdown). */
    async selectFortuneYear(year: string): Promise<void> {
        await this.common.clickAndWait(this.filter.FortuneYearDropdownFilterBtn);
        await this.page.locator('.e-list-item:visible').filter({ hasText: year }).first().click();
        await this.common.waitForProcessing();
    }

    // ------------------------------------------------------------------
    // CHECKBOX FILTERS (Show Top 100 / Show 101-500)
    // ------------------------------------------------------------------

    /**
     * Check/uncheck a checkbox filter. The Filter.ts locators point at the
     * label text; clicking the label toggles the checkbox.
     * Toggles only when the current state differs from the wanted state.
     */
    private async setCheckbox(label: Locator, state: boolean): Promise<void> {
        const wrapper = label.locator('..').locator('.e-checkbox-wrapper, input[type="checkbox"]').first();
        let isChecked: boolean;
        try {
            isChecked = (await wrapper.getAttribute('aria-checked')) === 'true';
        } catch {
            isChecked = false;
        }
        if (isChecked !== state) {
            await this.common.clickAndWait(label);
            await this.common.waitForProcessing();
        }
    }

    /** Check/uncheck "Show top 100 companies". */
    async setTop100Checkbox(state: boolean): Promise<void> {
        await this.setCheckbox(this.filter.Showtop100Companies, state);
    }

    /** Check/uncheck "Show 101 - 500 companies". */
    async set101To500Checkbox(state: boolean): Promise<void> {
        await this.setCheckbox(this.filter.Show101to500Companies, state);
    }

    // ------------------------------------------------------------------
    // KNOWN COMPANY DETAILS DIALOG
    // ------------------------------------------------------------------

    /** Click the View button of a grid row (0-based). */
    async openKnownCompanyDialog(rowIndex: number): Promise<void> {
        await this.common.clickAndWait(this.locators.knownCompanyDetailsViewBtn.nth(rowIndex));
    }

    /**
     * Read the mapped Known Companies from the OPEN dialog.
     * Returns [{id, name, idHref, nameHref}] — or [] when the dialog shows
     * "No Known Companies are mapped."
     */
    async getDialogMappedCompanies(): Promise<{ id: string; name: string; idHref: string; nameHref: string }[]> {
        if (await this.hasDialogEmptyMessage()) return [];

        const rows = this.page.locator('//*[@id="fortunecompany"]/table/tbody/tr');
        const rowCount = await rows.count();
        const companies: { id: string; name: string; idHref: string; nameHref: string }[] = [];

        for (let i = 1; i < rowCount; i++) {
            const row = rows.nth(i);
            const idLink = row.locator('a').first();
            const nameLink = row.locator('a').nth(1);
            companies.push({
                id: String(await idLink.innerText()),
                name: String(await nameLink.innerText()),
                idHref: String(await idLink.getAttribute('href')),
                nameHref: String(await nameLink.getAttribute('href')),
            });
        }
        return companies;
    }

    /** True when the open dialog shows "No Known Companies are mapped." */
    async hasDialogEmptyMessage(): Promise<boolean> {
        const msg = this.page.locator('#fortunecompany').getByText('No Known Companies are mapped');
        return (await msg.count()) > 0;
    }

    /** Close the Known Company details dialog (Okay button). */
    async closeKnownCompanyDialog(): Promise<void> {
        await this.common.clickAndWait(this.locators.KnownCompanyDetailsDialogOkeyBtn);
    }

    // ------------------------------------------------------------------
    // ACTION COLUMN — ADD / REMOVE DIALOGS
    // ------------------------------------------------------------------

    /** Open the Add-mapping dialog of a grid row (0-based). */
    async openAddDialog(): Promise<void> {
        await this.common.clickAndWait(this.locators.mappingKCwithFortune500CompaniesDialogAddBtn);
    }

    /** Open the Remove-mapping dialog of a grid row (0-based). */
    async openRemoveDialog(): Promise<void> {
        await this.common.clickAndWait(this.locators.removeKCfromFortune500CompaniesDialogUpdateBtn);
    }

    // ------------------------------------------------------------------
    // KC FORTUNE COMPANY FILTER (More Filters — single-select)
    // Options: Fortune Company Not Mapped | Fortune Company Mapped | All
    // ------------------------------------------------------------------

    /**
     * Open More Filters, pick one option of the KC Fortune Company filter
     * and apply it. The filter is single-select — choosing an option
     * replaces any previous selection.
     *
     * NOTE: the exact placeholder index for this dropdown is not yet pinned
     * in helpers/Filter.ts — this uses the visible dropdown placeholder
     * inside the More Filters dialog. Adjust the hasText filter if the
     * placeholder label differs on the live page.
     */
    async selectKCFortuneCompanyFilter(option: 'Fortune Company Not Map' | 'Fortune Company Map' | 'All'): Promise<void> {
        await this.common.clickAndWait(this.filter.filterBtn);                    // open More Filters
        const kcDropdown = this.filter.FilterPlaceholders.first();
        await this.common.clickAndWait(kcDropdown);                              // open dropdown
        await this.page.locator('.e-list-item:visible')
            .filter({ hasText: option })
            .first()
            .click();                   
                                                    // pick option


        await this.common.clickAndWait(kcDropdown);                              // open dropdown
        await this.page.locator('.e-list-item:visible')
            .filter({ hasText: option })
            .first()
            .hover();    


        await this.common.clickAndWait(this.filter.closeMoreFilterDialog);      // apply + close
        await this.common.waitForProcessing();
    }

    /** Close the More Filters dialog without changing the selection. */
    async closeMoreFilters(): Promise<void> {
        await this.common.clickAndWait(this.filter.closeMoreFilterDialog);
    }
}