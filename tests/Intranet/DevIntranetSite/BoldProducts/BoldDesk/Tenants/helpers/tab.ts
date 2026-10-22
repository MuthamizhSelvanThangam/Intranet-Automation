import { Page, Locator, expect } from "@playwright/test";

export class ThisPageTab {


    readonly TotalTile: Locator;
    readonly TrialTile: Locator;
    readonly ActiveTile: Locator;
    readonly ExpiredTile: Locator;
    readonly SuspendedTile: Locator;
    readonly CancelledTile: Locator;
    readonly DeletedTile: Locator;
    readonly MarkedForDeletionTile: Locator;
    readonly OthersTile: Locator;


    readonly TotalCount: Locator;
    readonly TrialCount: Locator;
    readonly ActiveCount: Locator;
    readonly ExpiredCount: Locator;
    readonly SuspendedCount: Locator;
    readonly CancelledCount: Locator;
    readonly DeletedCount: Locator;
    readonly MarkedForDeletionCount: Locator;
    readonly OthersCount: Locator;

    readonly TotalTileCount: Locator;
    readonly ActivationPendingTileCount: Locator;
    readonly ActiveTrialTileCount: Locator;
    readonly PaidActiveTileCount: Locator;
    readonly FreeActiveTileCount: Locator;
    readonly TrialExpiredTileCount: Locator;
    readonly CancelledTileCount: Locator;
    readonly PaymentPendingTileCount: Locator;
    readonly PaymentFailedTileCount: Locator;



    readonly AllTab: Locator;
    readonly TrialTab: Locator;
    readonly ActiveTab: Locator;
    readonly ExpiredTab: Locator;
    readonly SuspendedTab: Locator;
    readonly DeletedTab: Locator;
    readonly ActivationPendingTab: Locator;
    readonly ActiveTrialTab: Locator;
    readonly CancelledTab: Locator;
    readonly PaymentPendingFailedTab: Locator;
    readonly infoDialog: Locator;
    readonly tileInfobtn: Locator;
    readonly infoIcon: Locator;

    constructor(public page: Page) {


        this.TotalTile = page.locator('span.e-card-header-title[title="Total"]'),
            this.TrialTile = page.locator('span.e-card-header-title[title="Trial"]'),
            this.ActiveTile = page.locator('span.e-card-header-title[title="Active"]'),
            this.ExpiredTile = page.locator('span.e-card-header-title[title="Expired"]'),
            this.SuspendedTile = page.locator('span.e-card-header-title[title="Suspended"]'),
            this.CancelledTile = page.locator('span.e-card-header-title[title="Cancelled"]'),
            this.DeletedTile = page.locator('span.e-card-header-title[title="Deleted"]'),
            this.MarkedForDeletionTile = page.locator('span.e-card-header-title[title="Marked for Deletion"]'),
            this.OthersTile = page.locator('span.e-card-header-title[title="Others"]'),


            this.TotalCount = page.locator('#total-count'),
            this.TrialCount = page.locator('#trial-count'),
            this.ActiveCount = page.locator('#active-count'),
            this.ExpiredCount = page.locator('#expired-count'),
            this.SuspendedCount = page.locator('#suspended-and-cancelled-count'),
            this.CancelledCount = page.locator('#cancelled-count'),
            this.DeletedCount = page.locator('#deleted-and-marked-for-deleted-count'),
            this.MarkedForDeletionCount = page.locator('#marked-for-Deletion-count'),
            this.OthersCount = page.locator('#others-count'),


            this.TotalTileCount = page.locator('#total-count'),
            this.ActivationPendingTileCount = page.locator('#activation-pending-count'),
            this.ActiveTrialTileCount = page.locator('#active-trial-count'),
            this.PaidActiveTileCount = page.locator('#paid-active-count'),
            this.FreeActiveTileCount = page.locator('#free-active-count'),
            this.TrialExpiredTileCount = page.locator('#trial-expired-count'),
            this.CancelledTileCount = page.locator('#cancelled-count'),
            this.PaymentPendingTileCount = page.locator('#payment-pending-count'),
            this.PaymentFailedTileCount = page.locator('#payment-failed-count'),


            this.AllTab = page.locator('//div[@role="tab"]//div[@class="e-tab-text" and text()="All"]'),
            this.TrialTab = page.locator('//div[@role="tab"]//div[@class="e-tab-text" and text()="Trial"]'),
            this.ActiveTab = page.locator('//div[@role="tab"]//div[@class="e-tab-text" and text()="Active"]'),
            this.SuspendedTab = page.locator('//div[@role="tab"]//div[@class="e-tab-text" and text()="Suspended"]'),
            this.ExpiredTab = page.locator('//div[@role="tab"]//div[@class="e-tab-text" and text()="Expired"]'),
            this.DeletedTab = page.locator('//div[@role="tab"]//div[@class="e-tab-text" and text()="Deleted"]'),
            this.ActivationPendingTab = page.locator('//div[@role="tab"]//div[@class="e-tab-text" and text()="Activation Pending"]'),
            this.ActiveTrialTab = page.locator('//div[@role="tab"]//div[@class="e-tab-text" and text()="Active Trial"]'),
            this.CancelledTab = page.locator('//div[@role="tab"]//div[@class="e-tab-text" and text()="Cancelled"]'),
            this.PaymentPendingFailedTab = page.locator('//div[@role="tab"]//div[@class="e-tab-text" and text()="Payment Pending / Failed"]'),

            this.tileInfobtn = page.locator('//*[@id="main-section"]/div[3]/div/div/div/div/div[1]/div/span[2]/a'),
            this.infoIcon = page.locator('//*[@id="main-section"]/div[3]/div/div/div/div/div[1]/div/span[2]/a'),
            this.infoDialog = page.locator('.popover-body')
    }

}