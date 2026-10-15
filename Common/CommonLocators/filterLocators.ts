import { Page, Locator, expect } from "@playwright/test";

export  class CommonFilterLocators {
    
    

    readonly OpenDropdown: Locator;
    readonly SelectRange: Locator;
    readonly dialogBox: Locator;
    readonly clearFilter: Locator;
    readonly FilterPlaceholders: Locator;
    readonly closeMoreFilterDialog:Locator;
    readonly filterResetbtn: Locator;
    readonly filterBtn: Locator;
    readonly dropdownDialog: Locator;
    readonly showInternalTenant: Locator;
    readonly calendarIcon: Locator;
    readonly defaultRangeSet: Locator;


    constructor(public page: Page) {
        this.OpenDropdown = page.locator('//*[@id="morefilters-dialog_dialog-content"]/div/div[2]/div/div/span[5]'); //open filters dropdowns
        this.SelectRange = page.getByPlaceholder('Select a range').nth(0), // Created on filter textbox
        this.calendarIcon = page.locator('//*[@id="morefilters-dialog_dialog-content"]/div[1]/div[2]/span/span[2]').nth(0), 
        this.dialogBox = page.locator('.e-popup-open'), // filter dialog box 
        this.clearFilter = page.locator('//*[@id="morefilters-dialog_dialog-content"]/div/div[2]/div/div/span[4]'), //clear applied dropdown filter 
        this.FilterPlaceholders = page.locator('//*[@id="morefilters-dialog_dialog-content"]/div/div[2]/div'), // placeholder for each dropdown filters 
        this.closeMoreFilterDialog = page.locator('.e-dlg-closeicon-btn').nth(0), // Close the More filter Dialog box 
        this.filterResetbtn = page.locator('.clear-filter').nth(0), // Reset all applied  filters
        this.filterBtn = page.locator('#moreFilters').nth(0), //FilterS option Locators
        this.dropdownDialog = page.locator('#filter-append-1_popup').nth(0),//
        this.showInternalTenant = page.locator('.e-checkbox-wrapper').nth(0), // checkbox
        this.defaultRangeSet = page.locator('.e-list-item')

    }

}
