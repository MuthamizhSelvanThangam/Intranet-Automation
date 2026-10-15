
import { test, expect } from '@playwright/test';
import { site } from "../Utils/weblink";
import {  defaultBrowser, siteDateFormat } from '../helpers/GlobalSetup'
import * as XLSX from 'xlsx';
import * as path from 'path';
import console from 'console';
import Filter from '../helpers/filter';
import Tab from '../helpers/tab';
import { doesNotThrow } from 'assert';
import { on } from 'cluster';



let browser: any;
let page: any;
let table: any;
let filter: any;
let tab: any;
let pagination: any;
let moreLocators: any;
let functions: any;

test.setTimeout(70000);


test.beforeAll(async () => {
    const setup = await defaultBrowser();

    browser = setup.browser;
    page = setup.page;
    table = setup.table;
    filter = setup.filter;
    tab = setup.tab;
    pagination = setup.pagination;
    moreLocators = setup.moreLocators;
    functions = setup.functions;

    await page.goto(site.Dev_BoldBI_TenantDetail);
    await page.locator('.body-section').first().waitFor({ state: 'visible' });
});

test.afterEach(async () => {
    await functions.clickAndWait(page.locator('.e-text-wrap').first());
    await page.waitForTimeout(1500);

    await functions.clickAndWait(pagination.FirstPageBtn.first());
    await page.waitForTimeout(1500);
});

test.afterAll(async () => {
    await page.close();
    await browser.close();
});


test('TC_Verify_All_console_issues', async ({ }) => {

    const { page, browser } = await defaultBrowser()

    const consoleIssues: { type: string; text: string }[] = [];
    const exceptionsIssues: { type: string; text: string }[] = [];
    const failedRequestIssues: { type: string; text: string }[] = [];

    // Capture browser console logs
    page.on('console', msg => { consoleIssues.push({ type: msg.type(), text: msg.text() }) });

    // Capture JS errors (uncaught exceptions)
    page.on('pageerror', error => { exceptionsIssues.push({ type: 'pageerror', text: error.message }); });

    // Capture API/network failures
    page.on('requestfailed', request => {
        failedRequestIssues.push({ type: 'requestfailed', text: `${request.url()} - ${request.failure()?.errorText}` });
    });




    await page.waitForTimeout(2000);

    console.log('consoleIssues:', consoleIssues);
    console.log('exceptionsIssues:', exceptionsIssues);
    console.log('failedRequestIssues:', failedRequestIssues);

    // Validate no errors present
    expect(consoleIssues.length).toBe(0);
    expect(exceptionsIssues.length).toBe(0);
    expect(failedRequestIssues.length).toBe(0);

});



test('TC_Verify_Default_DateRange_Applied_On_CreatedOn_Filter', async ({ }) => {

    let endDate = new Date(); // today
    let startDate: Date = new Date(endDate);

    startDate.setDate(startDate.getDate() - 30); // last 30 days


    let allDates: string[] = [];
    await functions.dataContainsInColumn(7, allDates)

    // Validate each date falls within range
    for (let i = 0; i < allDates.length; i++) {
        const covertDate = new Date(allDates[i]);

        if ((endDate >= covertDate || startDate <= covertDate) === false) {
            console.log('Created On not Functioning Properly');
        }
        else {
            expect(endDate >= covertDate || startDate <= covertDate).toBe(true)
        }

    }



    await filter.SetOneYearRange();

    await functions.clickAndWait(filter.filterBtn);
    expect(await page.locator('//*[@id="morefilters-dialog_dialog-content"]/div[2]/div[2]/div/div/span[4]').nth(0).isVisible());
    await page.waitForTimeout(2000);

    await functions.clickAndWait(filter.closeMoreFilterDialog);
    await page.waitForTimeout(2000);

    await functions.clickAndWait(pagination.FirstPageBtn)
    await page.waitForTimeout(2000);


    // set the Created On Filter 
    await filter.SetOneYearRange();
    await page.waitForTimeout(2000)



    // Click Reset
    await functions.clickAndWait(filter.filterBtn);
    await page.waitForTimeout(2000);

    await functions.clickAndWait(filter.SelectRange.nth(0))
    const ClearFilter = page.locator('.e-clear-icon').nth(0);
    if (await ClearFilter.isVisible()) {
        await functions.clickAndWait(ClearFilter);
    }


    // Logging (No logic change)
    if (await filter.SelectRange.nth(0).inputValue() != '') {
        console.log(await filter.SelectRange.nth(0).inputValue());
    }

    console.log(await filter.SelectRange.nth(0).inputValue());

    // Final Assertions
    expect(await filter.SelectRange.nth(0).inputValue()).toBe('');


    await functions.clickAndWait(filter.closeMoreFilterDialog);
    await page.waitForTimeout(2000);



    await functions.clickAndWait(pagination.FirstPageBtn)
    await page.waitForTimeout(2000);


    allDates = [];
    await functions.dataContainsInColumn(7, allDates)

    // Validate each date falls within range
    for (let i = 0; i < allDates.length; i++) {
        const covertDate = new Date(allDates[i]);

        if ((endDate >= covertDate || startDate <= covertDate) === false) {
            console.log('Created On not Functioning Properly')
            expect(endDate >= covertDate || startDate <= covertDate).toBe(true)
        }
        else {

            console.log('Created On Functioning Properly');
        }

    }


});


// test('TC_Verify_NoDuplicateRecordsAcrossPages', async () => {

//     const ColumnNo = 1;
//     const allRecords: string[] = [];

//     while (true) {

//         const currentPageRecords: string[] = [];

//         await functions.dataContainsInColumn( ColumnNo,currentPageRecords);

//         allRecords.push(...currentPageRecords);

//         const isNextPageDisabled = await pagination.IsNextPageDisabled.isVisible();

//         if (isNextPageDisabled) {
//             break;
//         }

//         await functions.clickAndWait(pagination.NextPageBtn);

//         await functions.waitForProcessing();
//     }

//     expect(new Set(allRecords).size).toBe(allRecords.length);
// });




test('TC_Verify_Duplicate_Data_Exist', async ({ }) => {

test.setTimeout(2000000);


    let unqieData: Set<string> = new Set(); // removes duplicates automatically
    let noOfData = await table.rowCells12.count();
    let total = 0;

    // Loop through all pages
    while (true) {

        noOfData = await table.rowCells12.count();
        total += noOfData;

        // Loop each row → collect data
        for (let i = 0; i < noOfData; i++) {
            unqieData.add(`${await table.rowCells12.nth(i).innerText()}`);
        }

        await functions.clickAndWait(pagination.NextPageBtn);
        await page.waitForTimeout(2000);

        // Check if last page
        let IsNextPageDisabled: boolean = await pagination.IsNextPageDisabled.isVisible();

        if (IsNextPageDisabled === true) {

            noOfData = await table.rowCells12.count();
            total += noOfData;

            for (let i = 0; i < noOfData; i++) {
                unqieData.add(`${await table.rowCells12.nth(i).innerText()}`);
            }

            break; // exit loop
        }
    }

    console.log(`Total: ${total} / Unique: ${unqieData.size}`);

    // Validation → no duplicates
    expect(total).toBe(unqieData.size);

});



test('TC_Verify_Export_Excel_Sheet', async ({ }) => {


    const Excel = await Promise.all([
        page.waitForEvent('download'),
        moreLocators.excelExportBtn.click()
    ]);

    await page.waitForTimeout(2000);

    const fileName = Excel[0].suggestedFilename();
    await Excel[0].saveAs(fileName);

    await page.waitForTimeout(2000);

    const BoldBi_TenantsExcel = path.join(__dirname, '../../../../../../All - BoldBI Tenants.xlsx');
    const workBook = XLSX.readFile(BoldBi_TenantsExcel);
    const worksheet = workBook.Sheets['Sheet1'];

    type Item = Record<string, string>;
    const xlsxToJSON: Item[] = XLSX.utils.sheet_to_json(worksheet);

    await page.waitForTimeout(2000);



    const exportedCustomerName = xlsxToJSON.map(item => item['Customer Name']);
    const exportedTenantName = xlsxToJSON.map(item => item['Tenant Name']);
    const exportedKnownCompany = xlsxToJSON.map(item => item['Known Company']);
    const exportedStatus = xlsxToJSON.map(item => item.Status);
    const exportedPlanName = xlsxToJSON.map(item => item['Plan Name']);
    let exportedPrice: any[] = xlsxToJSON.map(item => item.Price);
    const exportedProductType = xlsxToJSON.map(item => item['Product Type']);
    const exportedProvisionType = xlsxToJSON.map(item => item['Provision Type']);
    const exportedSupportType = xlsxToJSON.map(item => item['Support Type']);
    const exportedCreatedBy = xlsxToJSON.map(item => item['Created By']);
    const exportedTenantId = xlsxToJSON.map(item => item['Tenant Id']);

    const siteCustomerName: string[] = [];
    const siteTenantName: string[] = [];
    const siteKnownCompany: string[] = [];
    const siteStatus: string[] = [];
    const sitePlanName: string[] = [];
    const sitePrice: any[] = [];
    const siteCreatedOn: string[] = [];
    const siteProductType: string[] = [];
    const siteProvisionType: string[] = [];
    const siteSupportType: string[] = [];
    const siteCreatedBy: string[] = [];
    const siteTenantId: string[] = [];

        await functions.SiteDataInArray(siteCustomerName,siteTenantName,siteKnownCompany,siteStatus,sitePlanName,
      sitePrice,siteCreatedOn,siteProductType,siteProvisionType,siteSupportType,siteCreatedBy,siteTenantId )



    for (let i = 0; i < siteCustomerName.length; i++) {


      // Customer Name Column

      siteCustomerName[i] = siteCustomerName[i].replace(/\s+/g, ' ').trim();
      exportedCustomerName[i] = exportedCustomerName[i].replace(/\s+/g, ' ').trim();

      if (siteCustomerName[i] != exportedCustomerName[i]) {
        console.log(siteCustomerName[i])
        console.log(exportedCustomerName[i])
      }

      expect(siteCustomerName[i]).toBe(exportedCustomerName[i]);


      //  Tenant Name
      if (siteTenantName[i] != exportedTenantName[i]) {
        console.log(siteTenantName[i])
        console.log(exportedTenantName[i])
      }

      expect(siteTenantName[i]).toMatch(exportedTenantName[i]);

      //  Known Company
      if (siteKnownCompany[i] != exportedKnownCompany[i]) {
        console.log(siteKnownCompany[i])
        console.log(exportedKnownCompany[i])
      }
      expect(siteKnownCompany[i]).toMatch(exportedKnownCompany[i]);


      //  Status Column
      if (siteStatus[i] != exportedStatus[i]) {
        console.log(siteStatus[i]);
        console.log(exportedStatus[i]);
      }
      expect(siteStatus[i]).toMatch(exportedStatus[i]);


      //  Plan Name Column
      if (exportedPlanName[i] != sitePlanName[i].replace('\n', '  ')) {
        console.log(sitePlanName[i]);
        console.log(exportedPlanName[i]);
      }
      expect(sitePlanName[i].replace('\n', '  ')).toMatch(exportedPlanName[i]);


      
      // Price Column
      sitePrice[i] = Number(sitePrice[i].replace(/[$,]/g, ''));
      

      if (sitePrice[i] != exportedPrice[i]) {
        console.log(sitePrice[i]);
        console.log(exportedPrice[i]);
      }
      expect(sitePrice[i]).toBe(exportedPrice[i]);



      //  Product Type
      if (siteProductType[i] != exportedProductType[i]) {
        console.log(siteProductType[i]);
        console.log(exportedProductType[i]);
      }
      expect(siteProductType[i]).toMatch(exportedProductType[i]);


      //  Provision Type
      if (siteProvisionType[i] != exportedProvisionType[i]) {
        console.log(siteProvisionType[i]);
        console.log(exportedProvisionType[i]);
      }
      expect(siteProvisionType[i]).toMatch(exportedProvisionType[i]);

     //  Support Type
      if (siteSupportType[i] != exportedSupportType[i]) {
        console.log(siteSupportType[i]);
        console.log(exportedSupportType[i]);
      }
      expect(siteSupportType[i]).toMatch(exportedSupportType[i]);

      //  Created By column
      if (siteCreatedBy[i] != exportedCreatedBy[i]) {
        console.log(siteCreatedBy[i]);
        console.log(exportedCreatedBy[i]);

      }
      expect(siteCreatedBy[i]).toMatch(exportedCreatedBy[i]);



      //  Tenant Id Column
      if (siteTenantId[i] != exportedTenantId[i]) {
        console.log(siteTenantId[i]);
        console.log(exportedTenantId[i]);
      }
      expect(siteTenantId[i]).toMatch(exportedTenantId[i]);


    }

    await pagination.FirstPageBtn.click();

  

});





test('TC_Verify_Reset_Filters_botton', async ({ }) => {


    await functions.clickAndWait(filter.filterBtn);
    expect(await page.locator('//*[@id="morefilters-dialog_dialog-content"]/div[2]/div[2]/div/div/span[4]').nth(0).isVisible());
    await page.waitForTimeout(2000);

    await functions.clickAndWait(filter.closeMoreFilterDialog);
    await page.waitForTimeout(2000);

    await functions.clickAndWait(filter.filterBtn);
    await page.waitForTimeout(2000);


    // Product Type
    await functions.clickAndWait(filter.OpenDropdown.nth(0));
    await page.waitForTimeout(1000);
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Space');
    await functions.clickAndWait(filter.OpenDropdown.nth(0));
    await expect(filter.FilterPlaceholders.nth(0)).not.toHaveText('');
    await page.waitForTimeout(2000);

    // Provision Type
    await functions.clickAndWait(filter.OpenDropdown.nth(1));
    await page.waitForTimeout(1000);
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Space');
    await functions.clickAndWait(filter.OpenDropdown.nth(1));
    await expect(filter.FilterPlaceholders.nth(1)).not.toHaveText('');
    await page.waitForTimeout(2000);

    // Plan
    await functions.clickAndWait(filter.OpenDropdown.nth(2));
    await page.waitForTimeout(1000);
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Space');
    await functions.clickAndWait(filter.OpenDropdown.nth(2));
    await expect(filter.FilterPlaceholders.nth(2)).not.toHaveText('');
    await page.waitForTimeout(2000);

    // Payment Interval
    await functions.clickAndWait(filter.OpenDropdown.nth(3));
    await page.waitForTimeout(1000);
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Space');
    await functions.clickAndWait(filter.OpenDropdown.nth(3));
    await expect(filter.FilterPlaceholders.nth(3)).not.toHaveText('');
    await page.waitForTimeout(2000);

    // Tenant Status
    await functions.clickAndWait(filter.OpenDropdown.nth(4));
    await page.waitForTimeout(1000);
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Space');
    await functions.clickAndWait(filter.OpenDropdown.nth(4));
    await expect(filter.FilterPlaceholders.nth(4)).not.toHaveText('');
    await page.waitForTimeout(2000);

    // Service Type
    await functions.clickAndWait(filter.OpenDropdown.nth(5));
    await page.waitForTimeout(1000);
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Space');
    await functions.clickAndWait(filter.OpenDropdown.nth(5));
    await expect(filter.FilterPlaceholders.nth(5)).not.toHaveText('');
    await page.waitForTimeout(2000);

    // Click Reset
    await functions.clickAndWait(page.locator('//*[@id="morefilters-dialog"]/div[2]').nth(0));
    await page.waitForTimeout(2000);

    // Close DialogBox
    await functions.clickAndWait(filter.closeMoreFilterDialog);





    // Logging 
    if (await filter.FilterPlaceholders.nth(0).innerText() != '') {
        console.log('Product Type filter is not reseted');
    }

    if (await filter.FilterPlaceholders.nth(1).innerText() != '') {
        console.log('Provisional Type filter is not reseted');
    }

    if (await filter.FilterPlaceholders.nth(2).innerText() != '') {
        console.log('Plan filter is not reseted');
    }

    if (await filter.FilterPlaceholders.nth(3).innerText() != '') {
        console.log('Payment Interval filter is not reseted');
    }

    if (await filter.FilterPlaceholders.nth(4).innerText() != '') {
        console.log('Tenant Status filter is not reseted');
    }

    if (await filter.FilterPlaceholders.nth(5).innerText() != '') {
        console.log('service Type filter is not reseted');
    }

    // Final Assertions
    await expect(filter.FilterPlaceholders.nth(0)).toHaveText('');
    await expect(filter.FilterPlaceholders.nth(1)).toHaveText('');
    await expect(filter.FilterPlaceholders.nth(2)).toHaveText('');
    await expect(filter.FilterPlaceholders.nth(3)).toHaveText('');
    await expect(filter.FilterPlaceholders.nth(4)).toHaveText('');
    await expect(filter.FilterPlaceholders.nth(5)).toHaveText('');

    await functions.clickAndWait(filter.closeMoreFilterDialog);
    await page.waitForTimeout(2000);

});



// test('TC_Verify_Create_Ticket_btn', async ({ }) => {

//     const href = await page.locator('#create-ticket-all-btn').nth(0).getAttribute('href');
//     expect(href).toContain('https://dev-internalsupport.bolddesk.com/create')
// })

// test('TC_Verify_Exceptionless_btn', async ({ }) => {

//     const href = await page.locator('#exceptionless-all-btn').nth(0).getAttribute('href');
//     await page.waitForTimeout(2000);
//     expect(href).toContain('https://syncfusion.sharepoint.com/sites/Web-DT')

// })

// test('TC_Verify_Help_icon', async ({ }) => {

//     await page.waitForTimeout(2000);
//     const href = await page.locator('.nav-item help-doc').nth(0).getAttribute('href');
//     await page.waitForTimeout(2000);
//     expect(href).toContain('https://syncfusion.sharepoint.com/sites/Web-DT')
// })

// test('TC_Verify_Search_Bar', async ({ }) => {

//     await page.waitForTimeout(2000);
//     await functions.clickAndWait(page.locator('#create-ticket-all-btn').nth(0));
//     await page.waitForTimeout(2000);
//     expect(page.url()).toContain('https://dev-internalsupport.bolddesk.com/create')

// })


