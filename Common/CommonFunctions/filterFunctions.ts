// import { Page, Locator, expect } from "@playwright/test";
// import Functions from '../CommonFunctions/commonFunctions'

// const functions = new Functions(
//     filter,
// );

// export default class Filter {
    


//     constructor(public page: Page) {
//     }


//     async SetOneYearRange() 
//     {

//         await this.page.locator('#moreFilters').nth(0).click();
//         await this.page.getByPlaceholder('Select a range').nth(0).fill('1/1/2025 - 12/31/2025');
//         await this.page.keyboard.press('Enter');
//         await this.page.locator('.e-dlg-closeicon-btn').nth(0).click();
//         await this.page.waitForTimeout(2000);
//     }

//     async SetDefaultRange(number: number, actualRange: string) 
//     {
//         const {functions, filter } = await defaultBrowser()
//        await functions.clickAndWait(filter.filterBtn);
//         await functions.clickAndWait(filter.calendarIcon);
//         await functions.clickAndWait(filter.defaultRangeSet.nth(6));
//         actualRange = await filter.SelectRange.nth(0).inputValue();
//         await functions.clickAndWait(filter.closeMoreFilterDialog.first());
//         await functions.waitForProcessing();
//     }

//     async setCustomRange( x : string)
//     {
//         await this.page.locator('#moreFilters').nth(0).click();
//         await this.page.getByPlaceholder('Select a range').nth(0).fill(x);
//         await this.page.keyboard.press('Enter');
//         await this.page.locator('.e-dlg-closeicon-btn').nth(0).click();
//         await this.page.waitForTimeout(2000);
//     }
   



//     async  fetchFilterOptions(nthFilter: number): Promise<string[]> {
        
//         const {filter, moreLocators} = await defaultBrowser()

//         await moreLocators.clickAndWait(filter.filterBtn);
    
//         await filter.OpenDropdown.nth(nthFilter).waitFor({ state: 'visible' });
//         await filter.OpenDropdown.nth(nthFilter).click();
//         await this.page.waitForTimeout(500);
    
//         await filter.dialogBox.nth(1).waitFor({ state: 'visible' });
//         const optionsText = await filter.dialogBox.nth(1).innerText();
//         const options = optionsText.split('\n').map((x: string) => x.trim());
    
//         await moreLocators.clickAndWait(filter.closeMoreFilterDialog);
//         await filter.dialogBox.nth(1).waitFor({ state: 'hidden' });
//         // Dialog close triggers data refresh - use fixed processing wait
//         await this.page.waitForTimeout(3000);
    
//         return options;
//     }
    
   
    
//     // Apply a dropdown filter option, with optional clear-before logic
//     async  applyDropdownFilter(nthFilter: number, currentOption: string, useGetByText: boolean = true ): Promise<void> {

//         const {filter, moreLocators} = await defaultBrowser();
    
//         await filter.FilterPlaceholders.nth(nthFilter).waitFor({ state: 'visible' });
//         await moreLocators.hoverAndWait(filter.FilterPlaceholders.nth(nthFilter));
    
//         const clearFilter = filter.clearFilter.nth(nthFilter);
//         if (await clearFilter.isVisible()) {
//             await clearFilter.click();
//             await this.page.waitForTimeout(500);
//         }
    
//         await filter.OpenDropdown.nth(nthFilter).waitFor({ state: 'visible' });
//         await filter.OpenDropdown.nth(nthFilter).click();
//         await this.page.waitForTimeout(500);
    
//         await filter.dialogBox.nth(1).waitFor({ state: 'visible' });
    
//         if (useGetByText) {
//             const optionLocator = filter.dialogBox.nth(1)
//                 .getByText(currentOption, { exact: true });
//             await optionLocator.waitFor({ state: 'visible' });
//             await optionLocator.click();
//         } else {
//             const optionLocator = filter.dialogBox.nth(1)
//                 .getByText(currentOption, { exact: true });
//             await optionLocator.click();
//         }
    
//         await this.page.waitForTimeout(500);
//         await moreLocators.clickAndWait(filter.closeMoreFilterDialog);
//         await filter.dialogBox.nth(1).waitFor({ state: 'hidden', timeout: 5000 });
//         // Filter application requires processing time
//         await this.page.waitForTimeout(5000);

//     }
    
   
    
    
    
    




// }