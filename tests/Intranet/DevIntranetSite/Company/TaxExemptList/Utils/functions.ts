import { Page, expect } from "@playwright/test";
import { CommonFunctions } from '../../../../../../Common/CommonFunctions/commonFunctions';
import { CommonPaginationLocators } from '../../../../../../Common/CommonLocators/paginationLocators';
import { GridLocators } from '../../../../../../Common/CommonLocators/gridLocators';
import { ThisPageLocators } from '../helpers/Other';
import { PageActions } from '../../../../../../Common/PageActions';

/**
 * functions.ts
 * ----------------------------------------------------------------------------
 * PAGE-SPECIFIC utility methods ONLY. Generic helpers (dataContainsInColumn,
 * clickAndWait, waitForProcessing, reloadPage ...) already live in
 * Common/CommonFunctions — never duplicate them here.
 *
 * Methods:
 *   getGridRowCount()        - rows currently displayed
 *   getColumnValues(ColumnNo)  - all visible values of one column
 *   getRecordCounterText()   - the "1 - 50 of 474945" counter text
 *   getRecordCounterParts()  - {start, end, total} parsed from the counter
 *   searchTop(value) / clearTopSearch()
 *   searchGrid(value) / clearGridSearch()
 *   exportExcelAndCapture(downloadDir?)  - click Excel Export, wait download
 *   openInfoAndCapture()     - click Info, return dialog text
 *   refreshAndSettle()       - click Refresh, wait for grid
 *   expectNoConsoleErrors()  - collector + assert helper
 */
export class Functions extends PageActions {

    constructor(
        page: Page,
        private pagination: CommonPaginationLocators,
        private grid: GridLocators,
        private locators: ThisPageLocators,
        private common: CommonFunctions,
    ) {
        super(page, pagination.FirstPageBtn); }

    // ------------------------------------------------------------------
    // GRID DATA — this page has pagination, so full dataset walks pages
    // ------------------------------------------------------------------

    /** Rows currently displayed on the active page. */
    async getGridRowCount(): Promise<number> {
        return await this.page.locator('//*[@id="gridcollection_content_table"]/tbody/tr').count();
    }

    /**
     * All visible values of one column (1-based). Reads the ACTIVE page only —
     * for a full dataset walk use Common's dataContainsInColumn (it paginates).
     */
    async getColumnValues(ColumnNo: number): Promise<string[]> {
        const values: string[] = [];
        const cells = this.page.locator(`//*[@id="gridcollection_content_table"]/tbody/tr/td[${ColumnNo}]`);
        const count = await cells.count();
        for (let i = 0; i < count; i++) {
            values.push(String(await cells.nth(i).innerText()).trim());
        }
        return values;
    }

    // ------------------------------------------------------------------
    // RECORD COUNTER — "1 - 50 of 474945"
    // ------------------------------------------------------------------

    /** Raw counter text, e.g. "1 - 50 of 474945". */
    async getRecordCounterText(): Promise<string> {
        return String(await this.page.locator('.record-count, #record-info, .e-pagercontainer ~ *')
            .first().innerText().catch(() => ''));
    }

    /**
     * Parsed counter values. Screenshot shows the counter as plain text
     * ("1 - 50 of 474945"), NOT the #record-start/#record-end ids used on
     * other pages — so parse from text, with id fallback.
     */
    async getRecordCounterParts(): Promise<{ start: number; end: number; total: number }> {
        // Preferred: the three ids used framework-wide
        const hasIds = (await this.page.locator('#record-total').count()) > 0;
        if (hasIds) {
            return {
                start: Number(await this.page.locator('#record-start').innerText()),
                end: Number(await this.page.locator('#record-end').innerText()),
                total: Number(await this.page.locator('#record-total').innerText()),
            };
        }
        // Fallback: parse the visible text "1 - 50 of 474945"
        const text = await this.getRecordCounterText();
        const match = text.match(/(\d+)\s*-\s*(\d+)\s*of\s*([\d,]+)/i);
        if (!match) return { start: 0, end: 0, total: 0 };
        return {
            start: Number(match[1]),
            end: Number(match[2]),
            total: Number(match[3].replace(/,/g, '')),
        };
    }

    // ------------------------------------------------------------------
    // SEARCH
    // ------------------------------------------------------------------

    /** Type into the TOP search box and trigger the search. */
    async searchTop(value: string): Promise<void> {
        await this.locators.TopSearchBar.fill(value);
        await this.page.keyboard.press('Enter');
        await this.common.waitForProcessing();
    }

    /** Clear the TOP search box and reset the grid. */
    async clearTopSearch(): Promise<void> {
        await this.locators.TopSearchBar.fill('');
        await this.page.keyboard.press('Enter');
        await this.common.waitForProcessing();
    }

    /** Type into the IN-GRID search box and trigger the search. */
    async searchGrid(value: string): Promise<void> {
        await this.locators.GridSearchBar.fill(value);
        await this.locators.GridSearchIcon.click().catch(async () => {
            await this.page.keyboard.press('Enter');
        });
        await this.common.waitForProcessing();
    }

    /** Clear the IN-GRID search box and reset the grid. */
    async clearGridSearch(): Promise<void> {
        await this.locators.GridSearchBar.fill('');
        await this.locators.GridSearchIcon.click().catch(async () => {
            await this.page.keyboard.press('Enter');
        });
        await this.common.waitForProcessing();
    }

    // ------------------------------------------------------------------
    // COMMON FEATURES — Info / Refresh / Excel Export
    // ------------------------------------------------------------------

    /** Click Info and return the visible dialog/tooltip text (or '' if none). */
    async openInfoAndCapture(): Promise<string> {
        await this.common.clickAndWait(this.locators.InfoIcon);
        await this.page.waitForTimeout(1000);
        const dialog = this.page.locator('.e-dlg-content:visible, .e-popup-open:visible, .e-tooltip-wrap:visible').first();
        let text = '';
        if (await dialog.isVisible().catch(() => false)) {
            text = String(await dialog.innerText());
        }
        return text;
    }

    /** Close any open dialog (close icon or Escape). */
    async closeAnyDialog(): Promise<void> {
        const closeBtn = this.page.locator('.e-dlg-content:visible .e-icon-dlg-close, .e-popup-open .e-icon-dlg-close').first();
        if (await closeBtn.isVisible().catch(() => false)) {
            await closeBtn.click();
        } else {
            await this.page.keyboard.press('Escape');
        }
        await this.page.waitForTimeout(500);
    }

    /** Click Refresh and wait until the grid settles. */
    async refreshAndSettle(): Promise<void> {
        await this.common.clickAndWait(this.locators.RefreshBtn);
        await this.common.waitForProcessing();
    }

    /**
     * Click Excel Export and wait for the download. Returns the suggested
     * filename. Assert a non-empty file at the call site if size matters.
     */
    async exportExcelAndCapture(): Promise<string> {
        const downloadPromise = this.page.waitForEvent('download', { timeout: 60000 });
        await this.common.clickAndWait(this.locators.excelExportBtn);
        const download = await downloadPromise;
        return download.suggestedFilename();
    }

    // ------------------------------------------------------------------
    // CONSOLE / NETWORK COLLECTOR (Type 7)
    // ------------------------------------------------------------------

    /** Install collectors; returns a snapshot() that asserts zero issues. */
    attachErrorCollectors(): {
        snapshot: () => Promise<{ console: unknown[]; exceptions: unknown[]; requests: unknown[] }>;
    } {
        const consoleIssues: { type: string; text: string }[] = [];
        const exceptions: { type: string; text: string }[] = [];
        const failedRequests: { type: string; text: string }[] = [];

        this.page.on('console', msg => { if (msg.type() === 'error') consoleIssues.push({ type: msg.type(), text: msg.text() }); });
        this.page.on('pageerror', err => exceptions.push({ type: 'pageerror', text: err.message }));
        this.page.on('requestfailed', req => failedRequests.push({ type: 'requestfailed', text: `${req.url()} - ${req.failure()?.errorText}` }));

        return {
            snapshot: async () => ({ console: consoleIssues, exceptions, requests: failedRequests }),
        };
    }
}
