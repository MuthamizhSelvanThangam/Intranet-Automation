import { Page, Locator, expect } from "@playwright/test";

export default class Tab{

    
    readonly TotalTile: Locator; // To known the Total tile count 
    readonly TrialTile: Locator; // To known the  Trail status count 
    readonly TrialNotStartedTile: Locator; // To known the TrailNotStarted status count 
    readonly ActiveTile: Locator; // To known the Active  status count 
    readonly ActiveDTPaymentTile: Locator; // To known the Active DT Payment status count 
    readonly ActiveSyncfusionBenifitsTile: Locator; // To known the Active Syncfusion Benifits  status count 
    readonly ActivePaymentRequiredTile: Locator; // To known the Active Payment Required status count 
    readonly SuspendedTile: Locator; // To known the Suspended status count 
    readonly MarkedForSuspensionTile: Locator; // To known the Marked For Suspension status count 
    readonly DeletedTile: Locator; // To known the Deleted count 
    readonly MarkedForDeletionTile: Locator; // To known the Marked For Deletion status count 
    readonly OthersTile: Locator; // To known the Others status count 
    readonly TrialTab: Locator; // Move to trail Tab
    readonly ActiveTab: Locator; // Move to Active Tab
    readonly SuspendedTab: Locator; // Move to Suspended Tab
    readonly DeletedTab: Locator; // Move to Deleted Tab
    readonly infoDialog: Locator; // info buttons in the tiles 
    readonly tileInfobtn: Locator; // to know the content in info dialog
    readonly AllTab: Locator; 

    constructor(public page: Page) {
       
        
        this.TotalTile = page.locator('//*[@id="main-section"]/div[3]/div/div/div[1]/div/div'),
        this.TrialTile = page.locator('//*[@id="main-section"]/div[3]/div/div/div[2]/div/div'),
        this.TrialNotStartedTile = page.locator('//*[@id="main-section"]/div[3]/div/div/div[9]/div/div'),
        this.ActiveTile = page.locator('//*[@id="main-section"]/div[3]/div/div/div[3]/div/div'),
        this.ActiveDTPaymentTile = page.locator('//*[@id="main-section"]/div[3]/div/div/div[6]/div/div'),
        this.ActiveSyncfusionBenifitsTile = page.locator('//*[@id="main-section"]/div[3]/div/div/div[7]/div/div'),
        this.ActivePaymentRequiredTile = page.locator('//*[@id="main-section"]/div[3]/div/div/div[8]/div/div'),
        this.SuspendedTile = page.locator('//*[@id="main-section"]/div[3]/div/div/div[4]/div/div'),
        this.MarkedForSuspensionTile = page.locator('//*[@id="main-section"]/div[3]/div/div/div[10]/div/div'),
        this.DeletedTile = page.locator('//*[@id="main-section"]/div[3]/div/div/div[5]/div/div'),
        this.MarkedForDeletionTile = page.locator('//*[@id="main-section"]/div[3]/div/div/div[11]/div/div'),
        this.OthersTile = page.locator('//*[@id="main-section"]/div[3]/div/div/div[12]/div/div'),
        this.AllTab = page.locator('//*[@id="e-item_0"]/div/div/div'),
        this.TrialTab = page.locator('//*[@id="e-item_1"]/div/div/div'),
        this.ActiveTab = page.locator('//*[@id="e-item_2"]/div/div/div'),
        this.SuspendedTab = page.locator('//*[@id="e-item_3"]/div/div/div'),
        this.DeletedTab = page.locator('//*[@id="e-item_4"]/div/div/div'),
        this.tileInfobtn = page.locator('//*[@id="main-section"]/div[3]/div/div/div/div/div[1]/div/span[2]/a'),
        this.infoDialog = page.locator('.popover-body')
    }



}