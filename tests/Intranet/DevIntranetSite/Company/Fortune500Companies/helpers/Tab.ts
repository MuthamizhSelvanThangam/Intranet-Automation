import { Page, Locator, expect } from "@playwright/test";

/**
 * Tab.ts — US / Global tabs of the Fortune 500 Companies page.
 * NOTE: Other.ts currently points both tab locators at '.tab-button active'
 * (the ACTIVE class, so both resolve to whichever tab is selected). This
 * helper uses text-based locators so each tab is addressable individually.
 */

export class Tab {

    readonly UnitedStateTab: Locator;
    readonly GlobalTab: Locator;

    constructor(public page: Page) {

        this.UnitedStateTab = page.locator('.tab-button', { hasText: 'US' }).first();
        this.GlobalTab = page.locator('.tab-button', { hasText: 'Global' }).first();

    }

    /** True when the US tab is the selected/active one. */
    async isUSTabActive(): Promise<boolean> {
        return await this.page.locator('.tab-button.active', { hasText: 'US' }).isVisible();
    }

    /** True when the Global tab is the selected/active one. */
    async isGlobalTabActive(): Promise<boolean> {
        return await this.page.locator('.tab-button.active', { hasText: 'Global' }).isVisible();
    }

}