import { Page, Locator, expect } from "@playwright/test";

/**
 * Other.ts
 * ----------------------------------------------------------------------------
 * Orders page locators â€” BoldBI / BoldReports "btn&more.ts" conventions.
 * Fake locators are marked with TODO â€” replace after inspecting the live DOM.
 *
 * Columns (1-based):
 *   1 Order ID (link)          2 Amount                 3 Payment Received
 *   4 Amount Without Tax       5 Cancelled/Returned Amt 6 Order Status
 *   7 Payment Interval         8 Product Type           9 Order Type
 *  10 Order On (EST)          11 Cancelled/Returned ... 12 Customer ID (link)
 *  13 Customer Name (link)    14 Company (link)        15 Known Company (link)
 *  16 Shipping Country        17 License Type          18 Is Renewal Order
 *
 * NOT under test (per requirement): View Orders Summary, Lock Month,
 * Amount-Without-Tax/Exclude-Tax toggle behaviour.
 */

export class ThisPageLocators {


    readonly excelExportBtn: Locator;
    readonly InfoIcon: Locator;
    readonly RefreshBtn: Locator;
    readonly GridSearchBar: Locator;
    readonly GridSearchIcon: Locator;
    readonly recordTotal: Locator;
    readonly isNoRecord: Locator;

    // Summary cards (top row)
    // readonly TotalPositiveOrdersCard: Locator;
    // readonly NetAmountCard: Locator;
    // readonly PaymentReceivedCard: Locator;
    // readonly NegativeAmountCard: Locator;
    // readonly CancelledAmountCard: Locator;
    // readonly ReturnedAmountCard: Locator;
    // readonly FailureAmountCard: Locator;

    // Link columns
    readonly OrderIDColumnLink: Locator;
    readonly CustomerIDColumnLink: Locator;
    readonly CustomerNameColumnLink: Locator;
    readonly CompanyColumnLink: Locator;
    readonly KnownCompanyColumnLink: Locator;

    // ---- Orders Revenue Summary dialog (View Orders Summary) ----
    readonly ViewOrdersSummaryBtn: Locator;         // toolbar button that opens the dialog
    readonly SummaryDialogTitle: Locator;           // "Orders Revenue Summary"
    readonly SummaryDialogCloseBtn: Locator;        // X of the dialog
    readonly SummaryDialogRefreshBtn: Locator;      // refresh icon inside the dialog
    readonly SummaryMonthlyBtn: Locator;            // Monthly | Quarterly | Yearly
    readonly SummaryQuarterlyBtn: Locator;
    readonly SummaryYearlyBtn: Locator;
    readonly SummaryExcludeTaxToggle: Locator;      // "Exclude Tax" switch
    readonly SummaryRevenueRangeInput: Locator;     // "January 2022 - December 2024" / "2019 - 2022"
    readonly SummaryRevenueRangeCalendar: Locator;  // calendar icon of the range
    readonly SummaryPurchaseTypeDropdown: Locator;  // "Primary" dropdown
    readonly SummaryQuarterDropdown: Locator;       // visible only in Quarterly view
    readonly SummaryMonthDropdown: Locator;         // visible only in Yearly view


    readonly CardTotalPositiveAmount: Locator;       // dialog cards (7)
    readonly CardNNetAmount_Revenue: Locator;
    readonly CardPaymentReceived: Locator;
    readonly CardNegativeAmount: Locator;
    readonly CardCancelledAmount: Locator;
    readonly CardReturnedAmount: Locator;
    readonly CardFailureAmount: Locator;


    readonly SummaryCardTotalPositiveAmount: Locator;       // dialog cards (7)
    readonly SummaryCardNNetAmount_Revenue: Locator;
    readonly SummaryCardPaymentReceived: Locator;
    readonly SummaryCardNegativeAmount: Locator;
    readonly SummaryCardCancelledAmount: Locator;
    readonly SummaryCardReturnedAmount: Locator;
    readonly SummaryCardFailureAmount: Locator;
    
    readonly SummaryProductTabs: Locator;           // All | Syncfusion | Bold BI | Bold Reports | Bold Sign | Bold Desk | Code Studio
    readonly SummaryExcelExportBtn: Locator;        // Excel Export inside the dialog
    readonly SummaryTableHeaders: Locator;          // Month | Total Orders | Total Amount | ... (mode-dependent)
    readonly SummaryTableRows: Locator;             // data rows of the summary table

    // Total Adjustment Amount column Info icon + its tooltip/popover
    readonly SummaryTotalAdjustmentInfoIcon: Locator;
    readonly SummaryTotalAdjustmentInfoPopover: Locator;

    // Pagination inside the dialog
    readonly SummaryPaginationNext: Locator;
    readonly SummaryPaginationPrev: Locator;
    readonly SummaryPaginationFirst: Locator;
    readonly SummaryPaginationLast: Locator;
    readonly SummaryPaginationCurrentPage: Locator;

    // ---- Dialog-scoped locators for the Revenue Range / Purchase Type / Quarter / Month tests.
    //      TODO verify every selector below on the live DOM ----
    readonly SummaryDialog: Locator;                // root of the "Orders Revenue Summary" dialog
    readonly SummaryDialogRangeInput: Locator;      // Revenue Range input INSIDE the dialog
    readonly SummaryPurchaseTypeSelect: Locator;    // Purchase Type multi-select (checkbox list)
    readonly SummaryPeriodSelect: Locator;          // Quarter (Quarterly view) / Month (Yearly view) multi-select
    readonly SummaryDropdownItems: Locator;         // items of the currently OPEN multi-select popup
    readonly SummaryCRFInfoIcon: Locator;           // (i) icon next to the "C/R/F Amount" column header
    readonly SummaryInfoTooltip: Locator;           // tooltip shown by that (i) icon


    


    constructor(public page: Page) {

        // Excel Export â€” same id pattern BoldBI / BoldReports use
        this.excelExportBtn = page.locator('//*[@id="gridcollection_excelexport"]/span[2]').nth(0) // Excel button

        this.InfoIcon = page.locator('.info-icon, i[class*="info"], [title="Info"]').nth(0)   // TODO verify on live DOM
        this.RefreshBtn = page.getByText('Refresh', { exact: true }).nth(0)

        // In-grid search (top search bar is OUT of scope)
        this.GridSearchBar = page.locator('//*[@id="gridcollection_searchbar"]').nth(0)
        this.GridSearchIcon = page.locator('//*[@id="gridcollection_searchbutton"]').nth(0)

        // Record counter "1 - 28 of 28"
        this.recordTotal = page.locator('#record-total').nth(0)
        this.isNoRecord = page.locator('.e-emptyrow').nth(0)

        // ---- Summary cards â€” TODO verify selectors on live DOM ----
        // this.TotalPositiveOrdersCard = page.locator('.summary-card').nth(0)
        // this.NetAmountCard = page.locator('.summary-card').nth(1)
        // this.PaymentReceivedCard = page.locator('.summary-card').nth(2)
        // this.NegativeAmountCard = page.locator('.summary-card').nth(3)
        // this.CancelledAmountCard = page.locator('.summary-card').nth(4)
        // this.ReturnedAmountCard = page.locator('.summary-card').nth(5)
        // this.FailureAmountCard = page.locator('.summary-card').nth(6)

        // ---- Link columns (BoldBI btn&more style) â€” TODO verify ----
        this.OrderIDColumnLink = page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[1]/a')
        this.CustomerIDColumnLink = page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[12]/a')
        this.CustomerNameColumnLink = page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[13]/a')
        this.CompanyColumnLink = page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[14]/a')
        this.KnownCompanyColumnLink = page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[15]/a')

        // ---- Orders Revenue Summary dialog â€” TODO verify selectors on live DOM ----
        this.ViewOrdersSummaryBtn = page.getByText('View Orders Summary', { exact: true }).nth(0)
        this.SummaryDialogTitle = page.getByText('Orders Revenue Summary', { exact: true }).nth(0)
        this.SummaryDialogCloseBtn = page.locator('.e-dlg-closeicon-btn').nth(0)
        this.SummaryDialogRefreshBtn = page.locator('.e-dlg-header-content ~ *, .e-dlg-content').locator('i[class*="refresh"]').first() // TODO verify

        // View toggles (Monthly / Quarterly / Yearly)
        this.SummaryMonthlyBtn = page.getByRole('button', { name: 'Monthly' }).nth(0)
        this.SummaryQuarterlyBtn = page.getByRole('button', { name: 'Quarterly' }).nth(0)
        this.SummaryYearlyBtn = page.getByRole('button', { name: 'Yearly' }).nth(0)

        // Exclude Tax switch
        this.SummaryExcludeTaxToggle = page.locator('.e-switch-wrapper, .e-switch').nth(0) // TODO verify

        // Revenue Range input + calendar icon
        this.SummaryRevenueRangeInput = page.getByPlaceholder('Select a range').nth(0)
        this.SummaryRevenueRangeCalendar = page.locator('.e-range-icon').nth(0)

        // Purchase Type dropdown + mode-specific dropdowns
        this.SummaryPurchaseTypeDropdown = page.locator('//*[@id="purchaseTypeContainer"]/div/div').nth(0);
        this.SummaryQuarterDropdown = page.locator('.//*[@id="quarterContainer"]/div').nth(0);        
        this.SummaryMonthDropdown = page.locator('//*[@id="monthContainer"]/div').nth(0);

        // Dialog summary cards (7) â€” TODO verify: cards inside the dialog
        this.CardTotalPositiveAmount = page.locator('#card-append-1').nth(0)
        this.CardNNetAmount_Revenue = page.locator('#card-append-2').nth(0)
        this.CardPaymentReceived = page.locator('#card-append-3').nth(0)
        this.CardNegativeAmount= page.locator('#card-append-4').nth(0)
        this.CardCancelledAmount = page.locator('#card-append-5').nth(0)
        this.CardReturnedAmount = page.locator('#card-append-6').nth(0)
        this.CardFailureAmount = page.locator('#card-append-7').nth(0)


        this.SummaryCardTotalPositiveAmount = page.locator('#summary-revenue-value').nth(0);
        this.SummaryCardNNetAmount_Revenue = page.locator('#summary-netAmount-value').nth(0);
        this.SummaryCardPaymentReceived = page.locator('#summary-receivedpayment-value').nth(0);
        this.SummaryCardNegativeAmount= page.locator('#summary-negativeAmount-value').nth(0);
        this.SummaryCardCancelledAmount = page.locator('#summary-cancelledAmount-value').nth(0);
        this.SummaryCardReturnedAmount = page.locator('#summary-returnedAmount-value').nth(0);
        this.SummaryCardFailureAmount = page.locator('#summary-failureAmount-value').nth(0);

        // Product tabs inside the dialog (All | Syncfusion | Bold BI | ...)
        this.SummaryProductTabs = page.locator('.e-dlg-content button, .e-dlg-content .tab-button')

        // Excel Export inside the dialog
        this.SummaryExcelExportBtn = page.getByText('Excel Export', { exact: true }).nth(0)

        // Summary table (mode-dependent headers: Month | Quarter | Year ...)
        this.SummaryTableHeaders = page.locator('.e-dlg-content table th')
        this.SummaryTableRows = page.locator('.e-dlg-content table tbody tr')

        // Info (i) icon on the "Total Adjustment Amount" column header + its popover
        // TODO verify: info icons are typically .e-icons.e-info / i.info inside th
        this.SummaryTotalAdjustmentInfoIcon = page.locator('th', { hasText: 'Total Adjustment Amount' }).locator('i, .e-icons, [class*="info"]').first()
        this.SummaryTotalAdjustmentInfoPopover = page.locator('.e-tooltip, .e-popup-open, .sb-tooltip').first() // TODO verify

        // Pagination INSIDE the dialog (Syncfusion pager inside .e-dlg-content)
        this.SummaryPaginationNext = page.locator('.e-dlg-content [aria-label="Go to next page"], .e-dlg-content .e-nextpage').first()
        this.SummaryPaginationPrev = page.locator('.e-dlg-content [aria-label="Go to previous page"], .e-dlg-content .e-prevpage').first()
        this.SummaryPaginationFirst = page.locator('.e-dlg-content [aria-label="Go to first page"], .e-dlg-content .e-firstpage').first()
        this.SummaryPaginationLast = page.locator('.e-dlg-content [aria-label="Go to last page"], .e-dlg-content .e-lastpage').first()
        this.SummaryPaginationCurrentPage = page.locator('.e-dlg-content .e-currentitem, .e-dlg-content .e-numericcontainer').first()

        // ---- Dialog-scoped locators - TODO verify on live DOM ----
        this.SummaryDialog = page.locator('.e-dialog').filter({ hasText: 'Orders Revenue Summary' }).first()
        this.SummaryDialogRangeInput = this.SummaryDialog.locator('#rangePicker').nth(2)
        this.SummaryPurchaseTypeSelect = this.SummaryDialog.locator('//*[@id="purchaseTypeContainer"]/div/div').nth(0)   // TODO verify
        this.SummaryPeriodSelect = this.SummaryDialog.locator('.e-multiselect').nth(1)         // TODO verify (Quarterly / Yearly view only)
        this.SummaryDropdownItems = page.locator('.e-popup-open').nth(1)            // TODO verify
        this.SummaryCRFInfoIcon = this.SummaryDialog.locator('th', { hasText: 'C/R/F Amount' }).locator('i, svg, .e-icons, [class*="info"]').first() // TODO verify
        this.SummaryInfoTooltip = page.locator('.e-tooltip-wrap, [role="tooltip"], .MuiTooltip-tooltip').first()                                 // TODO verify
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
