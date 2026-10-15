import { Page, Locator, expect } from "@playwright/test";

export  class Tab {


    readonly AllTab: Locator;
    readonly ActiveESTab: Locator;
    readonly ActiveBoldTab: Locator;
    readonly ActiveESCommunityTab: Locator;

    constructor(public page: Page) {

        this.AllTab = page.locator('//div[@role="tab"]//div[@class="e-tab-text" and text()="All"]');
        this.ActiveESTab = page.locator('//div[@role="tab"]//div[@class="e-tab-text" and text()="Active ES"]');
        this.ActiveBoldTab = page.locator('//div[@role="tab"]//div[@class="e-tab-text" and text()="Active Bold"]');
        this.ActiveESCommunityTab = page.locator('//div[@role="tab"]//div[@class="e-tab-text" and text()="Active ES Community"]');

    }



}