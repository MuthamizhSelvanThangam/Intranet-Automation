import { Page, Locator, expect } from "@playwright/test";



export  class ThisPageFilter {
    
    

    readonly OpenDropdown: Locator;
    readonly dialogBox: Locator;
    readonly FilterPlaceholders: Locator;
    readonly closeMoreFilterDialog:Locator;
    readonly filterResetbtn: Locator;
    readonly filterBtn: Locator;
    readonly FortuneYearDropdownFilterBtn: Locator;
    readonly Showtop100Companies: Locator;
    readonly Show101to500Companies: Locator;
    readonly searchBarIcon: Locator;
    readonly searchBar: Locator;
    // readonly dropdownDialog: Locator;


    constructor(public page: Page) {
        this.OpenDropdown = page.locator('//*[@id="morefilters-dialog_dialog-content"]/div/div[2]/div/div/span[5]'); //open filters dropdowns
        this.dialogBox = page.locator('.e-popup-open'), // filter dialog box  
        this.FilterPlaceholders = page.locator('//*[@id="morefilters-dialog_dialog-content"]/div/div[2]/span'), // placeholder for each dropdown filters 
        this.closeMoreFilterDialog = page.locator('.e-dlg-closeicon-btn').nth(4), // Close the More filter Dialog box 
        this.filterResetbtn = page.locator('.clear-filter').nth(0), // Reset all applied  filters
        this.filterBtn = page.locator('#moreFilters').nth(0), //FilterS option Locators
        // this.dropdownDialog = page.locator('#filter-append-1_popup').nth(0)


        // checkbox

        this.Showtop100Companies = page.getByText('Show top 100 companies').nth(0)
        this.Show101to500Companies = page.getByText('Show 101 - 500 companies').nth(0)

        // dropdown
        this.FortuneYearDropdownFilterBtn = page.locator('#fortune-year-left-div').nth(1)

        // search bar
        this.searchBar = page.locator('#gridcollection_searchbar').nth(0) // search bar field
        this.searchBarIcon = page.locator('#gridcollection_searchbutton').nth(0) // serch bar icon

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


    




}