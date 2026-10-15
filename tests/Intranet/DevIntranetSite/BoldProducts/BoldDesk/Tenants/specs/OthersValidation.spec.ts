import * as XLSX from 'xlsx';
import * as path from 'path';
import console from 'console';
import { test, expect } from '@playwright/test';
import { defaultBrowser} from '../helpers/GlobalSetup';
import { site} from '../Utils/weblink';


let setup: Awaited<ReturnType<typeof defaultBrowser>>;

test.beforeAll(async () => {

    setup = await defaultBrowser();
    await setup.page.goto(site.Dev_BoldSign_TenantList);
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

test('TC_Verify_All_console_issues', async ({ page }) => {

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




test('TC_Verify_NoDuplicateRecordsAcrossPages', async () => {
    const ColumnNo = 2;
    const allRecords: string[] = [];
    await setup.functions.dataContainsInColumn(ColumnNo, allRecords);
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

    const BoldReports_TenantsExcel = path.join(__dirname, '../../../../../../../All - BoldSign Tenants.xlsx');
    const workBook = XLSX.readFile(BoldReports_TenantsExcel);
    const worksheet = workBook.Sheets['Sheet1'];

    type Item = Record<string, string>;
    const xlsxToJSON: Item[] = XLSX.utils.sheet_to_json(worksheet);

    await setup.page.waitForTimeout(2000);



    // const exportedCustomerName = xlsxToJSON.map(item => item['Customer Name']);
    // const exportedTenantName = xlsxToJSON.map(item => item['Tenant Name']);
    // const exportedKnownCompany = xlsxToJSON.map(item => item['Known Company']);
    // const exportedStatus = xlsxToJSON.map(item => item.Status);
    // const exportedPlanName = xlsxToJSON.map(item => item['Plan Name']);
    // let exportedPrice: any[] = xlsxToJSON.map(item => item.Price);
    // const exportedProductType = xlsxToJSON.map(item => item['Product Type']);
    // const exportedProvisionType = xlsxToJSON.map(item => item['Provision Type']);
    // const exportedCreatedBy = xlsxToJSON.map(item => item['Created By']);
    // const exportedTenantId = xlsxToJSON.map(item => item['Tenant Id']);


    const exportedCustomerName = xlsxToJSON.map(item => item['Customer Name']);
    const exportedTenantId = xlsxToJSON.map(item => item['Tenant Id']);
    const exportedCreatedOn: string[] = []
    const exportedKnownCompany = xlsxToJSON.map(item => item['Known Company']);
    const exportedCountry = xlsxToJSON.map(item => item['Country']);
    const exportedStatus = xlsxToJSON.map(item => item['Status']);
    const exportedPlanName = xlsxToJSON.map(item => item['Plan']);
    const exportedRegion = xlsxToJSON.map(item => item['Region']);
    const exportedSignUpPlatForm = xlsxToJSON.map(item => item['SignUpPlatForm']);
    const exportedPricing  = xlsxToJSON.map(item => item.Pricing);
    const exportedIsActiveTenant = xlsxToJSON.map(item => item['Is Active-DT Tenant']);
    const exportedIsPausedTenant = xlsxToJSON.map(item => item['Is Paused Tenant']);
    const exportedNoOfSign = xlsxToJSON.map(item => item['No. Of Sign']);
    const exportedNoOfUsers = xlsxToJSON.map(item => item['No. Of Users']);
    const exportedCompany = xlsxToJSON.map(item => item['Company']);
    const exportedCreatedBy = xlsxToJSON.map(item => item['Created By']);

    const siteCustomerName: string[] = []
    const siteTenantId: string[] = []
    const siteCreatedOn: string[] = []
    const siteKnownCompany: string[] = []
    const siteCountry: string[] = []
    const siteStatus: string[] = []
    const sitePlanName: string[] = []
    const siteRegion: string[] = []
    const siteSignUpPlatForm: string[] = []
    const sitePricing: any[] = []
    const siteIsActiveTenant: string[] = []
    const siteIsPausedTenant: string[] = []
    const siteNoOfSign: string[] = []
    const siteNoOfUsers: string[] = []
    const siteCompany: string[] = []
    const siteCreatedBy: string[] = []

    await setup.thisPageFunctions.SiteDataInArray(siteCustomerName, siteTenantId, siteCreatedOn, siteKnownCompany,
        siteCountry, siteStatus, sitePlanName, siteRegion, siteSignUpPlatForm, sitePricing, siteIsActiveTenant, 
        siteIsPausedTenant, siteNoOfSign, siteNoOfUsers, siteCompany, siteCreatedBy)





    for (let i = 0; i < siteCustomerName.length; i++) {

    // Customer Name
    
      siteCustomerName[i] = siteCustomerName[i].replace(/\s+/g, ' ').trim();
      exportedCustomerName[i] = exportedCustomerName[i].replace(/\s+/g, ' ').trim();

      if (siteCustomerName[i] != exportedCustomerName[i]) {
        console.log(`Customer Name mismatch at Row ${i + 1}`);
        console.log(`UI    : ${siteCustomerName[i]}`);
        console.log(`Excel : ${exportedCustomerName[i]}`);
      }

      expect(siteCustomerName[i]).toBe(exportedCustomerName[i]);



    // Tenant Id
    if (siteTenantId[i]?.trim() !== exportedTenantId[i]?.trim()) {
        console.log(`Tenant Id mismatch at Row ${i + 1}`);
        console.log(`UI    : ${siteTenantId[i]}`);
        console.log(`Excel : ${exportedTenantId[i]}`);
    }
    expect(siteTenantId[i]?.trim()).toBe(exportedTenantId[i]?.trim());

    // Known Company
    if (siteKnownCompany[i]?.trim() !== exportedKnownCompany[i]?.trim()) {
        console.log(`Known Company mismatch at Row ${i + 1}`);
        console.log(`UI    : ${siteKnownCompany[i]}`);
        console.log(`Excel : ${exportedKnownCompany[i]}`);
    }
    expect(siteKnownCompany[i]?.trim()).toBe(exportedKnownCompany[i]?.trim());

    // Country

 
    if (siteCountry[i]?.trim() !== exportedCountry[i]?.trim()) {
        console.log(`Country mismatch at Row ${i + 1}`);
        console.log(`UI    : ${siteCountry[i]}`);
        console.log(`Excel : ${exportedCountry[i]}`);
    }
    expect(siteCountry[i]?.trim()).toBe(exportedCountry[i]?.trim());

    // Status
    if (siteStatus[i]?.trim() !== exportedStatus[i]?.trim()) {
        console.log(`Status mismatch at Row ${i + 1}`);
        console.log(`UI    : ${siteStatus[i]}`);
        console.log(`Excel : ${exportedStatus[i]}`);
    }
    expect(siteStatus[i]?.trim()).toBe(exportedStatus[i]?.trim());

    // Plan Name
    const actualPlan = sitePlanName[i]
        ?.replace(/\s+/g, ' ')
        .replace(/\n/g, ' ')
        .trim();

    const expectedPlan = exportedPlanName[i]
        ?.replace(/\s+/g, ' ')
        .trim();

    if (actualPlan !== expectedPlan) {
        console.log(`Plan Name mismatch at Row ${i + 1}`);
        console.log(`UI    : ${actualPlan}`);
        console.log(`Excel : ${expectedPlan}`);
    }
    expect(actualPlan).toBe(expectedPlan);

    // Region
    if (siteRegion[i]?.trim() !== exportedRegion[i]?.trim()) {
        console.log(`Region mismatch at Row ${i + 1}`);
        console.log(`UI    : ${siteRegion[i]}`);
        console.log(`Excel : ${exportedRegion[i]}`);
    }
    expect(siteRegion[i]?.trim()).toBe(exportedRegion[i]?.trim());

    // Sign Up Platform
    if (siteSignUpPlatForm[i]?.trim() !== exportedSignUpPlatForm[i]?.trim()) {
        console.log(`Sign Up Platform mismatch at Row ${i + 1}`);
        console.log(`UI    : ${siteSignUpPlatForm[i]}`);
        console.log(`Excel : ${exportedSignUpPlatForm[i]}`);
    }
    expect(siteSignUpPlatForm[i]?.trim()).toBe(exportedSignUpPlatForm[i]?.trim());

    // Pricing
      sitePricing[i] = Number(sitePricing[i].replace(/[$,]/g, ''));
      

      if (sitePricing[i] != exportedPricing[i]) {
        console.log(`Pricing mismatch at Row ${i + 1}`);
        console.log(`UI    : ${sitePricing}`);
        console.log(`Excel : ${exportedPricing}`);
      }
      expect(sitePricing[i]).toBe(exportedPricing[i]);
    
    

    // Is Active Tenant
    if (
        siteIsActiveTenant[i]?.trim() !==
        String(exportedIsActiveTenant[i]).trim()
    ) {
        console.log(`Is Active Tenant mismatch at Row ${i + 1}`);
        console.log(`UI    : ${siteIsActiveTenant[i]}`);
        console.log(`Excel : ${exportedIsActiveTenant[i]}`);
    }
    expect(siteIsActiveTenant[i]?.trim())
        .toBe(String(exportedIsActiveTenant[i]).trim());

    // Is Paused Tenant
    if (
        siteIsPausedTenant[i]?.trim() !==
        String(exportedIsPausedTenant[i]).trim()
    ) {
        console.log(`Is Paused Tenant mismatch at Row ${i + 1}`);
        console.log(`UI    : ${siteIsPausedTenant[i]}`);
        console.log(`Excel : ${exportedIsPausedTenant[i]}`);
    }
    expect(siteIsPausedTenant[i]?.trim())
        .toBe(String(exportedIsPausedTenant[i]).trim());

    // No Of Sign
    if (
        siteNoOfSign[i]?.trim() !==
        String(exportedNoOfSign[i]).trim()
    ) {
        console.log(`No Of Sign mismatch at Row ${i + 1}`);
        console.log(`UI    : ${siteNoOfSign[i]}`);
        console.log(`Excel : ${exportedNoOfSign[i]}`);
    }
    expect(siteNoOfSign[i]?.trim())
        .toBe(String(exportedNoOfSign[i]).trim());

    // No Of Users
    if (
        siteNoOfUsers[i]?.trim() !==
        String(exportedNoOfUsers[i]).trim()
    ) {
        console.log(`No Of Users mismatch at Row ${i + 1}`);
        console.log(`UI    : ${siteNoOfUsers[i]}`);
        console.log(`Excel : ${exportedNoOfUsers[i]}`);
    }
    expect(siteNoOfUsers[i]?.trim())
        .toBe(String(exportedNoOfUsers[i]).trim());

    // Company
    if (siteCompany[i]?.trim() !== exportedCompany[i]?.trim()) {
        console.log(`Company mismatch at Row ${i + 1}`);
        console.log(`UI    : ${siteCompany[i]}`);
        console.log(`Excel : ${exportedCompany[i]}`);
    }
    expect(siteCompany[i]?.trim()).toBe(exportedCompany[i]?.trim());

    // Created By
    const actualCreatedBy = siteCreatedBy[i]
        ?.replace(/\s+/g, ' ')
        .trim();

    const expectedCreatedBy = exportedCreatedBy[i]
        ?.replace(/\s+/g, ' ')
        .trim();

    if (actualCreatedBy !== expectedCreatedBy) {
        console.log(`Created By mismatch at Row ${i + 1}`);
        console.log(`UI    : ${actualCreatedBy}`);
        console.log(`Excel : ${expectedCreatedBy}`);
    }
    expect(actualCreatedBy).toBe(expectedCreatedBy);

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



    // Click Reset
    await setup.functions.clickAndWait(setup.page.locator('//*[@id="morefilters-dialog"]/div[2]').nth(0));
    await setup.page.waitForTimeout(2000);

    // Close DialogBox
    await setup.functions.clickAndWait(setup.thisPageFilter.closeMoreFilterDialog);





    // Logging 
    if (await setup.thisPageFilter.FilterPlaceholders.nth(0).innerText() != '') {
        console.log('Plan filter is not reseted');
    }

    if (await setup.thisPageFilter.FilterPlaceholders.nth(1).innerText() != '') {
        console.log('Payment Interval filter is not reseted');
    }

    if (await setup.thisPageFilter.FilterPlaceholders.nth(2).innerText() != '') {
        console.log('Tenant Status filter is not reseted');
    }

    if (await setup.thisPageFilter.FilterPlaceholders.nth(3).innerText() != '') {
        console.log('SignUp PlatForm filter is not reseted');
    }

    // Final Assertions
    await expect(setup.thisPageFilter.FilterPlaceholders.nth(0)).toHaveText('');
    await expect(setup.thisPageFilter.FilterPlaceholders.nth(1)).toHaveText('');
    await expect(setup.thisPageFilter.FilterPlaceholders.nth(2)).toHaveText('');
    await expect(setup.thisPageFilter.FilterPlaceholders.nth(3)).toHaveText('');

    await setup.functions.clickAndWait(setup.thisPageFilter.closeMoreFilterDialog);
    await setup.page.waitForTimeout(2000);

});




test('TC_Verify_Create_Ticket_btn', async ({ }) => {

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





test('TC_Verify_Exceptionless_btn', async ({ }) => {

    // Expected URL
    const expectedUrl = 'https://exceptionless.syncfusion.com/project/69aface271e7fe00174c09b0/events';

    // Button Locator
    const Exceptionless_btn = setup.page.locator('body > div.container-wide > nav > ul.navbar-nav.ml-auto > li.nav-item.exceptionless-button > a').nth(0);

    // Verify href attached (if anchor/button contains URL)
    const actualHref = await Exceptionless_btn.getAttribute('href');


    expect(actualHref).toBe(expectedUrl);

    // Capture new page
    const [newPage] = await Promise.all([
        setup.page.context().waitForEvent('page'),
        setup.page.locator('.exceptionless-button').click()
    ]);

    await setup.functions.waitForProcessing();


    await newPage.waitForLoadState('domcontentloaded');

    // Verify opened URL
    expect(newPage.url()).toContain(expectedUrl);

    console.log(`Successfully validated the link: ${expectedUrl}`);
});





test('TC_Verify_Help_icon', async ({ }) => {

    // Expected URL
    const expectedUrl = 'https://syncfusion.sharepoint.com/sites/Web-DT';

    // Button Locator
    const Help_icon = setup.page.locator('body > div.container-wide > nav > ul.navbar-nav.ml-auto > li.nav-item.help-doc > a').nth(0);

    // Verify href attached (if anchor/button contains URL)
    const actualHref = await Help_icon.getAttribute('href');


    expect(actualHref).toBe(expectedUrl);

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



// test('TC_Verify_Search_Bar', async ({ }) => {

//     await setup.page.waitForTimeout(2000);
//     await setup.functions.clickAndWait(setup.page.locator('#create-ticket-all-btn').nth(0));
//     await setup.page.waitForTimeout(2000);
//     expect(setup.page.url()).toContain('https://dev-internalsupport.bolddesk.com/create')

// })




// test('TC_verify_Link_verfication_In_BoldBI_TenantList_CustomerName_Column', async ({ page }) => {

//     const expectedDomain = 'https://stagingintranet.syncfusion.com/customer/';

//     const links = setup.page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[1]/a');


//     for (let i = 0; i < 5; i++) {

//     await setup.page.locator("//button[text()='Add']").click();

//         const currentLink = links.nth(i);


//         expect(await currentLink.isVisible()).toBeTruthy();

//         const href = await currentLink.getAttribute('href');

//         console.log(`Link ${i + 1} Href: ${href}`);

//         const [newPage] = await Promise.all([
//             setup.page.waitForEvent('popup'),
//             currentLink.click()
//         ]);

//         await newPage.waitForLoadState('domcontentloaded');

//         const actualUrl = newPage.url();

//         const isMatched = actualUrl.startsWith(expectedDomain);

//         expect(isMatched,`Expected Domain: ${expectedDomain} | Actual URL: ${actualUrl}`).toBeTruthy();

//         console.log(`Link ${i + 1} | Expected Domain: ${expectedDomain} | Actual URL: ${actualUrl}`);

//         await newPage.close();
//     }

//     console.log(`Successfully validated ${5} Customer links`);
// });



