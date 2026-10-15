import { Page, Locator } from "@playwright/test";
import {CommonFilterLocators} from "../CommonLocators/filterLocators";
import {CommonPaginationLocators } from "../CommonLocators/paginationLocators"
import {GridLocators } from "../CommonLocators/gridLocators"


/*
============================================================
FUNCTIONS AVAILABLE IN commonFunctions.ts
============================================================

clickAndWait(locator)- Clicks an element and waits 500ms.

hoverAndWait(locator)- Hovers over an element and waits 500ms.

waitForProcessing()- Waits for page processing/loading to complete.

reloadPage()- Reloads the current page and waits for loading.

formatSiteDate(date)- Converts a Date object to Site Format (MM/DD/YYYY).

formatDatabaseDate(date)- Converts a Date object to Database Format (MM/DD/YYYY).

============================================================
GRID FUNCTIONS
============================================================

getColumnData(columnNo, values)- Retrieves all values from a specific grid column.

getAllColumnData(columnNo, values)- Retrieves all data across paginated grid records.

============================================================
FILTER FUNCTIONS
============================================================

setOneYearDateRange()
- Applies predefined date range:  01/01/2025 - 12/31/2025.

setDefaultDateRange(rangeIndex)
- Selects a default date filter range and returns the selected range.

setCustomRange(range)
- Applies a custom date range.

fetchFilterOptions(nthFilter)- Returns all available options from a dropdown filter.

applyDropdownFilter(nthFilter, option- Applies a dropdown filter value.

============================================================
PAGINATION FUNCTIONS
============================================================

navigateToFirstPage()- Navigates to the first page.

navigateToLastPage()- Navigates to the last page.

navigateToNextPage()- Navigates to the next page.

navigateToPreviousPage()- Navigates to the previous page.

============================================================
USAGE
============================================================

await functions.clickAndWait(locator);

await functions.waitForProcessing();

await functions.setCustomRange('1/1/2026 - 12/31/2026');

const data: string[] = [];

await functions.getColumnData(7, data);

============================================================
*/








export  class CommonFunctions {

    constructor(
        private page: Page,
        private filter: CommonFilterLocators,
        private pagination: CommonPaginationLocators,
        private grid: GridLocators,
    ) { }


  async siteDateFormat(date:  Date): Promise<string> {
  const month =  date.getMonth() + 1; // months are 0-based
  const day = date.getDate();
  const year = date.getFullYear();
  // return `${year}-${month}-${day}`;
  return `${month}/${day}/${year}`; 
  
}

  async DBDateFormat(date:  Date): Promise<string> {
  const month =  date.getMonth() + 1; // months are 0-based
  const day = date.getDate();
  const year = date.getFullYear();
  return `${month}/${day}/${year}`; 
  
}


// public async waitUtilLoad(): Promise<void> {

//     const spinner = this.page.locator('.e-spin-hide').first();

//     await spinner.waitFor({
//         state: 'hidden',
//         timeout: 3000
//     });

//     await this.page.waitForTimeout(2000);

// }



    
async  dataContainsInColumn(ColumnNo: Number , emptyColumn: string[])
{
    let TotalNoOfItem = Number(await this.page.locator('#record-total').innerText());
    let total = 0;
    let Index = 0;
    let noOfCells = await this.page.locator(`//*[@id="gridcollection_content_table"]/tbody/tr/td[${ColumnNo}]`).count();

   while(TotalNoOfItem > 0)
   {
      noOfCells = await this.page.locator(`//*[@id="gridcollection_content_table"]/tbody/tr/td[${ColumnNo}]`).count();
      let n = 0;
      total += noOfCells;

      while (noOfCells > n) {
        emptyColumn[Index] = String(await this.page.locator(`//*[@id="gridcollection_content_table"]/tbody/tr/td[${ColumnNo}]`).nth(n).innerText());
        Index++;
        n++;
      }


      await this.pagination.goToNextPageBtn.click();
      await this.waitForProcessing();
      await this.waitForProcessing();



      TotalNoOfItem = TotalNoOfItem - 50

    }

    
    await this.pagination.FirstPageBtn.click();
      await this.waitForProcessing();
      await this.waitForProcessing();
    

}



  async  dataContainsInAllColumn(ColumnNo: Number , emptyColumn: string[])
{
    let TotalNoOfItem = Number(await this.page.locator('#record-total').innerText());
    let total = 0;
    let Index = 0;
    let noOfCells = await this.page.locator(`//*[@id="gridcollection_content_table"]/tbody/tr/td[${ColumnNo}]`).count();

   while(TotalNoOfItem >= 0)
   {
      noOfCells = await this.page.locator(`//*[@id="gridcollection_content_table"]/tbody/tr/td[${ColumnNo}]`).count();
      let n = 0;
      total += noOfCells;

      while (noOfCells > n) {
        emptyColumn[Index] = String(await this.page.locator(`//*[@id="gridcollection_content_table"]/tbody/tr[${Index}]`).nth(n).innerText());
        Index++;
        n++;
      }


      await this.page.locator('//*[@id="gridcollection"]/div[6]/div[3]/div[6]').click();
            await this.waitForProcessing();
      await this.waitForProcessing();



      TotalNoOfItem = TotalNoOfItem - 50

    }

 await this.pagination.FirstPageBtn.click();
          await this.waitForProcessing();
      await this.waitForProcessing();


}



 // Full reload
    async fullReload(): Promise<void> {

        await this.page.reload({
            waitUntil: 'networkidle'
        });

                  await this.waitForProcessing();
      await this.waitForProcessing();


    }





    // ============================================================
    // COMMON ACTIONS
    // ============================================================

    async clickAndWait(locator: Locator): Promise<void> {

        await locator.waitFor({
            state: "visible"
        });

        await locator.click();

        await this.page.waitForTimeout(500);
    }

    async hoverAndWait(locator: Locator): Promise<void> {

        await locator.waitFor({
            state: "visible"
        });

        await locator.hover();

        await this.page.waitForTimeout(500);
    }

    async waitForProcessing(): Promise<void> {

        await this.page.waitForTimeout(5000);
    }

    async reloadPage(): Promise<void> {

        await this.page.reload({
            waitUntil: "networkidle"
        });

        await this.page.waitForTimeout(5000);
    }

    // ============================================================
    // DATE FORMATTING
    // ============================================================

    async formatSiteDate(
        date: Date
    ): Promise<string> {

        const month = date.getMonth() + 1;
        const day = date.getDate();
        const year = date.getFullYear();

        return `${month}/${day}/${year}`;
    }

    async formatDatabaseDate(
        date: Date
    ): Promise<string> {

        const month = date.getMonth() + 1;
        const day = date.getDate();
        const year = date.getFullYear();

        return `${month}/${day}/${year}`;
    }

    // ============================================================
    // PAGINATION FUNCTIONS
    // ============================================================

    async navigateToFirstPage(): Promise<void> {

        await this.pagination.FirstPageBtn.waitFor({
            state: "visible"
        });

        await this.pagination.FirstPageBtn.click();

        await this.page.waitForTimeout(500);

        await this.page
            .waitForLoadState("networkidle")
            .catch(() => { });

        await this.page.waitForTimeout(5000);
    }

    async navigateToLastPage(): Promise<void> {

        await this.pagination.LastPageBtn.waitFor({
            state: "visible"
        });

        await this.pagination.LastPageBtn.click();

        await this.page.waitForTimeout(500);

        await this.page
            .waitForLoadState("networkidle")
            .catch(() => { });

        await this.page.waitForTimeout(5000);
    }

    async navigateToNextPage(): Promise<void> {

        await this.pagination.NextPageBtn.waitFor({
            state: "visible"
        });

        await this.pagination.NextPageBtn.click();

        await this.page.waitForTimeout(500);

        await this.page
            .waitForLoadState("networkidle")
            .catch(() => { });

        await this.page.waitForTimeout(5000);
    }

    async navigateToPreviousPage(): Promise<void> {

        await this.pagination.PreviousPageBtn.waitFor({
            state: "visible"
        });

        await this.pagination.PreviousPageBtn.click();

        await this.page.waitForTimeout(500);

        await this.page
            .waitForLoadState("networkidle")
            .catch(() => { });

        await this.page.waitForTimeout(5000);
    }
}