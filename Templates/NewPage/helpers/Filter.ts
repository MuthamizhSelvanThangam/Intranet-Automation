import { Page, Locator } from '@playwright/test';

/**
 * Filter.ts - locators for the PAGE_NAME filter dialog.
 * Delete this file (and its use in GlobalSetup.ts) if the page has no filters.
 *
 * Tip: copy the proven skeleton from tests/.../BoldBI/Tenants/helpers/filter.ts
 * (dropdowns are addressed by position, `nth(0)`, `nth(1)` ...).
 */
export class ThisPageFilter {

    readonly filterBtn: Locator;
    readonly closeMoreFilterDialog: Locator;

    constructor(public page: Page) {
        // TODO verify
        this.filterBtn = page.locator('#moreFilters').nth(0);
        this.closeMoreFilterDialog = page.locator('.e-dlg-closeicon-btn').nth(0);
    }
}
