import * as XLSX from 'xlsx';
import * as path from 'path';
import console from 'console';


import { test, expect } from '@playwright/test';
import { defaultBrowser } from '../helpers/GlobalSetup';
import { site} from '../Utils/weblink';


let setup: Awaited<ReturnType<typeof defaultBrowser>>;

test.beforeAll(async () => {

    setup = await defaultBrowser();
    await setup.page.goto(site.Dev_BoldBI_TenantDetail);
    await setup.page.locator('.body-section').first().waitFor({ state: 'visible' });
    await setup.page.waitForLoadState('networkidle').catch(() => { });
    await setup.page.waitForTimeout(5000);

});



test.afterEach(async () => {


    const isAllTab = await setup.page.locator('.e-active').getByText('All').isVisible();

        if (!isAllTab) {
            await setup.functions.clickAndWait(setup.thisPageTab.AllTab);
            await setup.functions.waitForProcessing();
        }

    const isFirstPage = await setup.page.locator('.e-currentitem').first().getByText('1').isVisible();

        if (!isFirstPage) {
            await setup.functions.navigateToFirstPage();
        }

});


test.afterAll(async () => {
    await setup.page.close();
    await setup.browser.close();
});






test('TC_Verify_All_console_issues', async ({ }) => {

    const { page, browser } = await defaultBrowser()

    const consoleIssues: { type: string; text: string }[] = [];
    const exceptionsIssues: { type: string; text: string }[] = [];
    const failedRequestIssues: { type: string; text: string }[] = [];

    // Capture browser console logs
    setup.page.on('console', msg => { consoleIssues.push({ type: msg.type(), text: msg.text() }) });

    // Capture JS errors (uncaught exceptions)
    setup.page.on('pageerror', error => { exceptionsIssues.push({ type: 'pageerror', text: error.message }); });

    // Capture API/network failures
    setup.page.on('requestfailed', request => {
        failedRequestIssues.push({ type: 'requestfailed', text: `${request.url()} - ${request.failure()?.errorText}` });
    });




    await setup.page.waitForTimeout(2000);

    console.log('consoleIssues:', consoleIssues);
    console.log('exceptionsIssues:', exceptionsIssues);
    console.log('failedRequestIssues:', failedRequestIssues);

    // Validate no errors present
    expect(consoleIssues.length).toBe(0);
    expect(exceptionsIssues.length).toBe(0);
    expect(failedRequestIssues.length).toBe(0);

});



test('TC_Verify_Default_DateRange_Applied_On_CreatedOn_Filter', async ({ }) => {

 
 
     await setup.functions.clickAndWait(setup.thisPageFilter.filterBtn);
 
     const ActualRange = await setup.thisPageFilter.SelectRange.nth(0).inputValue();
 
     await setup.functions.clickAndWait(setup.thisPageFilter.closeMoreFilterDialog.first());
 
     await setup.functions.waitForProcessing();
 
     // Calculate expected date range
     const today = new Date();
 
    const rangeStart = new Date();
    rangeStart.setDate(rangeStart.getDate() - 29);
    rangeStart.setHours(0, 0, 0, 0);
 
     const rangeEnd = new Date(today);
     rangeEnd.setHours(23, 59, 59, 999);
 
     const ExpectedRange = `${await setup.functions.siteDateFormat(rangeStart)} - ${await setup.functions.siteDateFormat(rangeEnd)}`;
 
     if (ExpectedRange != ActualRange) {
         console.log(
             `Created On field | Expected Range: ${ExpectedRange} Actual Range: ${ActualRange}`
         );
     }
 
     expect(ExpectedRange).toBe(ActualRange);
 
     const allDates: string[] = [];
 
     // Collect all values from Created On column
     await setup.functions.dataContainsInColumn(7, allDates);
 
 
 
     if (allDates.length >= 0) {
 
         // Validate all records
         for (const dateValue of allDates) {
 
             const actualDate = new Date(dateValue);
 
             const isWithinRange = actualDate.getTime() >= rangeStart.getTime() && actualDate.getTime() <= rangeEnd.getTime();
 
             expect(isWithinRange, `Expected Range: ${rangeStart.toLocaleString()} - ${rangeEnd.toLocaleString()}| Actual Date: ${actualDate.toLocaleString()}`).toBeTruthy();
         }
 
         console.log(`Successfully validated the Last 30 Days filter`);
 
     }
     else {
         console.log('No Records found')
     }


});


test('TC_Verify_NoDuplicateRecordsAcrossPages', async () => {
    const ColumnNo = 12;
    const allRecords: string[] = [];
    await setup.functions.dataContainsInColumn( ColumnNo,allRecords);
    console.log(`Total: ${allRecords.length} / Unique: ${new Set(allRecords).size}`);
    expect(new Set(allRecords).size).toBe(allRecords.length);
});





test('TC_Verify_Export_Excel_Sheet', async ({ }) => {


    const Excel = await Promise.all([
        setup.page.waitForEvent('download'),
        setup.thisPageLocators.excelExportBtn.click()
    ]);

    await setup.page.waitForTimeout(2000);

    const fileName = Excel[0].suggestedFilename();
    await Excel[0].saveAs(fileName);

    await setup.page.waitForTimeout(2000);

    const BoldBi_TenantsExcel = path.join(__dirname, '../../../../../../../All - BoldBI Tenants.xlsx');
    const workBook = XLSX.readFile(BoldBi_TenantsExcel);
    const worksheet = workBook.Sheets['Sheet1'];

    type Item = Record<string, string>;
    const xlsxToJSON: Item[] = XLSX.utils.sheet_to_json(worksheet);

    await setup.page.waitForTimeout(2000);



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

        await setup.thisPageFunctions.SiteDataInArray(siteCustomerName,siteTenantName,siteKnownCompany,siteStatus,sitePlanName,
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

    await setup.paginationLocators.FirstPageBtn.click();

  

});





test('TC_Verify_Reset_Filters_botton', async ({ }) => {


    await setup.functions.clickAndWait(setup.thisPageFilter.filterBtn);
    expect(await setup.page.locator('//*[@id="morefilters-dialog_dialog-content"]/div[2]/div[2]/div/div/span[4]').nth(0).isVisible());
    await setup.page.waitForTimeout(2000);

    await setup.functions.clickAndWait(setup.thisPageFilter.closeMoreFilterDialog);
    await setup.page.waitForTimeout(2000);

    await setup.functions.clickAndWait(setup.thisPageFilter.filterBtn);
    await setup.page.waitForTimeout(2000);


    // Product Type
    await setup.functions.clickAndWait(setup.thisPageFilter.OpenDropdown.nth(0));
    await setup.page.waitForTimeout(1000);
    await setup.page.keyboard.press('ArrowDown');
    await setup.page.keyboard.press('Space');
    await setup.functions.clickAndWait(setup.thisPageFilter.OpenDropdown.nth(0));
    await expect(setup.thisPageFilter.FilterPlaceholders.nth(0)).not.toHaveText('');
    await setup.page.waitForTimeout(2000);

    // Provision Type
    await setup.functions.clickAndWait(setup.thisPageFilter.OpenDropdown.nth(1));
    await setup.page.waitForTimeout(1000);
    await setup.page.keyboard.press('ArrowDown');
    await setup.page.keyboard.press('Space');
    await setup.functions.clickAndWait(setup.thisPageFilter.OpenDropdown.nth(1));
    await expect(setup.thisPageFilter.FilterPlaceholders.nth(1)).not.toHaveText('');
    await setup.page.waitForTimeout(2000);

    // Plan
    await setup.functions.clickAndWait(setup.thisPageFilter.OpenDropdown.nth(2));
    await setup.page.waitForTimeout(1000);
    await setup.page.keyboard.press('ArrowDown');
    await setup.page.keyboard.press('Space');
    await setup.functions.clickAndWait(setup.thisPageFilter.OpenDropdown.nth(2));
    await expect(setup.thisPageFilter.FilterPlaceholders.nth(2)).not.toHaveText('');
    await setup.page.waitForTimeout(2000);

    // Payment Interval
    await setup.functions.clickAndWait(setup.thisPageFilter.OpenDropdown.nth(3));
    await setup.page.waitForTimeout(1000);
    await setup.page.keyboard.press('ArrowDown');
    await setup.page.keyboard.press('Space');
    await setup.functions.clickAndWait(setup.thisPageFilter.OpenDropdown.nth(3));
    await expect(setup.thisPageFilter.FilterPlaceholders.nth(3)).not.toHaveText('');
    await setup.page.waitForTimeout(2000);

    // Tenant Status
    await setup.functions.clickAndWait(setup.thisPageFilter.OpenDropdown.nth(4));
    await setup.page.waitForTimeout(1000);
    await setup.page.keyboard.press('ArrowDown');
    await setup.page.keyboard.press('Space');
    await setup.functions.clickAndWait(setup.thisPageFilter.OpenDropdown.nth(4));
    await expect(setup.thisPageFilter.FilterPlaceholders.nth(4)).not.toHaveText('');
    await setup.page.waitForTimeout(2000);

    // Service Type
    await setup.functions.clickAndWait(setup.thisPageFilter.OpenDropdown.nth(5));
    await setup.page.waitForTimeout(1000);
    await setup.page.keyboard.press('ArrowDown');
    await setup.page.keyboard.press('Space');
    await setup.functions.clickAndWait(setup.thisPageFilter.OpenDropdown.nth(5));
    await expect(setup.thisPageFilter.FilterPlaceholders.nth(5)).not.toHaveText('');
    await setup.page.waitForTimeout(2000);

    // Click Reset
    await setup.functions.clickAndWait(setup.page.locator('//*[@id="morefilters-dialog"]/div[2]').nth(0));
    await setup.page.waitForTimeout(2000);

    // Close DialogBox
    await setup.functions.clickAndWait(setup.thisPageFilter.closeMoreFilterDialog);

    await setup.functions.waitForProcessing();





    // Logging 
    if (await setup.thisPageFilter.FilterPlaceholders.nth(0).innerText() != '') {
        console.log('Product Type filter is not reseted');
    }

    if (await setup.thisPageFilter.FilterPlaceholders.nth(1).innerText() != '') {
        console.log('Provisional Type filter is not reseted');
    }

    if (await setup.thisPageFilter.FilterPlaceholders.nth(2).innerText() != '') {
        console.log('Plan filter is not reseted');
    }

    if (await setup.thisPageFilter.FilterPlaceholders.nth(3).innerText() != '') {
        console.log('Payment Interval filter is not reseted');
    }

    if (await setup.thisPageFilter.FilterPlaceholders.nth(4).innerText() != '') {
        console.log('Tenant Status filter is not reseted');
    }

    if (await setup.thisPageFilter.FilterPlaceholders.nth(5).innerText() != '') {
        console.log('service Type filter is not reseted');
    }

    // Final Assertions
    await expect(setup.thisPageFilter.FilterPlaceholders.nth(0)).toHaveText('');
    await expect(setup.thisPageFilter.FilterPlaceholders.nth(1)).toHaveText('');
    await expect(setup.thisPageFilter.FilterPlaceholders.nth(2)).toHaveText('');
    await expect(setup.thisPageFilter.FilterPlaceholders.nth(3)).toHaveText('');
    await expect(setup.thisPageFilter.FilterPlaceholders.nth(4)).toHaveText('');
    await expect(setup.thisPageFilter.FilterPlaceholders.nth(5)).toHaveText('');

    await setup.functions.clickAndWait(setup.thisPageFilter.closeMoreFilterDialog);
    await setup.page.waitForTimeout(2000);

});



test('TC_Verify_Action_btn', async ({  }) => {

    // Expected URL
    const expectedUrl = 'https://stagingintranet.syncfusion.com/bold/create-tenant';

    
    // Link button
    await setup.functions.clickAndWait(setup.page.locator('#moreOptions'));

    // Capture new page
    const [newPage] = await Promise.all([
        setup.page.context().waitForEvent('page'),
        setup.page.locator('#moreoptions-dialog_dialog-content').click()
    ]);

    await newPage.waitForLoadState('domcontentloaded');

    await setup.functions.waitForProcessing();


    // Verify opened URL
    expect(newPage.url()).toContain(expectedUrl);

    console.log(`Successfully validated the link: ${expectedUrl}`);
});




test('TC_Verify_Create_Ticket_btn', async ({  }) => {

    // Expected URL
    const expectedUrl = 'https://dev-internalsupport.bolddesk.com/create';

    // Button Locator
    const Create_Ticket_btn = setup.page.locator('#create-ticket-all-btn').nth(0);

    // Verify href attached (if anchor/button contains URL)
    const actualHref = await Create_Ticket_btn.getAttribute('href');

    expect(actualHref).toBe(expectedUrl);

    // Capture new page
    const [newPage] = await Promise.all([
        setup.page.context().waitForEvent('page'),
        Create_Ticket_btn.click()
    ]);

    await newPage.waitForLoadState('domcontentloaded');

    await setup.functions.waitForProcessing();


    // Verify opened URL
    expect(newPage.url()).toContain(expectedUrl);

    console.log(`Successfully validated the link: ${expectedUrl}`);
});





test('TC_Verify_Exceptionless_btn', async ({  }) => {

    // Expected URL
    const expectedUrl = 'https://exceptionless.syncfusion.com';

    // Button Locator
    const Exceptionless_btn = setup.page.locator('body > div.container-wide > nav > ul.navbar-nav.ml-auto > li.nav-item.exceptionless-button > a').nth(0);

    // Verify href attached (if anchor/button contains URL)
    const actualHref = await Exceptionless_btn.getAttribute('href');

    
    expect(actualHref).toContain(expectedUrl);

    // Capture new page
    const [newPage] = await Promise.all([
        setup.page.context().waitForEvent('page'),
        setup.page.locator('.exceptionless-button').click()
    ]);

    await setup.functions.waitForProcessing();
    await setup.functions.waitForProcessing();


    await newPage.waitForLoadState('domcontentloaded');

    // Verify opened URL
    expect(newPage.url()).toContain(expectedUrl);

    console.log(`Successfully validated the link: ${expectedUrl}`);
});





test('TC_Verify_Help_icon', async ({  }) => {

    // Expected URL
    const expectedUrl = 'https://syncfusion.sharepoint.com/sites/Web-DT';

    // Button Locator
    const Help_icon = setup.page.locator('body > div.container-wide > nav > ul.navbar-nav.ml-auto > li.nav-item.help-doc > a').nth(0);

    // Verify href attached (if anchor/button contains URL)
    const actualHref = await Help_icon.getAttribute('href');

    
    expect(actualHref).toContain(expectedUrl);

    // Capture new page
    const [newPage] = await Promise.all([
        setup.page.context().waitForEvent('page'),
        Help_icon.click()
    ]);

    await newPage.waitForLoadState('domcontentloaded');

    await setup.functions.waitForProcessing();


    // Verify opened URL
    expect(newPage.url()).toContain(expectedUrl);

    console.log(`Successfully validated the link: ${expectedUrl}`);
    
});






test('TC_verify_Link_verfication_In_BoldBI_TenantList_CustomerName_Column', async ({ page }) => {

    const expectedDomain = 'https://stagingintranet.syncfusion.com/customer/';

    const links = setup.page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[1]/a');

    const linkCount = await setup.page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[1]/a').count();


    

if (linkCount  != 0)
    {
    for (let i = 0; i < 5; i++) {


        const currentLink = links.nth(i);


        expect(await currentLink.isVisible()).toBeTruthy();

        const href = await currentLink.getAttribute('href');

        console.log(`Link ${i + 1} Href: ${href}`);

        const [newPage] = await Promise.all([
            setup.page.waitForEvent('popup'),
            currentLink.click()
        ]);

        await newPage.waitForLoadState('domcontentloaded');

    await setup.functions.waitForProcessing();
    await setup.functions.waitForProcessing();

        const actualUrl = newPage.url();


        if (actualUrl.includes(expectedDomain) == false)
        {
            console.log(`Expected Domain: ${expectedDomain} | Actual URL: ${actualUrl}`)
        }
        expect(actualUrl).toContain(expectedDomain)

        

        await newPage.close();
    }
}

    console.log(
        `Successfully validated ${5} Customer links`
    );
});



test('TC_verify_Link_verfication_In_BoldBI_TenantList_TenantName_Column', async ({ page }) => {

    const expectedDomain = 'https://dev-intranetweb.syncfusion.com/bold-bi/';

    const links = setup.page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[2]/a');

    const linkCount = await setup.page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[2]/a').count();


    

if (linkCount  != 0)
    {
    for (let i = 0; i < 5; i++) {


        const currentLink = links.nth(i);


        expect(await currentLink.isVisible()).toBeTruthy();

        const href = await currentLink.getAttribute('href');

        console.log(`Link ${i + 1} Href: ${href}`);

        const [newPage] = await Promise.all([
            setup.page.waitForEvent('popup'),
            currentLink.click()
        ]);

        await newPage.waitForLoadState('domcontentloaded');

    await setup.functions.waitForProcessing();
    await setup.functions.waitForProcessing();

        const actualUrl = newPage.url();


        if (actualUrl.includes(expectedDomain) == false)
        {
            console.log(`Expected Domain: ${expectedDomain} | Actual URL: ${actualUrl}`)
        }
        expect(actualUrl).toContain(expectedDomain)

        

        await newPage.close();
    }
}

    console.log(
        `Successfully validated ${5} Customer links`
    );
});




test('TC_verify_Link_verfication_In_BoldBI_TenantList_KnownCompany_Column', async ({ page }) => {

    const expectedDomain = 'https://stagingintranet.syncfusion.com/knowncompany/';

    const links = setup.page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[3]/a');

    const linkCount = await setup.page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[3]/a').count();


    if (linkCount  != 0)
    {

    for (let i = 0; i < 5; i++) {


        const currentLink = links.nth(i);


        expect(await currentLink.isVisible()).toBeTruthy();

        const href = await currentLink.getAttribute('href');

        console.log(`Link ${i + 1} Href: ${href}`);

        const [newPage] = await Promise.all([
            setup.page.waitForEvent('popup'),
            currentLink.click()
        ]);

        await newPage.waitForLoadState('domcontentloaded');

    await setup.functions.waitForProcessing();
    await setup.functions.waitForProcessing();

        const actualUrl = newPage.url();


        if (actualUrl.includes(expectedDomain) == false)
        {
            console.log(`Expected Domain: ${expectedDomain} | Actual URL: ${actualUrl}`)
        }
        expect(actualUrl).toContain(expectedDomain)

        

        await newPage.close();
    }

    }


    console.log(
        `Successfully validated ${5} Customer links`
    );


});




test('TC_verify_Link_verfication_In_BoldBI_TenantList_CreatedBy_Column', async ({ page }) => {

    const expectedDomain = 'https://stagingintranet.syncfusion.com/customer/';

    const links = setup.page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[11]/a');

    const linkCount = await setup.page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[11]/a').count();


    

if (linkCount  != 0)
    {
    for (let i = 0; i < 5; i++) {


        const currentLink = links.nth(i);


        expect(await currentLink.isVisible()).toBeTruthy();

        const href = await currentLink.getAttribute('href');

        console.log(`Link ${i + 1} Href: ${href}`);

        const [newPage] = await Promise.all([
            setup.page.waitForEvent('popup'),
            currentLink.click()
        ]);

        await newPage.waitForLoadState('domcontentloaded');

    await setup.functions.waitForProcessing();
    await setup.functions.waitForProcessing();

        const actualUrl = newPage.url();


        if (actualUrl.includes(expectedDomain) == false)
        {
            console.log(`Expected Domain: ${expectedDomain} | Actual URL: ${actualUrl}`)
        }
        expect(actualUrl).toContain(expectedDomain)

        

        await newPage.close();
    }
    }
    console.log(
        `Successfully validated ${5} Customer links`
    );
});



test('TC_verify_Link_verfication_In_BoldBI_TenantList_TenantID_Column', async ({ page }) => {

    const expectedDomain = 'https://dev-intranetweb.syncfusion.com/bold-bi/';

    const links = setup.page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[12]/a');

    const linkCount = await setup.page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[12]/a').count();


    

if (linkCount  != 0)
    {
    for (let i = 0; i < 5; i++) {


        const currentLink = links.nth(i);


        expect(await currentLink.isVisible()).toBeTruthy();

        const href = await currentLink.getAttribute('href');

        console.log(`Link ${i + 1} Href: ${href}`);

        const [newPage] = await Promise.all([
            setup.page.waitForEvent('popup'),
            currentLink.click()
        ]);

        await newPage.waitForLoadState('domcontentloaded');

    await setup.functions.waitForProcessing();
    await setup.functions.waitForProcessing();

        const actualUrl = newPage.url();


        if (actualUrl.includes(expectedDomain) == false)
        {
            console.log(`Expected Domain: ${expectedDomain} | Actual URL: ${actualUrl}`)
        }
        expect(actualUrl).toContain(expectedDomain)

        

        await newPage.close();
    }
    }
    console.log(
        `Successfully validated ${5} Customer links`
    );
});