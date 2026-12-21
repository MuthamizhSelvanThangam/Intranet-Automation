import { Page, Locator, expect } from "@playwright/test";
import { CommonPaginationLocators } from '../../../../../../Common/CommonLocators/paginationLocators';
import { GridLocators } from '../../../../../../Common/CommonLocators/gridLocators';
import { PageActions } from '../../../../../../Common/PageActions';
import { ThisPageFilter } from '../helpers/Filter';
import { ThisPageLocators, GRID_COLUMNS, NLR_REVENUE_TYPE, DOS_REVENUE_TYPE } from '../helpers/Other';

/**
 * functions.ts
 * ----------------------------------------------------------------------------
 * New Customer Revenue List — page-specific helpers ONLY. Everything here is used by
 * more than one test. Test steps and one-off validations live inside the tests.
 * Generic actions (clickAndWait, navigateToFirstPage, ...) come from Common/PageActions.
 *
 * Verification range for every test except the Opp. Closed Date range tests:
 *   06/01/2020 - 01/31/2027  (BASE_RANGE). restoreState() puts it back after each test.
 */

export const BASE_RANGE = '6/1/2020 - 1/31/2027';

export const PAGE_SIZE = 50;

// ---------------------------------------------------------------------------
// Pure parsing helpers
// ---------------------------------------------------------------------------

/** "$ 95,096.50" -> 95096.5 ;  "" -> NaN */
export function parseMoney(text: string): number {
    const cleaned = String(text).replace(/[^0-9.\-]/g, '');
    return cleaned === '' ? NaN : Number(cleaned);
}

/** First line of a grid cell (cells such as Customer Name can hold several lines). */
export function firstLine(text: string): string {
    return String(text).split('\n')[0].replace(/\s+/g, ' ').trim();
}

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

/** "Sep 11, 2025, 06:53 AM" -> local Date at 00:00 of that day (Invalid Date when no date is found). */
export function parseGridDate(text: string): Date {
    const m = String(text).match(/([A-Za-z]{3})[a-z]*\.?\s+(\d{1,2}),?\s+(\d{4})/);
    const month = m ? MONTHS.indexOf(m[1].toLowerCase()) : -1;
    return month < 0 ? new Date(NaN) : new Date(Number(m![3]), month, Number(m![2]), 0, 0, 0, 0);
}

/** M/D/YYYY (no zero padding) — the format the range textbox uses. */
export function formatSiteDate(d: Date): string {
    return `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`;
}

/** "6/1/2020 - 1/31/2027" -> start 00:00:00 and end 23:59:59.999 */
export function parseRange(text: string): { start: Date; end: Date } {
    const [a, b] = String(text).split('-').map(s => s.trim());
    const [sm, sd, sy] = a.split('/').map(Number);
    const [em, ed, ey] = b.split('/').map(Number);
    return { start: new Date(sy, sm - 1, sd, 0, 0, 0, 0), end: new Date(ey, em - 1, ed, 23, 59, 59, 999) };
}


export class ThisPageFunctions extends PageActions {

    constructor(
        page: Page,
        private filter: ThisPageFilter,
        private pagination: CommonPaginationLocators,
        private locators: ThisPageLocators,
        private grid: GridLocators,
    ) {
        super(page, pagination.FirstPageBtn);
    }

    // ------------------------------------------------------------------
    // PAGE / GRID STATE
    // ------------------------------------------------------------------

    /** Wait for the grid to settle after a filter / sort / page change. */
    async waitGridReady(): Promise<void> {
        await this.page.waitForLoadState('networkidle').catch(() => { });
        await this.page.waitForTimeout(1500);
    }

    /** Open the page and put it on the verification baseline. */
    async openPage(url: string): Promise<void> {
        await this.page.goto(url);
        await this.page.locator('.body-section').first().waitFor({ state: 'visible' });
        await this.page.waitForLoadState('networkidle').catch(() => { });
        await this.page.waitForTimeout(3000);
        await this.restoreState();
    }

    /** After a same-tab navigation away from the list, open it again. */
    async returnToPage(url: string): Promise<void> {
        if (!this.page.url().includes(new URL(url).pathname)) {
            await this.openPage(url);
        }
    }

    /** Total of the "1 - 19 of 19" counter (0 when empty). */
    async getRecordTotal(): Promise<number> {
        const n = parseInt(String(await this.locators.recordTotal.innerText()).replace(/[^\d]/g, ''), 10);
        return Number.isNaN(n) ? 0 : n;
    }

    /** Pager counter: record-start / record-end / record-total / current page. */
    async readPagerCounter(): Promise<{ start: number; end: number; total: number; page: number }> {
        return {
            start: Number(await this.pagination.startFrom.innerText()),
            end: Number(await this.pagination.endAt.innerText()),
            total: Number(await this.pagination.totalNoOfItem.innerText()),
            page: Number(await this.pagination.currentPage.innerText()),
        };
    }

    async ensureFirstPage(): Promise<void> {
        const current = String(await this.pagination.currentPage.innerText({ timeout: 2000 }).catch(() => '1')).trim();
        if (current !== '1') {
            await this.navigateToFirstPage();
        }
    }

    // ------------------------------------------------------------------
    // FILTERS DIALOG
    // ------------------------------------------------------------------

    async openFiltersDialog(): Promise<void> {
        if (!(await this.filter.dialogContent.isVisible().catch(() => false))) {
            await this.clickAndWait(this.filter.filterBtn);
        }
        await this.filter.dialogContent.waitFor({ state: 'visible', timeout: 10000 });
        await this.page.waitForTimeout(500);
    }

    /** Closing the dialog is what refreshes the grid. A still-open range popup is cancelled first. */
    async closeFiltersDialog(): Promise<void> {
        if (await this.filter.rangePopup.isVisible().catch(() => false)) {
            await this.filter.rangeCancelBtn.click();
        }
        if (await this.filter.dialogContent.isVisible().catch(() => false)) {
            await this.filter.closeMoreFilterDialog.click();
            await this.filter.dialogContent.waitFor({ state: 'hidden', timeout: 10000 }).catch(() => { });
            await this.waitGridReady();
        }
    }

    // ------------------------------------------------------------------
    // OPP. CLOSED DATE RANGE
    // ------------------------------------------------------------------

    /** Range text in the textbox. The dialog must be open. */
    async readRangeInDialog(): Promise<string> {
        return String(await this.filter.OppClosedDateRange.inputValue()).trim();
    }

    /** Open the dialog, read the applied range, close the dialog. */
    async getAppliedRange(): Promise<string> {
        await this.openFiltersDialog();
        const range = await this.readRangeInDialog();
        await this.closeFiltersDialog();
        return range;
    }

    /** Presets and typed ranges may leave the popup open; APPLY commits it. */
    async applyRangePopupIfOpen(): Promise<void> {
        if (await this.filter.rangePopup.isVisible().catch(() => false)) {
            await this.filter.rangeApplyBtn.click();
            await this.page.waitForTimeout(500);
        }
    }

    /** Type "M/D/YYYY - M/D/YYYY" into the textbox and apply it. The dialog stays open. */
    async typeRangeInDialog(range: string): Promise<void> {
        await this.filter.OppClosedDateRange.fill(range);
        await this.page.keyboard.press('Enter');
        await this.page.waitForTimeout(500);
        await this.applyRangePopupIfOpen();
    }

    /** Open dialog -> type range -> close dialog (grid refreshes). */
    async setOppClosedRange(range: string): Promise<void> {
        await this.openFiltersDialog();
        await this.typeRangeInDialog(range);
        await this.closeFiltersDialog();
    }

    /** Every Opportunity Closed Date on the grid (all pages) must lie inside the range. */
    async expectClosedDatesInRange(range: string): Promise<void> {
        const { start, end } = parseRange(range);
        const dates = await this.collectColumn(GRID_COLUMNS.OppClosedDate);
        expect(dates.length, 'Collected rows must equal the record counter').toBe(await this.getRecordTotal());

        for (const text of dates) {
            const time = parseGridDate(text).getTime();
            expect(isNaN(time), `Unparseable Opportunity Closed Date: "${text}"`).toBeFalsy();
            expect(time >= start.getTime() && time <= end.getTime(), `"${text}" is outside ${range}`).toBeTruthy();
        }
    }

    // ------------------------------------------------------------------
    // CHECKBOX FILTERS
    // ------------------------------------------------------------------

    async isCheckboxChecked(checkbox: Locator): Promise<boolean> {
        return await checkbox.locator('input[type="checkbox"]').first().isChecked();
    }

    /** The dialog must be open. Clicks only when the state differs. */
    async setCheckboxInDialog(checkbox: Locator, checked: boolean): Promise<void> {
        if ((await this.isCheckboxChecked(checkbox)) !== checked) {
            await this.clickAndWait(checkbox);
        }
    }

    /** Open dialog -> set checkbox -> close dialog (grid refreshes). */
    async setCheckbox(checkbox: Locator, checked: boolean): Promise<void> {
        await this.openFiltersDialog();
        await this.setCheckboxInDialog(checkbox, checked);
        await this.closeFiltersDialog();
    }

    // ------------------------------------------------------------------
    // BASELINE (afterEach of every spec)
    // ------------------------------------------------------------------

    /** Dialog closed, grid search empty, both checkboxes off, range = BASE_RANGE, first page. */
    async restoreState(): Promise<void> {
        await this.closeFiltersDialog();

        if (await this.locators.GridSearchBar.inputValue({ timeout: 2000 }).catch(() => '')) {
            await this.clearGridSearch();
        }

        await this.openFiltersDialog();
        await this.setCheckboxInDialog(this.filter.setLastYearCheckbox, false);
        await this.setCheckboxInDialog(this.filter.fortune500Checkbox, false);
        if ((await this.readRangeInDialog()) !== BASE_RANGE) {
            await this.typeRangeInDialog(BASE_RANGE);
        }
        await this.closeFiltersDialog();

        await this.ensureFirstPage();
    }

    // ------------------------------------------------------------------
    // GRID SEARCH
    // ------------------------------------------------------------------

    async gridSearch(text: string): Promise<void> {
        await this.locators.GridSearchBar.fill(text);
        await this.page.keyboard.press('Enter');
        await this.waitGridReady();
    }

    async clearGridSearch(): Promise<void> {
        await this.gridSearch('');
    }

    // ------------------------------------------------------------------
    // GRID DATA — reads every page. The shared dataContainsInColumn always clicks "next" and
    // would stall on this page's single-page result, so paging stops on the disabled button here.
    // ------------------------------------------------------------------

    private async collectPaged<T>(readPage: () => Promise<T[]>): Promise<T[]> {
        const total = await this.getRecordTotal();
        const out: T[] = [];
        if (total === 0) return out;

        await this.ensureFirstPage();
        while (out.length < total) {
            out.push(...(await readPage()));
            if (out.length >= total || await this.pagination.IsNextPageDisabled.isVisible().catch(() => false)) break;
            await this.pagination.goToNextPageBtn.click();
            await this.waitGridReady();
        }
        await this.ensureFirstPage();
        return out;
    }

    /** Raw text of several columns (1-based) for every row, rows kept aligned: result[row][i] = columnNos[i]. */
    async collectColumns(columnNos: number[]): Promise<string[][]> {
        return this.collectPaged(() => this.locators.gridRows.evaluateAll(
            (rows, cols) => rows.map(row => cols.map(c => (row.children[c - 1] as HTMLElement | undefined)?.innerText ?? '')),
            columnNos,
        ));
    }

    async collectColumn(columnNo: number): Promise<string[]> {
        return (await this.collectColumns([columnNo])).map(row => row[0]);
    }

    /** Full text of every row. */
    async collectRows(): Promise<string[]> {
        return this.collectPaged(() => this.locators.gridRows.allInnerTexts());
    }

    /** Click the header until aria-sort equals the wanted direction. */
    async setSort(columnNo: number, direction: 'ascending' | 'descending'): Promise<void> {
        const header = this.grid.columnHeader.nth(columnNo - 1);
        for (let i = 0; i < 3 && (await header.getAttribute('aria-sort')) !== direction; i++) {
            await header.click();
            await this.waitGridReady();
        }
        expect(await header.getAttribute('aria-sort'), `Column ${columnNo} sort state`).toBe(direction);
    }

    // ------------------------------------------------------------------
    // SUMMARY TILES
    // ------------------------------------------------------------------

    /** Label and value of a tile (1-based), independent of which line comes first. */
    async getTile(n: number): Promise<{ label: string; value: string }> {
        const lines = (await this.locators.tile(n).innerText()).split('\n').map(l => l.trim()).filter(Boolean);
        const value = lines.find(l => /^\$?\s?-?[\d,]+(\.\d+)?$/.test(l)) ?? '';
        return { label: lines.find(l => l !== value) ?? '', value };
    }

    async getTileNumber(n: number): Promise<number> {
        return parseMoney((await this.getTile(n)).value);
    }

    async readTiles() {
        return {
            totalCount: await this.getTileNumber(1),
            totalRevenue: await this.getTileNumber(2),
            nlrCount: await this.getTileNumber(3),
            nlrRevenue: await this.getTileNumber(4),
            dosCount: await this.getTileNumber(5),
            dosRevenue: await this.getTileNumber(6),
        };
    }

    /** Recompute all six tiles from the grid rows (all pages) and compare with what the page shows. */
    async expectTilesMatchGrid(): Promise<void> {
        const rows = await this.collectColumns([GRID_COLUMNS.RevenueType, GRID_COLUMNS.Amount]);
        const sum = (pick: (type: string) => boolean) =>
            rows.reduce((s, [type, amount]) => (pick(firstLine(type)) ? s + parseMoney(amount) : s), 0);
        const count = (pick: (type: string) => boolean) => rows.filter(([type]) => pick(firstLine(type))).length;
        const isNlr = (t: string) => NLR_REVENUE_TYPE.test(t);
        const isDos = (t: string) => DOS_REVENUE_TYPE.test(t);

        const actual = await this.readTiles();
        console.log('Tiles:', actual);

        expect(actual.totalCount, 'Total Count').toBe(rows.length);
        expect(actual.totalRevenue, 'Total Revenue').toBeCloseTo(sum(() => true), 2);
        expect(actual.nlrCount, 'NLR Opp Count').toBe(count(isNlr));
        expect(actual.nlrRevenue, 'NLR Opp Revenue').toBeCloseTo(sum(isNlr), 2);
        expect(actual.dosCount, 'DOS General Opp Count').toBe(count(isDos));
        expect(actual.dosRevenue, 'DOS General Opp Revenue').toBeCloseTo(sum(isDos), 2);
    }

    // ------------------------------------------------------------------
    // LINKS
    // ------------------------------------------------------------------

    /**
     * Click a link inside a grid cell and return where it went (new tab or same tab).
     * linkIndex picks among several links in one cell (column 14 has "Activity" and "Page Visit").
     */
    async openRowLink(rowIndex: number, columnNo: number, linkIndex = 0): Promise<string> {
        const link = this.locators.gridRows.nth(rowIndex).locator('td').nth(columnNo - 1).locator('a').nth(linkIndex);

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
}
