import { Page, Locator, expect } from "@playwright/test";



 export class ThisPageLocators {
    

    readonly excelExportBtn: Locator;
    readonly customerNameColumnLink: Locator;
    readonly TenantNameColumnLink: Locator;
    readonly CreatedByColumnLink: Locator;
    readonly TenantIDColumnLink: Locator;
    readonly refreshBtn: Locator;

    constructor(public page: Page) {
      
        this.customerNameColumnLink = page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[1]/a'), // link attrached locator fo cutomer Name column 
        this.TenantNameColumnLink = page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[2]/a'),  // link attrached locator fo Tenant Name column 
        this.CreatedByColumnLink = page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[11]/a'), // link attrached locator fo Created By column 
        this.TenantIDColumnLink = page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[12]/a'), // link attrached locator fo cutomer Name column 


         this.excelExportBtn = page.locator('//*[@id="gridcollection_excelexport"]/span[2]').nth(0) // Excel button button 
         this.refreshBtn = page.locator('//*[@id="main-section"]/div[1]/span[3]').nth(0)
       
       
    }



     // Click + 500ms app reaction buffer
        async  clickAndWait(locator: Locator): Promise<void> {
            await locator.waitFor({ state: 'visible' });
            await locator.click();
            await this.page.waitForTimeout(500);
        }
        
        // Hover + 500ms app reaction buffer
        async  hoverAndWait(locator: Locator): Promise<void> {
            await locator.waitFor({ state: 'visible' });
            await locator.hover();
            await this.page.waitForTimeout(500);
        }


     


}


 export async function formatDate(date:  Date): Promise<string> {
  const month =  date.getMonth() + 1; // months are 0-based
  const day = date.getDate();
  const year = date.getFullYear();
  return `${month}/${day}/${year}`; 
  
}

