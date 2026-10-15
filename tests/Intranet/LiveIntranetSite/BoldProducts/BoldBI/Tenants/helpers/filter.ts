import { Page, Locator, expect } from "@playwright/test";
import { defaultBrowser } from '../helpers/GlobalSetup'
import MoreLocators from '../helpers/btn&more'



export default class Filter {
    
    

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


    async SetOneYearRange() 
    {
        await this.page.locator('#moreFilters').nth(0).click();
        await this.page.getByPlaceholder('Select a range').nth(0).fill('1/1/2025 - 12/31/2025');
        await this.page.keyboard.press('Enter');
        await this.page.locator('.e-dlg-closeicon-btn').nth(0).click();
        await this.page.waitForTimeout(2000);
    }

    async SetLastMonthRange() 
    {
        await this.page.locator('#moreFilters').nth(0).click();
        await this.page.locator('//*[@id="morefilters-dialog_dialog-content"]/div[1]/div[2]/span/span[2]').click();
        await this.page.waitForTimeout(200);
        await this.page.locator('//*[@id="LastMonth_7"]').click();
        await this.page.locator('.e-dlg-closeicon-btn').nth(0).click();
        await this.page.waitForTimeout(1000);
    }

    async setCustomRange( x : string)
    {
        await this.page.locator('#moreFilters').nth(0).click();
        await this.page.getByPlaceholder('Select a range').nth(0).fill(x);
        await this.page.keyboard.press('Enter');
        await this.page.locator('.e-dlg-closeicon-btn').nth(0).click();
        await this.page.waitForTimeout(2000);
    }
   
    async isNoRecord()
    {
           let isNoRecordFound : boolean = await this.page.locator('.e-emptyrow').nth(0).isVisible();
           let noOfItem: number = Number (await this.page.locator('#record-total').innerText());

            if(isNoRecordFound)
            {
                expect(noOfItem).toBe(0)
            }
    }



    
    // /* ------------------------------------------------------------------
    //  * Reusable synchronization helpers
    //  * ------------------------------------------------------------------ */
    
  
    
    // // Open a filter dialog, fetch its dropdown options, close dialog
    // async  fetchFilterOptions(nthFilter: number): Promise<string[]> {


        
    //     const {filter, moreLocators} = await defaultBrowser()

    //     await moreLocators.clickAndWait(filter.filterBtn);
    
    //     await filter.OpenDropdown.nth(nthFilter).waitFor({ state: 'visible' });
    //     await filter.OpenDropdown.nth(nthFilter).click();
    //     await this.page.waitForTimeout(500);
    
    //     await filter.dialogBox.nth(1).waitFor({ state: 'visible' });
    //     const optionsText = await filter.dialogBox.nth(1).innerText();
    //     const options = optionsText.split('\n').map((x: string) => x.trim());
    
    //     await moreLocators.clickAndWait(filter.closeMoreFilterDialog);
    //     await filter.dialogBox.nth(1).waitFor({ state: 'hidden' });
    //     // Dialog close triggers data refresh - use fixed processing wait
    //     await this.page.waitForTimeout(3000);
    
    //     return options;
    // }
    
   
    
    // // Apply a dropdown filter option, with optional clear-before logic
    // async  applyDropdownFilter(
        
    //     nthFilter: number,
    //     currentOption: string,
    //     useGetByText: boolean = true
    // ): Promise<void> {

    //     const {filter, moreLocators} = await defaultBrowser();
    
    //     await filter.FilterPlaceholders.nth(nthFilter).waitFor({ state: 'visible' });
    //     await moreLocators.hoverAndWait(filter.FilterPlaceholders.nth(nthFilter));
    
    //     const clearFilter = filter.clearFilter.nth(nthFilter);
    //     if (await clearFilter.isVisible()) {
    //         await clearFilter.click();
    //         await this.page.waitForTimeout(500);
    //     }
    
    //     await filter.OpenDropdown.nth(nthFilter).waitFor({ state: 'visible' });
    //     await filter.OpenDropdown.nth(nthFilter).click();
    //     await this.page.waitForTimeout(500);
    
    //     await filter.dialogBox.nth(1).waitFor({ state: 'visible' });
    
    //     if (useGetByText) {
    //         const optionLocator = filter.dialogBox.nth(1)
    //             .getByText(currentOption, { exact: true });
    //         await optionLocator.waitFor({ state: 'visible' });
    //         await optionLocator.click();
    //     } else {
    //         const optionLocator = filter.dialogBox.nth(1)
    //             .getByText(currentOption, { exact: true });
    //         await optionLocator.click();
    //     }
    
    //     await this.page.waitForTimeout(500);
    
    //     await moreLocators.clickAndWait(filter.closeMoreFilterDialog);
    
    //     await filter.dialogBox.nth(1).waitFor({ state: 'hidden', timeout: 5000 });
    //     // Filter application requires processing time
    //     await this.page.waitForTimeout(3000);
    // }
    
   
    
    
    
    




}