import { Page, Locator } from '@playwright/test';

/**
 * Other.ts - all other locators for the PAGE_NAME page.
 *
 * Columns (1-based) - fill this in first, tests use these numbers:
 *   1 ...   2 ...   3 ...
 */
export class ThisPageLocators {

    readonly excelExportBtn: Locator;
    readonly GridSearchBar: Locator;
    readonly recordTotal: Locator;

    constructor(public page: Page) {
        // These three ids are shared by every grid page - usually no change needed.
        this.excelExportBtn = page.locator('//*[@id="gridcollection_excelexport"]/span[2]').nth(0);
        this.GridSearchBar = page.locator('//*[@id="gridcollection_searchbar"]').nth(0);
        this.recordTotal = page.locator('#record-total').nth(0);

        // TODO add page-specific locators below. Mark guesses with: // TODO verify
    }
}
