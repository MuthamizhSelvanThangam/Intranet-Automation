import { Page, Locator, expect } from "@playwright/test";



export class ThisPageFilter {

    readonly KnownCompanyTypeDropdown: Locator;
    readonly AccountOriginTypeDropdown: Locator;
    readonly LoginTypeDropdown: Locator;
    readonly SelectRange: Locator;
    readonly dialogBox: Locator;
    readonly CustomerIdFieldInput: Locator;
    readonly CustomerEmailFieldInput: Locator;
    readonly CreatedOnClearFilter: Locator;
    readonly CustomerIdClearFilter: Locator;
    readonly CustomerEmailClearFilter: Locator;
    readonly closeMoreFilterDialog: Locator;
    readonly filterResetbtn: Locator;
    readonly filterBtn: Locator;
    readonly dropdownDialog: Locator;
    readonly showInternalTenant: Locator;
    readonly calendarIcon: Locator;
    readonly defaultRangeSet: Locator;
    readonly CustomerIdLoadbtn: Locator;
    readonly CustomerEmailLoadbtn: Locator;
    readonly CustomerIdClearbtn: Locator;
    readonly CustomerEmailClearbtn: Locator;

    constructor(public page: Page) {

        // Known Company Type multi-select dropdown
        this.KnownCompanyTypeDropdown = page.locator('.e-multi-select-wrapper').nth(0);

        // Account Origin Type multi-select dropdown
        this.AccountOriginTypeDropdown = page.locator('.e-multi-select-wrapper').nth(1);

        // Login Type multi-select dropdown
        this.LoginTypeDropdown = page.locator('.e-multi-select-wrapper').nth(3);

        // Created On filter date range field
        this.SelectRange = page.getByPlaceholder('Select a range').nth(0);

        // Calendar icon in Created On date filter
        this.calendarIcon = page.locator('.e-range-icon').nth(0);

        // Active filter popup/dialog
        this.dialogBox = page.locator('.e-popup-open');

        // Customer ID filter input field
        this.CustomerIdFieldInput = page.locator('#customer-id');

        // Customer Email filter input field
        this.CustomerEmailFieldInput = page.locator('#customer-email');

        // Customer ID filter Load 
        this.CustomerIdLoadbtn = page.locator('#customer-id-load-btn');

        // Customer Email filter Load 
        this.CustomerEmailLoadbtn = page.locator('#customer-email-load-btn');

        // Customer ID filter Clear 
        this.CustomerIdClearbtn = page.locator('#customer-id-clear-btn');

        // Customer Email filter Clear 
        this.CustomerEmailClearbtn = page.locator('#customer-email-clear-btn');

        // Clear icon for Created On date range filter
        this.CreatedOnClearFilter = page
            .getByPlaceholder('Select a range')
            .nth(0)
            .locator('.e-clear-icon');

        // Clear button for Customer ID filter
        this.CustomerIdClearFilter = page.locator('#customer-id-clear-btn');

        // Clear button for Customer Email filter
        this.CustomerEmailClearFilter = page.locator('customer-email-clear-btn');

        // Close button for More Filters dialog
        this.closeMoreFilterDialog = page.locator('.e-dlg-closeicon-btn').nth(0);

        // Reset/Clear all applied filters button
        this.filterResetbtn = page.locator('.clear-filter').nth(0);

        // Open More Filters button
        this.filterBtn = page.locator('#moreFilters').nth(0);

        // Dropdown popup container
        this.dropdownDialog = page.locator('#filter-append-1_popup').nth(0);

        // Show Internal Tenant checkbox
        this.showInternalTenant = page.locator('.e-checkbox-wrapper').nth(0);

        // Default date range options list
        this.defaultRangeSet = page.locator('.e-list-item');
    }


    async clickAndWait(locator: Locator): Promise<void> {
        await locator.waitFor({ state: 'visible' });
        await locator.click();
        await this.page.waitForTimeout(500);
    }


    async SetOneYearRange() {
        await this.page.getByPlaceholder('Select a range').nth(0).fill('1/1/2025 - 12/31/2025');
        await this.page.keyboard.press('Enter');
        await this.page.waitForTimeout(2000);
    }

    async SetThisMonthRange() {
        await this.page.waitForTimeout(200);
        this.clickAndWait(this.calendarIcon);
        this.clickAndWait(this.page.locator('#datepicker-filter_popup').getByText('This Month', { exact: true }));
        await this.page.waitForTimeout(2000);
    }

    async SetTodayRange() {
        await this.page.waitForTimeout(200);
        this.clickAndWait(this.calendarIcon);
        this.clickAndWait(this.page.locator('#datepicker-filter_popup').getByText('Today', { exact: true }));
        await this.page.waitForTimeout(2000);
    }

    async SetLast3DaysRange() {
        await this.page.waitForTimeout(200);
        this.clickAndWait(this.calendarIcon);
        this.clickAndWait(this.page.locator('#datepicker-filter_popup').getByText('Last 3 Days', { exact: true }));
        await this.page.waitForTimeout(2000);
    }

    async SetYesterdayRange() {
        await this.page.waitForTimeout(200);
        this.clickAndWait(this.calendarIcon);
        this.clickAndWait(this.page.locator('#datepicker-filter_popup').getByText('Yesterday', { exact: true }));
        await this.page.waitForTimeout(2000);
    }

    async SetLastMonthRange() {
        await this.page.waitForTimeout(200);
        this.clickAndWait(this.calendarIcon);
        this.clickAndWait(this.page.locator('#datepicker-filter_popup').getByText('Last Month', { exact: true }));
        await this.page.waitForTimeout(2000);
    }

    async SetCurrentYearRange() {
        await this.page.waitForTimeout(200);
        this.clickAndWait(this.calendarIcon);
        this.clickAndWait(this.page.locator('#datepicker-filter_popup').getByText('Current Year', { exact: true }));
        await this.page.waitForTimeout(2000);
    }


    async setCustomRange(x: string) {
        await this.page.getByPlaceholder('Select a range').nth(0).fill(x);
        await this.page.keyboard.press('Enter');
        await this.page.waitForTimeout(2000);
    }

}