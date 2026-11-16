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
 *   openFiltersDialog() / closeFiltersDialog() / applyFilters() / cancelFilters()
 *   getOrderedOnRange()
 *   applyOrderedOnPreset(presetName)        - Today/Yesterday/.../Custom Range
 *   setSetLastYear(state)                   - toggle the Set Last Year checkbox
 *   getDropdownOptions(dropdown)            - options of one single-select dropdown
 *   selectDropdownOption(dropdown, option)  - pick one option
 *   clearDropdown(dropdown)
 *   getGridRowCount() / getColumnValues(ColumnNo)
 *   getSummaryCardValue(card)               - "$ 47,128.44" -> 47128.44
 *   openLinkInPopup(linkLocator)            - popup URL capture
 *   returnToPage(url)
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





    /** Close any open dialog (X icon) — safe no-op when none is open. */
    async closeAnyDialog(): Promise<void> {
        const closeBtn = this.page.locator('.e-dlg-content:visible .e-icon-dlg-close').first();
        if (await closeBtn.isVisible().catch(() => false)) {
            await closeBtn.click().catch(() => { });
            await this.page.waitForTimeout(500);
        }
    }

    /**
     * Parse the record counter "1 - 28 of 28" into {start, end, total}.
     * Uses the shared #record-* ids when present, else parses the text.
     */
    async getRecordCounterParts(): Promise<{ start: number; end: number; total: number }> {
        const start = Number(await this.page.locator('#record-start').first().innerText().catch(() => ''));
        const end = Number(await this.page.locator('#record-end').first().innerText().catch(() => ''));
        const total = Number(await this.page.locator('#record-total').first().innerText().catch(() => ''));

        if (!isNaN(start) && !isNaN(end) && !isNaN(total)) {
            return { start, end, total };
        }
        // fallback: parse "1 - 28 of 28" from any counter element
        const text = await this.page.locator('.e-recordplusrating, .record-counter').first().innerText().catch(() => '');
        const m = text.match(/(\d+)\s*-\s*(\d+)\s*of\s*(\d+)/);
        if (m) return { start: Number(m[1]), end: Number(m[2]), total: Number(m[3]) };
        return { start: 0, end: 0, total: 0 };
    }

    // ------------------------------------------------------------------
    // MORE FILTER DIALOG
    // ------------------------------------------------------------------

    /** Open the Filters (More Filter) dialog and wait until it is visible. */
    async openFiltersDialog(): Promise<void> {
        await this.clickAndWait(this.filter.filterBtn);
        await this.filter.dialogBox.first().waitFor({ state: 'visible', timeout: 15000 });
        await this.page.waitForTimeout(500);
    }

    /** Close the dialog via the X icon WITHOUT applying (discard changes). */
    async closeFiltersDialog(): Promise<void> {
        await this.clickAndWait(this.filter.closeMoreFilterDialog);
        await this.common.waitForProcessing();
    }

    /**
     * APPLY the More Filter dialog via the Apply button (Orders-specific —
     * unlike BoldBI, the X icon here discards; only Apply commits the filters).
     */
    async applyFiltersDialog(): Promise<void> {
        await this.filter.applyBtn.waitFor({ state: 'visible', timeout: 10000 });
        await this.clickAndWait(this.filter.applyBtn);

        // dialog closes itself after Apply
        await this.filter.dialogBox.nth(0).waitFor({ state: 'hidden', timeout: 15000 }).catch(() => { });
        await this.waitForProcessing();
        await this.waitForProcessing();
    }

    // ------------------------------------------------------------------
    // ORDERED ON — date range + presets + Set Last Year
    // (applied via the Apply button — Orders dialog behaviour)
    // ------------------------------------------------------------------

    /** Current text of the Ordered On range input, e.g. "11/1/2021 - 11/30/2021". */
    async getOrderedOnRange(): Promise<string> {
        return String(await this.filter.SelectRange.inputValue().catch(async () => await this.filter.SelectRange.innerText()));
    }

    /** Open the calendar popup and click one preset (Today, Last 3 Days, ...). */
    async applyOrderedOnPreset(presetName: string): Promise<void> {
        await this.clickAndWait(this.filter.calendarIcon);
        const preset = this.page.locator('.e-list-item:visible').filter({ hasText: presetName }).first();
        await preset.waitFor({ state: 'visible', timeout: 10000 });
        await preset.click();
        await this.page.waitForTimeout(500);
    }

    /**
     * Toggle the "Set Last Year" checkbox. Each click shifts the CURRENT
     * range back by one year (checked repeatedly = repeatedly -1y per click).
     */
    async setSetLastYear(state: boolean): Promise<void> {
        const box = this.filter.SetLastYearCheckbox;
        const isChecked = (await box.getAttribute('aria-checked').catch(() => null)) === 'true';
        if (isChecked !== state) {
            await this.clickAndWait(box);
            await this.page.waitForTimeout(500);
        }
    }

    // ------------------------------------------------------------------
    // SINGLE-SELECT DROPDOWNS (Payment Interval, Product Type, ...)
    // ------------------------------------------------------------------

    // ------------------------------------------------------------------
    // DROPDOWN FILTERS — BoldBI Tenants logic (nthFilter-based)
    // ------------------------------------------------------------------

    /**
     * Open a filter dialog, fetch its dropdown options, close dialog.
     * (BoldBI fetchFilterOptions — verbatim logic.)
     */
    async fetchFilterOptions(nthFilter: number): Promise<string[]> {

        await this.clickAndWait(this.filter.filterBtn);

        await this.filter.OpenDropdown
            .nth(nthFilter)
            .waitFor({ state: 'visible' });

        await this.filter.OpenDropdown
            .nth(nthFilter)
            .click();

        await this.page.waitForTimeout(500);

        await this.filter.dialogBox
            .nth(1)
            .waitFor({ state: 'visible' });

        const optionsText = await this.filter.dialogBox
            .nth(1)
            .innerText();

        const options = optionsText
            .split('\n')
            .map((x: string) => x.trim());

        await this.clickAndWait(
            this.filter.closeMoreFilterDialog
        );

        await this.filter.dialogBox
            .nth(1)
            .waitFor({ state: 'hidden' });

        await this.waitForProcessing();

        return options;
    }

    /**
     * Apply dropdown filter (BoldBI applyDropdownFilter — verbatim logic):
     * open dialog -> hover the filter row -> clear any previous selection ->
     * open the dropdown -> pick the option by exact text -> close (applies).
     */
    async applyDropdownFilter(
        nthFilter: number,
        currentOption: string,
        useGetByText: boolean = true
    ): Promise<void> {

        await this.clickAndWait(this.filter.filterBtn);

        await this.filter.FilterPlaceholders
            .nth(nthFilter + 1)
            .waitFor({ state: 'visible' });

        await this.hoverAndWait(
            this.filter.FilterPlaceholders.nth(nthFilter + 1)
        );

        const clearFilter =
            this.filter.clearFilter.nth(nthFilter);

        if (await clearFilter.isVisible()) {
            await clearFilter.click();
            await this.waitForProcessing();
            await this.waitForProcessing();
            await this.waitForProcessing();
            await this.waitForProcessing();
        }

        await this.filter.OpenDropdown
            .nth(nthFilter)
            .waitFor({ state: 'visible' });

        await this.filter.OpenDropdown
            .nth(nthFilter)
            .click();

        await this.page.waitForTimeout(500);

        await this.filter.dialogBox
            .nth(1)
            .waitFor({ state: 'visible' });

        const optionLocator =
            this.filter.dialogBox
                .nth(1)
                .getByText(currentOption, {
                    exact: true
                });

        if (useGetByText) {
            await optionLocator.waitFor({
                state: 'visible'
            });
        }

        await optionLocator.click();

        await this.page.waitForTimeout(500);

        await this.page.locator('#morefilters-dialog_title').click();

        await this.page.waitForTimeout(500);

        // ---- APPLY the filter (Orders dialog has an Apply button) ----
        await this.filter.applyBtn.waitFor({
            state: 'visible',
            timeout: 10000
        });

        await this.clickAndWait(
            this.filter.applyBtn
        );

        // await this.filter.dialogBox
        //     .nth(0)
        //     .waitFor({
        //         state: 'hidden',
        //         timeout: 15000
        //     });

        await this.waitForProcessing();
        await this.waitForProcessing();
        await this.waitForProcessing();
        await this.waitForProcessing();
        await this.waitForProcessing();
    }

    /**
     * FULL OPTION SWEEP — BoldBI FilterValidation logic:
     * capture the full dataset once, then for EVERY option (slice(1) drops
     * the placeholder): navigate to first page, calculate the expected
     * count, apply the filter, verify every row's column value equals the
     * option AND the row count matches the expected count.
     *
     * Purchase Type maps: option "Primary" -> column "No", "Renewal" -> "Yes".
     * 
     * 
     */


    async  dataContainsInColumn(ColumnNo: Number , emptyColumn: string[])
{
    let TotalNoOfItem = Number(await this.page.locator('#record-total').innerText());
    let total = 0;
    let Index = 0;
    let noOfCells = await this.page.locator(`//*[@id="gridcollection_content_table"]/tbody/tr/td[${ColumnNo}]`).count();

   while(TotalNoOfItem > 0)
   {
      noOfCells = await this.page.locator(`//*[@id="gridcollection_content_table"]/tbody/tr/td[${ColumnNo}]`).count();
      let n = 0;
      total += noOfCells;

      while (noOfCells > n) {
        emptyColumn[Index] = String(await this.page.locator(`//*[@id="gridcollection_content_table"]/tbody/tr/td[${ColumnNo}]`).nth(n).innerText());
        Index++;
        n++;
      }


      await this.pagination.goToNextPageBtn.click();
      await this.waitForProcessing();
      await this.waitForProcessing();
      await this.waitForProcessing();
      await this.waitForProcessing();



      TotalNoOfItem = TotalNoOfItem - 50

    }

    
    await this.pagination.FirstPageBtn.click();
      await this.waitForProcessing();
      await this.waitForProcessing();
      await this.waitForProcessing();
      await this.waitForProcessing();
    

}

    async validateDropdownEveryOption(
        nthFilter: number,
        filterName: string,
        ColumnNo: number,
    ): Promise<{ option: string; rows: number; matched: boolean }[]> {

        // Get full dataset BEFORE any filter (BoldBI rule 1)
        const allRecords: string[] = [];
        await this.dataContainsInColumn(ColumnNo, allRecords);


        // Fetch dropdown values
        const options = await this.fetchFilterOptions(nthFilter);
        expect(options.length, `${filterName} dropdown must list options`).toBeGreaterThan(0);

        const results: { option: string; rows: number; matched: boolean }[] = [];

        // Validate each dropdown option (slice(1) drops the placeholder)
        for (const currentOption of options.slice(1)) {

            // grid-column text for this option (Purchase Type special case)
            const expectedValue = filterName === 'Purchase Type'
                ? (currentOption === 'Primary' ? 'No' : currentOption === 'Renewal' ? 'Yes' : currentOption)
                : currentOption;

            await this.navigateToFirstPage();
            await this.navigateToFirstPage();
        await this.page.waitForTimeout(3000);

            // Calculate expected count from the unfiltered dataset
            const expectedCount = allRecords.filter(
                value => value.split('\n')[0].trim() === expectedValue
            ).length;

            // Apply filter
            await this.applyDropdownFilter(nthFilter, currentOption);

            // Get filtered data
            const filteredRecords: string[] = [];
            await this.dataContainsInColumn(ColumnNo, filteredRecords);

            // Validate values
            for (const value of filteredRecords) {
                const clean = value.split('\n')[0].trim();
                if (clean !== expectedValue) {
                    console.log(`Selected Filter: "${currentOption}" | Expected Value: "${expectedValue}" | Actual Value: "${clean}"`);
                }
                expect(clean, `[${filterName}="${currentOption}"] every row's column ${ColumnNo} must equal "${expectedValue}"`).toBe(expectedValue);
            }

            // Validate count
            if (filteredRecords.length !== expectedCount) {
                console.log(`Selected Filter: "${currentOption}" | Expected Count: ${expectedCount} | Actual Count: ${filteredRecords.length}`);
            }
            expect(filteredRecords.length, `[${filterName}="${currentOption}"] row count must match the unfiltered dataset`).toBe(expectedCount);

            results.push({ option: currentOption, rows: filteredRecords.length, matched: true });
        }
        return results;
    }

    // ------------------------------------------------------------------
    // GRID DATA
    // ------------------------------------------------------------------

    /** Rows currently displayed. */
    async getGridRowCount(): Promise<number> {
        return await this.page.locator('//*[@id="gridcollection_content_table"]/tbody/tr').count();
    }

    /** All values of one column (1-based) on the current page. */
    async getColumnValues(ColumnNo: number): Promise<string[]> {
        const values: string[] = [];
        const cells = this.page.locator(`//*[@id="gridcollection_content_table"]/tbody/tr/td[${ColumnNo}]`);
        const count = await cells.count();
        for (let i = 0; i < count; i++) {
            values.push(String(await cells.nth(i).innerText()));
        }
        return values;
    }

    /** Parse a "$ 47,128.44" summary-card string into a number. */
    async getSummaryCardValue(card: Locator): Promise<number> {
        const text = String(await card.innerText());
        return Number(text.replace(/[^0-9.-]/g, ''));
    }

    // ------------------------------------------------------------------
    // LINKS / NAVIGATION
    // ------------------------------------------------------------------

    /** Click a link, capture its target URL (popup or same-tab) and come back. */
    async openLinkAndCaptureUrl(link: Locator): Promise<string> {
        const [popup] = await Promise.all([
            this.page.waitForEvent('popup', { timeout: 10000 }).catch(() => null),
            link.click(),
        ]);

        if (popup) {
            const url = popup.url();
            await popup.close().catch(() => { });
            return url;
        }
        // same-tab navigation
        const url = this.page.url();
        await this.returnToPage(await this.page.evaluate(() => window.location.origin));
        return url;
    }

    /** Navigate back to the Orders page and wait for the grid. */
    async returnToPage(url: string): Promise<void> {
        await this.page.goto(url);
        await this.page.locator('.body-section').first().waitFor({ state: 'visible', timeout: 30000 });
        await this.page.waitForLoadState('networkidle').catch(() => { });
        await this.page.waitForTimeout(3000);
    }

    // ------------------------------------------------------------------
    // ORDERS REVENUE SUMMARY DIALOG (View Orders Summary)
    // ------------------------------------------------------------------

    /** Open the View Orders Summary dialog and wait for it. */
    async openOrdersSummaryDialog(): Promise<void> {
        await this.clickAndWait(this.locators.ViewOrdersSummaryBtn);
        await this.locators.SummaryDialogTitle.waitFor({ state: 'visible', timeout: 15000 });
        await this.page.waitForTimeout(1000);
    }

    /** Close the Orders Revenue Summary dialog (X icon). */
    async closeOrdersSummaryDialog(): Promise<void> {
        await this.clickAndWait(this.locators.SummaryDialogCloseBtn);
        await this.locators.SummaryDialogTitle.waitFor({ state: 'hidden', timeout: 5000 }).catch(() => { });
        await this.page.waitForTimeout(500);
    }

    /** Switch the summary view (Monthly | Quarterly | Yearly). */
    async setSummaryView(view: 'Monthly' | 'Quarterly' | 'Yearly'): Promise<void> {
        const btn = view === 'Monthly' ? this.locators.SummaryMonthlyBtn
            : view === 'Quarterly' ? this.locators.SummaryQuarterlyBtn
                : this.locators.SummaryYearlyBtn;
        await this.clickAndWait(btn);
        await this.page.waitForTimeout(1000);
    }

    /**
     * Parse one summary card value like "$ 47,128.44" into a number.
     * Handles $, commas, parentheses (accounting negatives).
     */
    async getSummaryCardNumber(card: Locator): Promise<number> {
        const text = String(await card.innerText());
        const cleaned = text.replace(/[$,\s]/g, '');
        const negative = /^\(.*\)$/.test(cleaned);
        const value = Number(negative ? cleaned.replace(/[()]/g, '') : cleaned);
        return negative ? -value : value;
    }

    /** Read the summary table headers (mode-dependent: Month/Quarter/Year ...). */
    async getSummaryTableHeaders(): Promise<string[]> {
        const headers: string[] = [];
        const count = await this.locators.SummaryTableHeaders.count();
        for (let i = 0; i < count; i++) {
            headers.push(String(await this.locators.SummaryTableHeaders.nth(i).innerText()).trim());
        }
        return headers;
    }

    /** Read the summary table's first column labels (Month/Quarter/Year values). */
    async getSummaryTableFirstColumn(): Promise<string[]> {
        const labels: string[] = [];
        const rows = this.locators.SummaryTableRows;
        const count = await rows.count();
        for (let i = 0; i < count; i++) {
            labels.push(String(await rows.nth(i).locator('td').first().innerText()).trim());
        }
        return labels;
    }

    /** Number of data rows in the summary table. */
    async getSummaryTableRowsCount(): Promise<number> {
        return await this.locators.SummaryTableRows.count();
    }

    /** True when the given summary view is the ACTIVE one. */
    async isSummaryViewActive(view: 'Monthly' | 'Quarterly' | 'Yearly'): Promise<boolean> {
        const btn = view === 'Monthly' ? this.locators.SummaryMonthlyBtn
            : view === 'Quarterly' ? this.locators.SummaryQuarterlyBtn
                : this.locators.SummaryYearlyBtn;
        // active state may be a class or aria-pressed — try both
        const cls = String(await btn.getAttribute('class').catch(() => ''));
        if (cls.includes('active') || cls.includes('e-active') || cls.includes('selected')) return true;
        return (await btn.getAttribute('aria-pressed').catch(() => '')) === 'true';
    }

    /** Current Revenue Range text ("January 2022 - December 2024" / "2019 - 2022"). */
    async getSummaryRevenueRange(): Promise<string> {
        return String(await this.locators.SummaryRevenueRangeInput.inputValue()
            .catch(async () => await this.locators.SummaryRevenueRangeInput.innerText()));
    }

    /** Current Purchase Type selection text (e.g. "Primary"). */
    async getSummaryPurchaseType(): Promise<string> {
        return String(await this.locators.SummaryPurchaseTypeDropdown.innerText());
    }

    /** Click one product tab inside the summary dialog by its name. */
    async clickSummaryProductTab(tabName: 'All' | 'Syncfusion' | 'Bold BI' | 'Bold Reports' | 'Bold Sign' | 'Bold Desk' | 'Code Studio'): Promise<void> {
        const tab = this.locators.SummaryProductTabs.filter({ hasText: tabName }).first();
        await tab.waitFor({ state: 'visible', timeout: 10000 });
        await this.clickAndWait(tab);
        await this.waitForProcessing();
    }

    /** Open the Revenue Range calendar (via its calendar icon). */
    async openSummaryCalendar(): Promise<void> {
        await this.clickAndWait(this.locators.SummaryRevenueRangeCalendar);
        await this.page.waitForTimeout(1000);
    }

    /** True when the calendar popup is visible. */
    async isSummaryCalendarOpen(): Promise<boolean> {
        return await this.page.locator('.e-calendar, .e-datepicker-popup, .e-popup-open').first().isVisible().catch(() => false);
    }

    /**
     * Download + parse the summary XLSX: click Excel Export, wait for the
     * download, then validate with the xlsx library that
     *   - the workbook opens without errors
     *   - there are no duplicate data rows
     *   - there are no fully-empty rows / columns
     * Returns { fileName, rowsCount, duplicateRows, emptyRows, emptyCols }.
     */
    async exportSummaryAndValidateXlsx(downloadDir: string): Promise<{ fileName: string; rowsCount: number; duplicateRows: number; emptyRows: number; emptyCols: number }> {
        const XLSX = await import('xlsx');
        const path = await import('path');

        const [download] = await Promise.all([
            this.page.waitForEvent('download', { timeout: 60000 }),
            this.clickAndWait(this.locators.SummaryExcelExportBtn),
        ]);

        const fileName = download.suggestedFilename();
        const filePath = path.join(downloadDir, fileName);
        await download.saveAs(filePath);

        // must be XLSX format
        if (!fileName.toLowerCase().endsWith('.xlsx')) {
            throw new Error(`Export must be .xlsx, got: ${fileName}`);
        }

        // parse the workbook — opening without errors proves file integrity
        const workbook = XLSX.read(filePath, { type: 'file' });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const rows: Record<string, unknown>[] = XLSX.utils.sheet_to_json(sheet, { defval: '' });

        // duplicate check: serialize each data row
        const seen = new Set<string>();
        let duplicateRows = 0;
        for (const row of rows) {
            const key = JSON.stringify(row);
            if (seen.has(key)) duplicateRows++;
            seen.add(key);
        }

        // empty rows check: a row whose every cell is empty
        let emptyRows = 0;
        for (const row of rows) {
            if (Object.values(row).every(v => String(v).trim() === '')) emptyRows++;
        }

        // empty columns check: a column whose every cell is empty
        const colKeys = [...new Set(rows.flatMap(r => Object.keys(r)))];
        let emptyCols = 0;
        for (const col of colKeys) {
            if (rows.every(r => String(r[col]).trim() === '')) emptyCols++;
        }

        return { fileName, rowsCount: rows.length, duplicateRows, emptyRows, emptyCols };
    }

    // ------------------------------------------------------------------
    // GRID vs SUMMARY DATA MATCH (range -> collect -> compare)
    // ------------------------------------------------------------------

    /**
     * Collect Orders grid rows with the applied range: Order On date (col 10),
     * Amount (col 2) and product (Product Type col 8).
     *
     * PERFORMANCE: the Orders dataset is large, so this samples ONLY the
     * FIRST and LAST page (per requirement) instead of walking every page.
     * The data-match tests compare per-period TOTALS against these sampled
     * rows — treat the comparison as a sample-based sanity check.
     */
    async collectGridOrders(): Promise<{ orderOn: string; amount: number; product: string }[]> {
        const rows: { orderOn: string; amount: number; product: string }[] = [];

        const collectPage = async () => {
            const cells10 = this.page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[10]');
            const count = await cells10.count();
            for (let i = 0; i < count; i++) {
                const orderOn = String(await cells10.nth(i).innerText()).trim();
                const amountText = String(await this.page.locator(`//*[@id="gridcollection_content_table"]/tbody/tr[${i + 1}]/td[2]`).innerText()).trim();
                const product = String(await this.page.locator(`//*[@id="gridcollection_content_table"]/tbody/tr[${i + 1}]/td[8]`).innerText()).trim();
                const amount = Number(amountText.replace(/[^0-9.-]/g, ''));
                rows.push({ orderOn, amount: isNaN(amount) ? 0 : amount, product });
            }
        };

        // ---- FIRST page ----
        await this.pagination.FirstPageBtn.waitFor({ state: 'visible' });
        await this.pagination.FirstPageBtn.click();
        await this.waitForProcessing();
        await collectPage();

        // ---- LAST page (only when there is more than one page) ----
        const total = Number(await this.page.locator('#record-total').innerText());
        if (total > 50) {
            await this.pagination.LastPageBtn.click();
            await this.waitForProcessing();
            await collectPage();
        }

        // back to the FIRST page for whatever comes next
        await this.pagination.FirstPageBtn.click();
        await this.waitForProcessing();
        return rows;
    }

    /**
     * Aggregate collected grid orders per product tab for one period mode.
     * view: 'Monthly' | 'Quarterly' | 'Yearly' — defines the aggregation key.
     * productMap: maps grid Product Type text -> summary tab name.
     */
    aggregateOrders(
        orders: { orderOn: string; amount: number; product: string }[],
        view: 'Monthly' | 'Quarterly' | 'Yearly',
        productTab: string,
    ): { key: string; totalAmount: number }[] {

        // map grid product names to summary tabs
        const map: Record<string, string> = {
            'Bold BI': 'Bold BI', 'BoldBI': 'Bold BI',
            'Bold Reports': 'Bold Reports', 'BoldReports': 'Bold Reports',
            'Bold Sign': 'Bold Sign', 'BoldSign': 'Bold Sign',
            'Bold Desk': 'Bold Desk', 'BoldDesk': 'Bold Desk',
            'Code Studio': 'Code Studio',
            // everything else counts under Syncfusion
        };

        const periodKey = (dateStr: string): string => {
            const d = new Date(dateStr);
            if (isNaN(d.getTime())) return 'invalid';
            if (view === 'Monthly') {
                const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
                return `${months[d.getMonth()]} ${d.getFullYear()}`;
            }
            if (view === 'Quarterly') return `${d.getFullYear()}-Q${Math.floor(d.getMonth() / 3) + 1}`;
            return String(d.getFullYear());
        };

        const acc = new Map<string, number>();
        for (const o of orders) {
            let tab = map[o.product];
            if (!tab) {
                // grid product text not in map -> Syncfusion bucket (covers Syncfusion products + unmapped)
                tab = 'Syncfusion';
            }
            if (productTab !== 'All' && tab !== productTab) continue;
            const k = periodKey(o.orderOn);
            acc.set(k, (acc.get(k) ?? 0) + o.amount);
        }
        return [...acc.entries()].map(([key, totalAmount]) => ({ key, totalAmount }));
    }

    /** Read the summary table as [{ label, totalAmount }] rows. */
    async getSummaryTableData(): Promise<{ label: string; totalAmount: number }[]> {
        const rows = await this.locators.SummaryTableRows.count();
        const out: { label: string; totalAmount: number }[] = [];
        for (let i = 0; i < rows; i++) {
            const row = this.locators.SummaryTableRows.nth(i);
            const label = String(await row.locator('td').first().innerText()).trim();
            const cells = await row.locator('td').allInnerTexts();
            // "Total Amount" column position: 3rd column per the screenshot
            const amtText = (cells[2] ?? '').replace(/[^0-9.-]/g, '');
            out.push({ label, totalAmount: Number(amtText) });
        }
        return out;
    }
}
