import { Page, Locator } from '@playwright/test';

/**
 * PageActions.ts
 * ----------------------------------------------------------------------------
 * Small, safe actions that every page's `Utils/functions.ts` used to
 * copy-paste. The method bodies below are EXACTLY the ones that were
 * duplicated (same waits, same order) - nothing was changed or improved.
 *
 * How a page uses it:
 *
 *   export class ThisPageFunctions extends PageActions {
 *     constructor(page: Page, ..., pagination: CommonPaginationLocators, ...) {
 *       super(page, pagination.FirstPageBtn);   // <- must be the first line
 *       ...
 *     }
 *   }
 *
 * Methods: clickAndWait, hoverAndWait, waitForProcessing,
 *          navigateToFirstPage, fullReload, simpleReload
 */
export abstract class PageActions {

    constructor(
        protected page: Page,
        protected firstPageBtn: Locator,
    ) { }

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

    // Major operation processing wait
    async waitForProcessing(): Promise<void> {
        await this.page.waitForTimeout(5000);
    }

    // Navigate to first page
    async navigateToFirstPage(): Promise<void> {

        await this.firstPageBtn
            .waitFor({ state: 'visible' });

        await this.firstPageBtn.click();

        await this.page.waitForTimeout(500);

        await this.page
            .waitForLoadState('networkidle')
            .catch(() => { });

        await this.page.waitForTimeout(2000);
    }

    // Full reload
    async fullReload(): Promise<void> {

        await this.page.reload({
            waitUntil: 'networkidle'
        });

        await this.page.waitForTimeout(5000);
    }

    // Simple reload
    async simpleReload(): Promise<void> {

        await this.page.reload();

        await this.page
            .waitForLoadState('networkidle')
            .catch(() => { });

        await this.page.waitForTimeout(2000);
    }
}
