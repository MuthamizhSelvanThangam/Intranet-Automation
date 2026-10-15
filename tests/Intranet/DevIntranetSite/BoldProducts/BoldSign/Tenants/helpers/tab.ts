import { Page, Locator, expect } from "@playwright/test";

export  class ThisPageTab {


    readonly TotalTile: Locator; // To known the Total tile count 
    readonly ActiveTrialTile: Locator; // To known the Active Trial  status count 
    readonly ActivationPendingTile: Locator; // To known the ActivationPending  status count 
    readonly PaidActiveTile: Locator; // To known the Paid Active  status count 
    readonly FreeActiveTile: Locator; // To known the Free Active  status count 
    readonly TrialExpiredTile: Locator; // To known the Active DT Payment status count 
    readonly CancelledTile: Locator; // To known the Active Syncfusion Benifits  status count 
    readonly PaymentPendingTile: Locator; // To known the Active Payment Required status count 
    readonly PaymentFailedTile: Locator; // To known the Suspended status count 
    readonly ActivationPendingTileCount: Locator; // To known the ActivationPending  status count 
    readonly PaidActiveTileCount: Locator; // To known the Paid Active  status count 
    readonly FreeActiveTileCount: Locator; // To known the Free Active  status count 
    readonly TrialExpiredTileCount: Locator; // To known the Active DT Payment status count 
    readonly CancelledTileCount: Locator; // To known the Active Syncfusion Benifits  status count 
    readonly PaymentPendingTileCount: Locator; // To known the Active Payment Required status count 
    readonly PaymentFailedTileCount: Locator; // To known the Suspended status count 
    readonly TotalTileCount: Locator;
    readonly AllTab: Locator;
    readonly ActivationPendingTab: Locator;
    readonly ActiveTrialTab: Locator;
    readonly ActiveTab: Locator;
    readonly CancelledTab: Locator;
    readonly TrialExpiredTab: Locator;
    readonly PaymentPendingFailedTab: Locator;
    readonly tileInfobtn: Locator;
    readonly ActiveTrialTileCount:Locator;

    readonly infoIcon: Locator;
    readonly infoDialog: Locator; // info buttons in the tiles 

    constructor(public page: Page) {

        this.TotalTile = page.locator('span.e-card-header-title[title="Total"]');
        this.ActiveTrialTile = page.locator('span.e-card-header-title[title="Active Trial"]');
        this.ActivationPendingTile = page.locator('span.e-card-header-title[title="Activation Pending"]');
        this.PaidActiveTile = page.locator('span.e-card-header-title[title="Paid Active"]');
        this.FreeActiveTile = page.locator('span.e-card-header-title[title="Free Active"]');
        this.TrialExpiredTile = page.locator('span.e-card-header-title[title="Trial Expired"]');
        this.CancelledTile = page.locator('span.e-card-header-title[title="Cancelled"]');
        this.PaymentPendingTile = page.locator('span.e-card-header-title[title="Payment Pending"]');
        this.PaymentFailedTile = page.locator('span.e-card-header-title[title="Payment Failed"]');

        this.TotalTileCount = page.locator('#total-count');
        this.ActiveTrialTileCount = page.locator('#trial-count');
        this.ActivationPendingTileCount = page.locator('#activation-pending-count');
        this.PaidActiveTileCount = page.locator('#activepaid-count');
        this.FreeActiveTileCount = page.locator('#activefree-count');
        this.TrialExpiredTileCount = page.locator('#expired-count');
        this.CancelledTileCount = page.locator('#cancelled-count');
        this.PaymentPendingTileCount = page.locator('#payment-count');
        this.PaymentFailedTileCount = page.locator('#payment-failed-count');

        this.AllTab = page.locator('//div[@role="tab"]//div[@class="e-tab-text" and text()="All"]');
        this.ActivationPendingTab = page.locator('//div[@role="tab"]//div[@class="e-tab-text" and text()="Activation Pending"]');
        this.ActiveTrialTab = page.locator('//div[@role="tab"]//div[@class="e-tab-text" and text()="Active Trial"]');
        this.ActiveTab = page.locator('//div[@role="tab"]//div[@class="e-tab-text" and text()="Active"]');
        this.CancelledTab = page.locator('//div[@role="tab"]//div[@class="e-tab-text" and text()="Cancelled"]');
        this.TrialExpiredTab = page.locator('//div[@role="tab"]//div[@class="e-tab-text" and text()="Trial Expired"]');
        this.PaymentPendingFailedTab = page.locator('//div[@role="tab"]//div[@class="e-tab-text" and (text()="Payment Pending/Failed")]');

        this.infoIcon = page.locator('.tile-info-sec');
        this.infoDialog = page.locator('.popover-body');
        this.tileInfobtn = page.locator('//*[@id="main-section"]/div[3]/div/div/div/div/div[1]/div/span[2]/a');

    }



}