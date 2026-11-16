// import { test, expect } from '@playwright/test';
// import { site } from "../Utils/weblink"
// import { DBDateFormat, defaultBrowser, siteDateFormat } from '../helpers/GlobalSetup'
// import * as XLSX from 'xlsx';
// import * as path from 'path';
// import console from 'console';
// import Filter from '../helpers/filter';
// import ColumnDataCollection from '../Utils/functions'
// import Tab from '../helpers/tab';
// import { getData, BoldBiTenantStatus } from '../fixtures/IntraBase';
// import { doesNotThrow } from 'assert';
// import { on } from 'cluster';




// test.describe('Testcases automated using DataBase', () => {

//     test.describe('Data Migration', () => {


//         test('TC_Verify_All_data_Migrated_from_Database', async () => {

//             const { browser, page, moreLocators, filter, table, functions, pagination } = await defaultBrowser();

//             let startDate: Date = new Date();
//             startDate.setDate(startDate.getDate() - 29)
//             let EndDate: Date = new Date()
//             EndDate.getDate()

//             console.log(`${await DBDateFormat(startDate)} '00:00:00' ${await DBDateFormat(EndDate)} '23:59:59'`)

//             const data = await getData(`${await DBDateFormat(startDate)} 00:00:00`, `${await DBDateFormat(EndDate)} 23:59:59`, '', '', '', '', '', '', '', '', '');   // ✅ array
//             if (!data) {
//                 return;
//             }



//             let NoOfData: number = 0;


//             const DBCustomerName = data.map(item => item.CustomerName);
//             const DBEmail = data.map(item => item.Email);
//             const DBTenantName = data.map(item => item.TenantName);
//             const DBKnownCompany = data.map(item => item.KnownCompany);
//             const DBStatus = data.map(item => item.Status);
//             const DBPlanName = data.map(item => item.SubscriptionPlanName);
//             const DBPlanInterval = data.map(item => item.PaymentInterval);
//             let DBPrice = data.map(item => item.Price);
//             DBPrice = DBPrice.map(v => `$${v.toFixed(2)}`);
//             const DBCreatedOn = data.map(item => item.CreatedOn);
//             const DBProductType = data.map(item => item.ProductType);
//             const DBProvisionType = data.map(item => item.ProvisionType);
//             const DBSupportType = data.map(item => item.ServiceType);
//             const DBCreatedBy = data.map(item => item.CreatedUserName);
//             let DBTenantId = data.map(item => item.TenantId);
//             DBTenantId = DBTenantId.map(item => item.toLowerCase());

//             const siteCustomerName: string[] = [];
//             const siteTenantName: string[] = [];
//             const siteKnownCompany: string[] = [];
//             const siteStatus: string[] = [];
//             const sitePlanName: string[] = [];
//             const sitePrice: string[] = [];
//             const siteCreatedOn: string[] = [];
//             const siteProductType: string[] = [];
//             const siteProvisionType: string[] = [];
//             const siteSupportType: string[] = [];
//             const siteCreatedBy: string[] = [];
//             const siteTenantId: string[] = [];

//             await page.goto(site.Dev_BoldBI_TenantDetail), { waitUntil: 'load' }
//             await page.locator('.body-section').nth(0).waitFor({ state: 'visible' });;
//             await filter.setCustomRange(`${await siteDateFormat(startDate)} - ${await siteDateFormat(EndDate)}`)

//             // await functions.dataContainsInColumn(1,siteCustomerName);
//             // await pagination.FirstPageBtn.click();
//             // await page.waitForTimeout(3000)
//             await functions.SiteDataInArray(siteCustomerName, siteTenantName, siteKnownCompany, siteStatus, sitePlanName,
//                 sitePrice, siteCreatedOn, siteProductType, siteProvisionType, siteSupportType, siteCreatedBy, siteTenantId)


//             // console.log(siteCustomerName.length)
//             // console.log(DBCustomerName.length)



//             for (let i = 0; i < siteCustomerName.length; i++) {


//                 // Customer Name Column
//                 siteCustomerName[i] = siteCustomerName[i].replace(/\n/g, '').replace(/\s+/g, '').replace(/\(/, '(');;
//                 DBCustomerName[i] = (`${DBCustomerName[i]}(${DBEmail[i]})`).replace(/\s+/g, '').replace(/\(/, '(');;

//                 if (siteCustomerName[i] != DBCustomerName[i]) {
//                     console.log(siteCustomerName[i])
//                     console.log(DBCustomerName[i])
//                 }

//                 expect(siteCustomerName[i]).toBe(DBCustomerName[i]);


//                 //  Tenant Name
//                 if (siteTenantName[i] != DBTenantName[i]) {
//                     console.log(siteTenantName[i])
//                     console.log(DBTenantName[i])
//                 }

//                 expect(siteTenantName[i]).toMatch(DBTenantName[i]);

//                 //  Known Company
//                 if (siteKnownCompany[i] != DBKnownCompany[i]) {
//                     console.log(siteKnownCompany[i])
//                     console.log(DBKnownCompany[i])
//                 }
//                 expect(siteKnownCompany[i]).toMatch(DBKnownCompany[i]);


//                 //  Status Column
//                 if (siteStatus[i] != DBStatus[i]) {
//                     console.log(siteStatus[i]);
//                     console.log(DBStatus[i]);
//                 }
//                 expect(siteStatus[i]).toMatch(DBStatus[i]);


//                 //  Plan Name Column
//                 sitePlanName[i] = sitePlanName[i].replace(/\n/g, '').replace(/\s+/g, '').replace(/\(/, '(');
//                 DBPlanName[i] = (`${DBPlanName[i]}(${DBPlanInterval[i]})`).replace(/\s+/g, '').replace(/\(/, '(');;
//                 if (sitePlanName[i] != sitePlanName[i]) {
//                     console.log(sitePlanName[i]);
//                     console.log(DBPlanName[i]);
//                 }
//                 expect(sitePlanName[i]).toMatch(DBPlanName[i]);


//                 // Price Column
//                 sitePrice[i] = sitePrice[i].replace(/$/g, '')
//                 if (sitePrice[i] != DBPrice[i]) {
//                     console.log(sitePrice[i]);
//                     console.log(DBPrice[i]);
//                 }
//                 expect(sitePrice[i]).toMatch(DBPrice[i]);


//                 //  Created On Column
//                 if (siteCreatedOn[i] != DBCreatedOn[i]) {
//                     console.log(siteCreatedOn[i]);
//                     console.log(DBCreatedOn[i]);
//                 }
//                 expect(siteCreatedOn[i]).toMatch(DBCreatedOn[i]);


//                 //  Product Type
//                 if (siteProductType[i] != DBProductType[i]) {
//                     console.log(siteProductType[i]);
//                     console.log(DBProductType[i]);
//                 }
//                 expect(siteProductType[i]).toMatch(DBProductType[i]);


//                 //  Provision Type
//                 if (siteProvisionType[i] != DBProvisionType[i]) {
//                     console.log(siteProvisionType[i]);
//                     console.log(DBProvisionType[i]);
//                 }
//                 expect(siteProvisionType[i]).toMatch(DBProvisionType[i]);

//                 //  Support Type
//                 if (siteSupportType[i] != DBSupportType[i]) {
//                     console.log(siteSupportType[i]);
//                     console.log(DBSupportType[i]);
//                 }
//                 expect(siteSupportType[i]).toMatch(DBSupportType[i]);

//                 //  Created By column
//                 if (siteCreatedBy[i] != DBCreatedBy[i]) {
//                     console.log(siteCreatedBy[i]);
//                     console.log(DBCreatedBy[i]);

//                 }
//                 expect(siteCreatedBy[i]).toMatch(DBCreatedBy[i]);



//                 //  Tenant Id Column
//                 if (siteTenantId[i] != DBTenantId[i]) {
//                     console.log(siteTenantId[i]);
//                     console.log(DBTenantId[i]);
//                 }
//                 expect(siteTenantId[i]).toMatch(DBTenantId[i]);


//             }

//         });



//         test('TC_Verify_All_data_Migrated_IntertalTenant_from_Database', async () => {

//             const { browser, page, moreLocators, filter, table, functions, pagination } = await defaultBrowser();

//             let startDate: Date = new Date();
//             startDate.setDate(startDate.getDate() - 29)
//             let EndDate: Date = new Date()
//             EndDate.getDate()

//             console.log(`${await DBDateFormat(startDate)} '00:00:00' ${await DBDateFormat(EndDate)} '23:59:59'`)

//             const data = await getData(`${await DBDateFormat(startDate)} 00:00:00`, `${await DBDateFormat(EndDate)} 23:59:59`, '', '', '', '', '', '', '', '', '1');   // ✅ array
//             if (!data) {
//                 return;
//             }



//             let NoOfData: number = 0;


//             const DBCustomerName = data.map(item => item.CustomerName);
//             const DBEmail = data.map(item => item.Email);
//             const DBTenantName = data.map(item => item.TenantName);
//             const DBKnownCompany = data.map(item => item.KnownCompany);
//             const DBStatus = data.map(item => item.Status);
//             const DBPlanName = data.map(item => item.SubscriptionPlanName);
//             const DBPlanInterval = data.map(item => item.PaymentInterval);
//             let DBPrice = data.map(item => item.Price);
//             DBPrice = DBPrice.map(v => `$${v.toFixed(2)}`);
//             const DBCreatedOn = data.map(item => item.CreatedOn);
//             const DBProductType = data.map(item => item.ProductType);
//             const DBProvisionType = data.map(item => item.ProvisionType);
//             const DBSupportType = data.map(item => item.ServiceType);
//             const DBCreatedBy = data.map(item => item.CreatedUserName);
//             let DBTenantId = data.map(item => item.TenantId);
//             DBTenantId = DBTenantId.map(item => item.toLowerCase());

//             const siteCustomerName: string[] = [];
//             const siteTenantName: string[] = [];
//             const siteKnownCompany: string[] = [];
//             const siteStatus: string[] = [];
//             const sitePlanName: string[] = [];
//             const sitePrice: string[] = [];
//             const siteCreatedOn: string[] = [];
//             const siteProductType: string[] = [];
//             const siteProvisionType: string[] = [];
//             const siteSupportType: string[] = [];
//             const siteCreatedBy: string[] = [];
//             const siteTenantId: string[] = [];

//             await page.goto(site.Dev_BoldBI_TenantDetail), { waitUntil: 'load' }
//             await page.locator('.body-section').nth(0).waitFor({ state: 'visible' });;
//             await filter.setCustomRange(`${await siteDateFormat(startDate)} - ${await siteDateFormat(EndDate)}`)
//             await filter.filterBtn.nth(0).click();
//             await page.waitForTimeout(300);
//             await filter.showInternalTenant.nth(0).click();
//             await page.waitForTimeout(300);
//             await filter.closeMoreFilterDialog.nth(0).click();

//             await functions.SiteDataInArray(siteCustomerName, siteTenantName, siteKnownCompany, siteStatus, sitePlanName,
//                 sitePrice, siteCreatedOn, siteProductType, siteProvisionType, siteSupportType, siteCreatedBy, siteTenantId)





//             for (let i = 0; i < siteCustomerName.length; i++) {


//                 // Customer Name Column
//                 siteCustomerName[i] = siteCustomerName[i].replace(/\n/g, '').replace(/\s+/g, '').replace(/\(/, '(');;
//                 DBCustomerName[i] = (`${DBCustomerName[i]}(${DBEmail[i]})`).replace(/\s+/g, '').replace(/\(/, '(');;

//                 if (siteCustomerName[i] != DBCustomerName[i]) {
//                     console.log(siteCustomerName[i])
//                     console.log(DBCustomerName[i])
//                 }

//                 expect(siteCustomerName[i]).toBe(DBCustomerName[i]);


//                 //  Tenant Name
//                 if (siteTenantName[i] != DBTenantName[i]) {
//                     console.log(siteTenantName[i])
//                     console.log(DBTenantName[i])
//                 }

//                 expect(siteTenantName[i]).toMatch(DBTenantName[i]);

//                 //  Known Company
//                 if (siteKnownCompany[i] != DBKnownCompany[i]) {
//                     console.log(siteKnownCompany[i])
//                     console.log(DBKnownCompany[i])
//                 }
//                 expect(siteKnownCompany[i]).toMatch(DBKnownCompany[i]);


//                 //  Status Column
//                 if (siteStatus[i] != DBStatus[i]) {
//                     console.log(siteStatus[i]);
//                     console.log(DBStatus[i]);
//                 }
//                 expect(siteStatus[i]).toMatch(DBStatus[i]);


//                 //  Plan Name Column
//                 sitePlanName[i] = sitePlanName[i].replace(/\n/g, '').replace(/\s+/g, '').replace(/\(/, '(');
//                 DBPlanName[i] = (`${DBPlanName[i]}(${DBPlanInterval[i]})`).replace(/\s+/g, '').replace(/\(/, '(');;
//                 if (sitePlanName[i] != sitePlanName[i]) {
//                     console.log(sitePlanName[i]);
//                     console.log(DBPlanName[i]);
//                 }
//                 expect(sitePlanName[i]).toMatch(DBPlanName[i]);


//                 // Price Column
//                 sitePrice[i] = sitePrice[i].replace(/$/g, '')
//                 if (sitePrice[i] != DBPrice[i]) {
//                     console.log(sitePrice[i]);
//                     console.log(DBPrice[i]);
//                 }
//                 expect(sitePrice[i]).toMatch(DBPrice[i]);


//                 //  Created On Column
//                 if (siteCreatedOn[i] != DBCreatedOn[i]) {
//                     console.log(siteCreatedOn[i]);
//                     console.log(DBCreatedOn[i]);
//                 }
//                 expect(siteCreatedOn[i]).toMatch(DBCreatedOn[i]);


//                 //  Product Type
//                 if (siteProductType[i] != DBProductType[i]) {
//                     console.log(siteProductType[i]);
//                     console.log(DBProductType[i]);
//                 }
//                 expect(siteProductType[i]).toMatch(DBProductType[i]);


//                 //  Provision Type
//                 if (siteProvisionType[i] != DBProvisionType[i]) {
//                     console.log(siteProvisionType[i]);
//                     console.log(DBProvisionType[i]);
//                 }
//                 expect(siteProvisionType[i]).toMatch(DBProvisionType[i]);

//                 //  Support Type
//                 if (siteSupportType[i] != DBSupportType[i]) {
//                     console.log(siteSupportType[i]);
//                     console.log(DBSupportType[i]);
//                 }
//                 expect(siteSupportType[i]).toMatch(DBSupportType[i]);

//                 //  Created By column
//                 if (siteCreatedBy[i] != DBCreatedBy[i]) {
//                     console.log(siteCreatedBy[i]);
//                     console.log(DBCreatedBy[i]);

//                 }
//                 expect(siteCreatedBy[i]).toMatch(DBCreatedBy[i]);



//                 //  Tenant Id Column
//                 if (siteTenantId[i] != DBTenantId[i]) {
//                     console.log(siteTenantId[i]);
//                     console.log(DBTenantId[i]);
//                 }
//                 expect(siteTenantId[i]).toMatch(DBTenantId[i]);


//             }

//         });



//     })

//     test.describe('Dropdown Filter', () => {


//         test('TC_Verify_Product_Type_Filter_Using_DataBase', async () => {


//             const { browser, page, moreLocators, filter, table, functions, pagination } = await defaultBrowser();
//             await page.goto(site.Dev_BoldBI_TenantDetail), { waitUntil: 'load' }
//             await page.locator('.body-section').nth(0).waitFor({ state: 'visible' });
//             await page.waitForTimeout(2000);
//             let siteFilterOptions: string[] = [];
//             await filter.filterBtn.click()
//             await filter.OpenDropdown.nth(0).click();
//             await page.waitForTimeout(1000);
//             await page.locator('//*[@id="morefilters-dialog_dialog-content"]/div/div[2]/div/div/span[5]').nth(0).click();
//             await page.waitForTimeout(2000);
//             const dropDownOptionArray = await page.locator('.e-popup-open').nth(1).innerText();
//             siteFilterOptions = dropDownOptionArray.split("\n").map(x => x.trim());
//             await filter.closeMoreFilterDialog.click()
//             const DBFilterOption: string[] = ['1', '2']
//             const nthFilter = 0;


//             let startDate: Date = new Date();
//             startDate.setDate(startDate.getDate() - 29)
//             let EndDate: Date = new Date()
//             EndDate.getDate()



//             for (let i = 0; i < DBFilterOption.length; i++) {


//                 let data = await getData(`${await DBDateFormat(startDate)} 00:00:00`, `${await DBDateFormat(EndDate)} 23:59:59`, '', '', DBFilterOption[i], '', '', '', '', '', '');   // ✅ array
//                 if (!data) {
//                     return;
//                 }

//                 let NoOfData: number = 0;

//                 const DBCustomerName = data.map(item => item.CustomerName);
//                 const DBEmail = data.map(item => item.Email);
//                 const DBTenantName = data.map(item => item.TenantName);
//                 const DBKnownCompany = data.map(item => item.KnownCompany);
//                 const DBStatus = data.map(item => item.Status);
//                 const DBPlanName = data.map(item => item.SubscriptionPlanName);
//                 const DBPlanInterval = data.map(item => item.PaymentInterval);
//                 let DBPrice = data.map(item => item.Price);
//                 DBPrice = DBPrice.map(v => `$${v.toFixed(2)}`);
//                 const DBCreatedOn = data.map(item => item.CreatedOn);
//                 const DBProductType = data.map(item => item.ProductType);
//                 const DBProvisionType = data.map(item => item.ProvisionType);
//                 const DBSupportType = data.map(item => item.ServiceType);
//                 const DBCreatedBy = data.map(item => item.CreatedUserName);
//                 let DBTenantId = data.map(item => item.TenantId);
//                 DBTenantId = DBTenantId.map(item => item.toLowerCase());

//                 const siteCustomerName: string[] = []
//                 const siteTenantName: string[] = []
//                 const siteKnownCompany: string[] = []
//                 const siteStatus: string[] = []
//                 const sitePlanName: string[] = []
//                 const sitePrice: string[] = []
//                 const siteCreatedOn: string[] = []
//                 const siteProductType: string[] = []
//                 const siteProvisionType: string[] = []
//                 const siteSupportType: string[] = []
//                 const siteCreatedBy: string[] = []
//                 const siteTenantId: string[] = []


//                 // await filter.setCustomRange(`${await siteDateFormat(startDate)} - ${await siteDateFormat(EndDate)}`)

//                 await filter.filterBtn.click();
//                 await page.waitForTimeout(2000);
//                 await filter.FilterPlaceholders.nth(nthFilter).hover()
//                 const ClearFilter = filter.clearFilter.nth(nthFilter);
//                 if (await ClearFilter.isVisible()) {
//                     await ClearFilter.click();
//                 }
//                 await page.waitForTimeout(3000)
//                 await filter.OpenDropdown.nth(nthFilter).click();
//                 await filter.dialogBox.nth(1).getByText(siteFilterOptions[i + 1], { exact: true }).nth(0).click();
//                 await page.waitForTimeout(2000);
//                 filter.closeMoreFilterDialog.click();
//                 await page.waitForTimeout(2000);


//                 await functions.SiteDataInArray(siteCustomerName, siteTenantName, siteKnownCompany, siteStatus, sitePlanName,
//                     sitePrice, siteCreatedOn, siteProductType, siteProvisionType, siteSupportType, siteCreatedBy, siteTenantId)



//                 for (let i = 0; i < siteCustomerName.length; i++) {


//                     // Customer Name Column
//                     siteCustomerName[i] = siteCustomerName[i].replace(/\n/g, '').replace(/\s+/g, '').replace(/\(/, '(');;
//                     DBCustomerName[i] = (`${DBCustomerName[i]}(${DBEmail[i]})`).replace(/\s+/g, '').replace(/\(/, '(');;

//                     if (siteCustomerName[i] != DBCustomerName[i]) {
//                         console.log(siteCustomerName[i])
//                         console.log(DBCustomerName[i])
//                     }

//                     expect(siteCustomerName[i]).toBe(DBCustomerName[i]);


//                     //  Tenant Name
//                     if (siteTenantName[i] != DBTenantName[i]) {
//                         console.log(siteTenantName[i])
//                         console.log(DBTenantName[i])
//                     }

//                     expect(siteTenantName[i]).toMatch(DBTenantName[i]);

//                     //  Known Company
//                     if (siteKnownCompany[i] != DBKnownCompany[i]) {
//                         console.log(siteKnownCompany[i])
//                         console.log(DBKnownCompany[i])
//                     }
//                     expect(siteKnownCompany[i]).toMatch(DBKnownCompany[i]);


//                     //  Status Column
//                     if (siteStatus[i] != DBStatus[i]) {
//                         console.log(siteStatus[i]);
//                         console.log(DBStatus[i]);
//                     }
//                     expect(siteStatus[i]).toMatch(DBStatus[i]);


//                     //  Plan Name Column
//                     sitePlanName[i] = sitePlanName[i].replace(/\n/g, '').replace(/\s+/g, '').replace(/\(/, '(');
//                     DBPlanName[i] = (`${DBPlanName[i]}(${DBPlanInterval[i]})`).replace(/\s+/g, '').replace(/\(/, '(');;
//                     if (sitePlanName[i] != sitePlanName[i]) {
//                         console.log(sitePlanName[i]);
//                         console.log(DBPlanName[i]);
//                     }
//                     expect(sitePlanName[i]).toMatch(DBPlanName[i]);


//                     // Price Column
//                     sitePrice[i] = sitePrice[i].replace(/$/g, '')
//                     if (sitePrice[i] != DBPrice[i]) {
//                         console.log(sitePrice[i]);
//                         console.log(DBPrice[i]);
//                     }
//                     expect(sitePrice[i]).toMatch(DBPrice[i]);


//                     //  Created On Column
//                     if (siteCreatedOn[i] != DBCreatedOn[i]) {
//                         console.log(siteCreatedOn[i]);
//                         console.log(DBCreatedOn[i]);
//                     }
//                     expect(siteCreatedOn[i]).toMatch(DBCreatedOn[i]);


//                     //  Product Type
//                     if (siteProductType[i] != DBProductType[i]) {
//                         console.log(siteProductType[i]);
//                         console.log(DBProductType[i]);
//                     }
//                     expect(siteProductType[i]).toMatch(DBProductType[i]);


//                     //  Provision Type
//                     if (siteProvisionType[i] != DBProvisionType[i]) {
//                         console.log(siteProvisionType[i]);
//                         console.log(DBProvisionType[i]);
//                     }
//                     expect(siteProvisionType[i]).toMatch(DBProvisionType[i]);

//                     //  Support Type
//                     if (siteSupportType[i] != DBSupportType[i]) {
//                         console.log(siteSupportType[i]);
//                         console.log(DBSupportType[i]);
//                     }
//                     expect(siteSupportType[i]).toMatch(DBSupportType[i]);

//                     //  Created By column
//                     if (siteCreatedBy[i] != DBCreatedBy[i]) {
//                         console.log(siteCreatedBy[i]);
//                         console.log(DBCreatedBy[i]);

//                     }
//                     expect(siteCreatedBy[i]).toMatch(DBCreatedBy[i]);



//                     //  Tenant Id Column
//                     if (siteTenantId[i] != DBTenantId[i]) {
//                         console.log(siteTenantId[i]);
//                         console.log(DBTenantId[i]);
//                     }
//                     expect(siteTenantId[i]).toMatch(DBTenantId[i]);


//                 }

//                 await pagination.FirstPageBtn.click();

//             }

//         });


//         test('TC_Verify_Provisional_Filter_Using_DataBase', async () => {


//             const { browser, page, moreLocators, filter, table, functions, pagination } = await defaultBrowser();
//             const Testtime = test.setTimeout(10000000);

//             await page.goto(site.Dev_BoldBI_TenantDetail), { waitUntil: 'load' }
//             await page.locator('.body-section').nth(0).waitFor({ state: 'visible' });
//             await page.waitForTimeout(2000);
//             let siteFilterOptions: string[] = [];

//             await filter.filterBtn.click()
//             await page.waitForTimeout(1000);
//             await filter.OpenDropdown.nth(1).click();
//             await page.waitForTimeout(2000);
//             const dropDownOptionArray = await page.locator('.e-popup-open').nth(1).innerText();
//             siteFilterOptions = dropDownOptionArray.split("\n").map(x => x.trim());
//             await filter.closeMoreFilterDialog.click()
//             const DBFilterOption: string[] = ['1', '2', '3']
//             const nthFilter = 1;

//             let startDate: Date = new Date();
//             startDate.setDate(startDate.getDate() - 29)
//             let EndDate: Date = new Date()
//             EndDate.getDate()


//             for (let i = 0; i < siteFilterOptions.length; i++) {

//                 if (siteFilterOptions[i] == 'Select All') {
//                     i++
//                 }


//                 let data = await getData(`${await DBDateFormat(startDate)} 00:00:00`, `${await DBDateFormat(EndDate)} 23:59:59`, '', '', '1,2', '', '', '', '', DBFilterOption[i], '');   // ✅ array
//                 if (!data) {
//                     return;
//                 }

//                 let NoOfData: number = 0;

//                 const DBCustomerName = data.map(item => item.CustomerName);
//                 const DBEmail = data.map(item => item.Email);
//                 const DBTenantName = data.map(item => item.TenantName);
//                 const DBKnownCompany = data.map(item => item.KnownCompany);
//                 const DBStatus = data.map(item => item.Status);
//                 const DBPlanName = data.map(item => item.SubscriptionPlanName);
//                 const DBPlanInterval = data.map(item => item.PaymentInterval);
//                 let DBPrice = data.map(item => item.Price);
//                 DBPrice = DBPrice.map(v => `$${v.toFixed(2)}`);
//                 const DBCreatedOn = data.map(item => item.CreatedOn);
//                 const DBProductType = data.map(item => item.ProductType);
//                 const DBProvisionType = data.map(item => item.ProvisionType);
//                 const DBSupportType = data.map(item => item.ServiceType);
//                 const DBCreatedBy = data.map(item => item.CreatedUserName);
//                 let DBTenantId = data.map(item => item.TenantId);
//                 DBTenantId = DBTenantId.map(item => item.toLowerCase());

//                 const siteCustomerName: string[] = []
//                 const siteTenantName: string[] = []
//                 const siteKnownCompany: string[] = []
//                 const siteStatus: string[] = []
//                 const sitePlanName: string[] = []
//                 const sitePrice: string[] = []
//                 const siteCreatedOn: string[] = []
//                 const siteProductType: string[] = []
//                 const siteProvisionType: string[] = []
//                 const siteSupportType: string[] = []
//                 const siteCreatedBy: string[] = []
//                 const siteTenantId: string[] = []


//                 // await filter.setCustomRange(`${await siteDateFormat(startDate)} - ${await siteDateFormat(EndDate)}`)

//                 await filter.filterBtn.click();
//                 await page.waitForTimeout(2000);
//                 await filter.FilterPlaceholders.nth(nthFilter).hover()
//                 const ClearFilter = filter.clearFilter.nth(nthFilter);
//                 if (await ClearFilter.isVisible()) {
//                     await ClearFilter.click();
//                 }
//                 await page.waitForTimeout(3000)
//                 await filter.OpenDropdown.nth(nthFilter).click();
//                 await filter.dialogBox.nth(1).getByText(siteFilterOptions[i], { exact: true }).nth(0).click();
//                 await page.waitForTimeout(2000);
//                 filter.closeMoreFilterDialog.click();
//                 await page.waitForTimeout(5000);



//                 if (await page.getByText('No records to display').nth(0).isVisible() != true) {
//                     await functions.SiteDataInArray(siteCustomerName, siteTenantName, siteKnownCompany, siteStatus, sitePlanName,
//                         sitePrice, siteCreatedOn, siteProductType, siteProvisionType, siteSupportType, siteCreatedBy, siteTenantId)



//                     for (let i = 0; i < siteCustomerName.length; i++) {


//                         // Customer Name Column
//                         siteCustomerName[i] = siteCustomerName[i].replace(/\n/g, '').replace(/\s+/g, '').replace(/\(/, '(');;
//                         DBCustomerName[i] = (`${DBCustomerName[i]}(${DBEmail[i]})`).replace(/\s+/g, '').replace(/\(/, '(');;

//                         if (siteCustomerName[i] != DBCustomerName[i]) {
//                             console.log(siteCustomerName[i])
//                             console.log(DBCustomerName[i])
//                         }

//                         expect(siteCustomerName[i]).toBe(DBCustomerName[i]);


//                         //  Tenant Name
//                         if (siteTenantName[i] != DBTenantName[i]) {
//                             console.log(siteTenantName[i])
//                             console.log(DBTenantName[i])
//                         }

//                         expect(siteTenantName[i]).toMatch(DBTenantName[i]);

//                         //  Known Company
//                         if (siteKnownCompany[i] != DBKnownCompany[i]) {
//                             console.log(siteKnownCompany[i])
//                             console.log(DBKnownCompany[i])
//                         }
//                         expect(siteKnownCompany[i]).toMatch(DBKnownCompany[i]);


//                         //  Status Column
//                         if (siteStatus[i] != DBStatus[i]) {
//                             console.log(siteStatus[i]);
//                             console.log(DBStatus[i]);
//                         }
//                         expect(siteStatus[i]).toMatch(DBStatus[i]);


//                         //  Plan Name Column
//                         sitePlanName[i] = sitePlanName[i].replace(/\n/g, '').replace(/\s+/g, '').replace(/\(/, '(');
//                         DBPlanName[i] = (`${DBPlanName[i]}(${DBPlanInterval[i]})`).replace(/\s+/g, '').replace(/\(/, '(');;
//                         if (sitePlanName[i] != sitePlanName[i]) {
//                             console.log(sitePlanName[i]);
//                             console.log(DBPlanName[i]);
//                         }
//                         expect(sitePlanName[i]).toMatch(DBPlanName[i]);


//                         // Price Column
//                         sitePrice[i] = sitePrice[i].replace(/$/g, '')
//                         if (sitePrice[i] != DBPrice[i]) {
//                             console.log(sitePrice[i]);
//                             console.log(DBPrice[i]);
//                         }
//                         expect(sitePrice[i]).toMatch(DBPrice[i]);


//                         //  Created On Column
//                         if (siteCreatedOn[i] != DBCreatedOn[i]) {
//                             console.log(siteCreatedOn[i]);
//                             console.log(DBCreatedOn[i]);
//                         }
//                         expect(siteCreatedOn[i]).toMatch(DBCreatedOn[i]);


//                         //  Product Type
//                         if (siteProductType[i] != DBProductType[i]) {
//                             console.log(siteProductType[i]);
//                             console.log(DBProductType[i]);
//                         }
//                         expect(siteProductType[i]).toMatch(DBProductType[i]);


//                         //  Provision Type
//                         if (siteProvisionType[i] != DBProvisionType[i]) {
//                             console.log(siteProvisionType[i]);
//                             console.log(DBProvisionType[i]);
//                         }
//                         expect(siteProvisionType[i]).toMatch(DBProvisionType[i]);

//                         //  Support Type
//                         if (siteSupportType[i] != DBSupportType[i]) {
//                             console.log(siteSupportType[i]);
//                             console.log(DBSupportType[i]);
//                         }
//                         expect(siteSupportType[i]).toMatch(DBSupportType[i]);

//                         //  Created By column
//                         if (siteCreatedBy[i] != DBCreatedBy[i]) {
//                             console.log(siteCreatedBy[i]);
//                             console.log(DBCreatedBy[i]);

//                         }
//                         expect(siteCreatedBy[i]).toMatch(DBCreatedBy[i]);



//                         //  Tenant Id Column
//                         if (siteTenantId[i] != DBTenantId[i]) {
//                             console.log(siteTenantId[i]);
//                             console.log(DBTenantId[i]);
//                         }
//                         expect(siteTenantId[i]).toMatch(DBTenantId[i]);


//                     }

//                     await pagination.FirstPageBtn.click();
//                 }

//             }

//         });


//         test('TC_Verify_Plan_Filter_Using_DataBase', async () => {


//             const { browser, page, moreLocators, filter, table, functions, pagination } = await defaultBrowser();
//             const Testtime = test.setTimeout(10000000);

//             await page.goto(site.Dev_BoldBI_TenantDetail), { waitUntil: 'load' }
//             await page.locator('.body-section').nth(0).waitFor({ state: 'visible' });
//             await page.waitForTimeout(2000);
//             let siteFilterOptions: string[] = [];

//             await filter.filterBtn.click()
//             await page.waitForTimeout(1000);
//             await filter.OpenDropdown.nth(2).click();
//             await page.waitForTimeout(2000);
//             const dropDownOptionArray = await page.locator('.e-popup-open').nth(1).innerText();
//             siteFilterOptions = dropDownOptionArray.split("\n").map(x => x.trim());
//             await filter.closeMoreFilterDialog.click()
//             const DBFilterOption: string[] = []
//             const nthFilter = 2;

//             let startDate: Date = new Date();
//             startDate.setDate(startDate.getDate() - 29)
//             let EndDate: Date = new Date()
//             EndDate.getDate()



//             for (let i = 0; i < siteFilterOptions.length; i++) {


//                 if (siteFilterOptions[i] == 'Active' || siteFilterOptions[i] == 'Archived' || siteFilterOptions[i] == 'Select All') {
//                     i++
//                 }
//                 if (siteFilterOptions[i] == 'Active' || siteFilterOptions[i] == 'Archived' || siteFilterOptions[i] == 'Select All') {
//                     i++
//                 }
//                 if (siteFilterOptions[i] == 'Active' || siteFilterOptions[i] == 'Archived' || siteFilterOptions[i] == 'Select All') {
//                     i++
//                 }


//                 let data = await getData(`${await DBDateFormat(startDate)} 00:00:00`, `${await DBDateFormat(EndDate)} 23:59:59`, '', '', '1,2', siteFilterOptions[i], '', '', '', '', '');   // ✅ array
//                 if (!data) {
//                     return;
//                 }

//                 let NoOfData: number = 0;

//                 const DBCustomerName = data.map(item => item.CustomerName);
//                 const DBEmail = data.map(item => item.Email);
//                 const DBTenantName = data.map(item => item.TenantName);
//                 const DBKnownCompany = data.map(item => item.KnownCompany);
//                 const DBStatus = data.map(item => item.Status);
//                 const DBPlanName = data.map(item => item.SubscriptionPlanName);
//                 const DBPlanInterval = data.map(item => item.PaymentInterval);
//                 let DBPrice = data.map(item => item.Price);
//                 DBPrice = DBPrice.map(v => `$${v.toFixed(2)}`);
//                 const DBCreatedOn = data.map(item => item.CreatedOn);
//                 const DBProductType = data.map(item => item.ProductType);
//                 const DBProvisionType = data.map(item => item.ProvisionType);
//                 const DBSupportType = data.map(item => item.ServiceType);
//                 const DBCreatedBy = data.map(item => item.CreatedUserName);
//                 let DBTenantId = data.map(item => item.TenantId);
//                 DBTenantId = DBTenantId.map(item => item.toLowerCase());

//                 const siteCustomerName: string[] = []
//                 const siteTenantName: string[] = []
//                 const siteKnownCompany: string[] = []
//                 const siteStatus: string[] = []
//                 const sitePlanName: string[] = []
//                 const sitePrice: string[] = []
//                 const siteCreatedOn: string[] = []
//                 const siteProductType: string[] = []
//                 const siteProvisionType: string[] = []
//                 const siteSupportType: string[] = []
//                 const siteCreatedBy: string[] = []
//                 const siteTenantId: string[] = []


//                 // await filter.setCustomRange(`${await siteDateFormat(startDate)} - ${await siteDateFormat(EndDate)}`)

//                 await filter.filterBtn.click();
//                 await page.waitForTimeout(2000);
//                 await filter.FilterPlaceholders.nth(nthFilter).hover()
//                 const ClearFilter = filter.clearFilter.nth(nthFilter);
//                 if (await ClearFilter.isVisible()) {
//                     await ClearFilter.click();
//                 }
//                 await page.waitForTimeout(3000)
//                 await filter.OpenDropdown.nth(nthFilter).click();
//                 await filter.dialogBox.nth(1).getByText(siteFilterOptions[i], { exact: true }).nth(0).click();
//                 await page.waitForTimeout(2000);
//                 filter.closeMoreFilterDialog.click();
//                 await page.waitForTimeout(5000);



//                 if (await page.getByText('No records to display').nth(0).isVisible() != true) {
//                     await functions.SiteDataInArray(siteCustomerName, siteTenantName, siteKnownCompany, siteStatus, sitePlanName,
//                         sitePrice, siteCreatedOn, siteProductType, siteProvisionType, siteSupportType, siteCreatedBy, siteTenantId)






//                     for (let i = 0; i < siteCustomerName.length; i++) {


//                         // Customer Name Column
//                         siteCustomerName[i] = siteCustomerName[i].replace(/\n/g, '').replace(/\s+/g, '').replace(/\(/, '(');;
//                         DBCustomerName[i] = (`${DBCustomerName[i]}(${DBEmail[i]})`).replace(/\s+/g, '').replace(/\(/, '(');;

//                         if (siteCustomerName[i] != DBCustomerName[i]) {
//                             console.log(siteCustomerName[i])
//                             console.log(DBCustomerName[i])
//                         }

//                         expect(siteCustomerName[i]).toBe(DBCustomerName[i]);


//                         //  Tenant Name
//                         if (siteTenantName[i] != DBTenantName[i]) {
//                             console.log(siteTenantName[i])
//                             console.log(DBTenantName[i])
//                         }

//                         expect(siteTenantName[i]).toMatch(DBTenantName[i]);

//                         //  Known Company
//                         if (siteKnownCompany[i] != DBKnownCompany[i]) {
//                             console.log(siteKnownCompany[i])
//                             console.log(DBKnownCompany[i])
//                         }
//                         expect(siteKnownCompany[i]).toMatch(DBKnownCompany[i]);


//                         //  Status Column
//                         if (siteStatus[i] != DBStatus[i]) {
//                             console.log(siteStatus[i]);
//                             console.log(DBStatus[i]);
//                         }
//                         expect(siteStatus[i]).toMatch(DBStatus[i]);


//                         //  Plan Name Column
//                         sitePlanName[i] = sitePlanName[i].replace(/\n/g, '').replace(/\s+/g, '').replace(/\(/, '(');
//                         DBPlanName[i] = (`${DBPlanName[i]}(${DBPlanInterval[i]})`).replace(/\s+/g, '').replace(/\(/, '(');;
//                         if (sitePlanName[i] != sitePlanName[i]) {
//                             console.log(sitePlanName[i]);
//                             console.log(DBPlanName[i]);
//                         }
//                         expect(sitePlanName[i]).toMatch(DBPlanName[i]);


//                         // Price Column
//                         sitePrice[i] = sitePrice[i].replace(/$/g, '')
//                         if (sitePrice[i] != DBPrice[i]) {
//                             console.log(sitePrice[i]);
//                             console.log(DBPrice[i]);
//                         }
//                         expect(sitePrice[i]).toMatch(DBPrice[i]);


//                         //  Created On Column
//                         if (siteCreatedOn[i] != DBCreatedOn[i]) {
//                             console.log(siteCreatedOn[i]);
//                             console.log(DBCreatedOn[i]);
//                         }
//                         expect(siteCreatedOn[i]).toMatch(DBCreatedOn[i]);


//                         //  Product Type
//                         if (siteProductType[i] != DBProductType[i]) {
//                             console.log(siteProductType[i]);
//                             console.log(DBProductType[i]);
//                         }
//                         expect(siteProductType[i]).toMatch(DBProductType[i]);


//                         //  Provision Type
//                         if (siteProvisionType[i] != DBProvisionType[i]) {
//                             console.log(siteProvisionType[i]);
//                             console.log(DBProvisionType[i]);
//                         }
//                         expect(siteProvisionType[i]).toMatch(DBProvisionType[i]);

//                         //  Support Type
//                         if (siteSupportType[i] != DBSupportType[i]) {
//                             console.log(siteSupportType[i]);
//                             console.log(DBSupportType[i]);
//                         }
//                         expect(siteSupportType[i]).toMatch(DBSupportType[i]);

//                         //  Created By column
//                         if (siteCreatedBy[i] != DBCreatedBy[i]) {
//                             console.log(siteCreatedBy[i]);
//                             console.log(DBCreatedBy[i]);

//                         }
//                         expect(siteCreatedBy[i]).toMatch(DBCreatedBy[i]);



//                         //  Tenant Id Column
//                         if (siteTenantId[i] != DBTenantId[i]) {
//                             console.log(siteTenantId[i]);
//                             console.log(DBTenantId[i]);
//                         }
//                         expect(siteTenantId[i]).toMatch(DBTenantId[i]);


//                     }

//                     await pagination.FirstPageBtn.click();
//                 }

//             }

//         });


//         test('TC_Verify_Payment_Interval_Filter_Using_DataBase', async () => {


//             const { browser, page, moreLocators, filter, table, functions, pagination } = await defaultBrowser();
//             const Testtime = test.setTimeout(10000000);

//             await page.goto(site.Dev_BoldBI_TenantDetail), { waitUntil: 'load' }
//             await page.locator('.body-section').nth(0).waitFor({ state: 'visible' });
//             await page.waitForTimeout(2000);
//             let siteFilterOptions: string[] = [];

//             await filter.filterBtn.click()
//             await page.waitForTimeout(1000);
//             await filter.OpenDropdown.nth(3).click();
//             await page.waitForTimeout(2000);
//             const dropDownOptionArray = await page.locator('.e-popup-open').nth(1).innerText();
//             siteFilterOptions = dropDownOptionArray.split("\n").map(x => x.trim());
//             await filter.closeMoreFilterDialog.click()
//             const DBFilterOption: string[] = ['', '1', '4', '3', '2']
//             const nthFilter = 3;

//             let startDate: Date = new Date();
//             startDate.setDate(startDate.getDate() - 29)
//             let EndDate: Date = new Date()
//             EndDate.getDate()


//             for (let i = 0; i < siteFilterOptions.length; i++) {

//                 if (siteFilterOptions[i] == 'Select All') {
//                     i++
//                 }

//                 let data = await getData(`${await DBDateFormat(startDate)} 00:00:00`, `${await DBDateFormat(EndDate)} 23:59:59`, '', '', '1,2', '', '', '', DBFilterOption[i], '', '');   // ✅ array
//                 if (!data) {
//                     return;
//                 }

//                 let NoOfData: number = 0;

//                 const DBCustomerName = data.map(item => item.CustomerName);
//                 const DBEmail = data.map(item => item.Email);
//                 const DBTenantName = data.map(item => item.TenantName);
//                 const DBKnownCompany = data.map(item => item.KnownCompany);
//                 const DBStatus = data.map(item => item.Status);
//                 const DBPlanName = data.map(item => item.SubscriptionPlanName);
//                 const DBPlanInterval = data.map(item => item.PaymentInterval);
//                 let DBPrice = data.map(item => item.Price);
//                 DBPrice = DBPrice.map(v => `$${v.toFixed(2)}`);
//                 const DBCreatedOn = data.map(item => item.CreatedOn);
//                 const DBProductType = data.map(item => item.ProductType);
//                 const DBProvisionType = data.map(item => item.ProvisionType);
//                 const DBSupportType = data.map(item => item.ServiceType);
//                 const DBCreatedBy = data.map(item => item.CreatedUserName);
//                 let DBTenantId = data.map(item => item.TenantId);
//                 DBTenantId = DBTenantId.map(item => item.toLowerCase());


//                 const siteCustomerName: string[] = []
//                 const siteTenantName: string[] = []
//                 const siteKnownCompany: string[] = []
//                 const siteStatus: string[] = []
//                 const sitePlanName: string[] = []
//                 const sitePrice: string[] = []
//                 const siteCreatedOn: string[] = []
//                 const siteProductType: string[] = []
//                 const siteProvisionType: string[] = []
//                 const siteSupportType: string[] = []
//                 const siteCreatedBy: string[] = []
//                 const siteTenantId: string[] = []


//                 // await filter.setCustomRange(`${await siteDateFormat(startDate)} - ${await siteDateFormat(EndDate)}`)

//                 await filter.filterBtn.click();
//                 await page.waitForTimeout(2000);
//                 await filter.FilterPlaceholders.nth(nthFilter).hover()
//                 const ClearFilter = filter.clearFilter.nth(nthFilter);
//                 if (await ClearFilter.isVisible()) {
//                     await ClearFilter.click();
//                 }
//                 await page.waitForTimeout(3000)
//                 await filter.OpenDropdown.nth(nthFilter).click();
//                 await filter.dialogBox.nth(1).getByText(siteFilterOptions[i], { exact: true }).nth(0).click();
//                 await page.waitForTimeout(2000);
//                 filter.closeMoreFilterDialog.click();
//                 await page.waitForTimeout(5000);



//                 if (await page.getByText('No records to display').nth(0).isVisible() != true) {
//                     await functions.SiteDataInArray(siteCustomerName, siteTenantName, siteKnownCompany, siteStatus, sitePlanName,
//                         sitePrice, siteCreatedOn, siteProductType, siteProvisionType, siteSupportType, siteCreatedBy, siteTenantId)


// // console.log(DBFilterOption)



//                     for (let i = 0; i < siteCustomerName.length; i++) {


//                         // Customer Name Column
//                         siteCustomerName[i] = siteCustomerName[i].replace(/\n/g, '').replace(/\s+/g, '').replace(/\(/, '(');;
//                         DBCustomerName[i] = (`${DBCustomerName[i]}(${DBEmail[i]})`).replace(/\s+/g, '').replace(/\(/, '(');;

//                         if (siteCustomerName[i] != DBCustomerName[i]) {
//                             console.log(siteCustomerName[i])
//                             console.log(DBCustomerName[i])
//                         }

//                         expect(siteCustomerName[i]).toBe(DBCustomerName[i]);


//                         //  Tenant Name
//                         if (siteTenantName[i] != DBTenantName[i]) {
//                             console.log(siteTenantName[i])
//                             console.log(DBTenantName[i])
//                         }

//                         expect(siteTenantName[i]).toMatch(DBTenantName[i]);

//                         //  Known Company
//                         if (siteKnownCompany[i] != DBKnownCompany[i]) {
//                             console.log(siteKnownCompany[i])
//                             console.log(DBKnownCompany[i])
//                         }
//                         expect(siteKnownCompany[i]).toMatch(DBKnownCompany[i]);


//                         //  Status Column
//                         if (siteStatus[i] != DBStatus[i]) {
//                             console.log(siteStatus[i]);
//                             console.log(DBStatus[i]);
//                         }
//                         expect(siteStatus[i]).toMatch(DBStatus[i]);


//                         //  Plan Name Column
//                         sitePlanName[i] = sitePlanName[i].replace(/\n/g, '').replace(/\s+/g, '').replace(/\(/, '(');
//                         DBPlanName[i] = (`${DBPlanName[i]}(${DBPlanInterval[i]})`).replace(/\s+/g, '').replace(/\(/, '(');;
//                         if (sitePlanName[i] != sitePlanName[i]) {
//                             console.log(sitePlanName[i]);
//                             console.log(DBPlanName[i]);
//                         }
//                         expect(sitePlanName[i]).toMatch(DBPlanName[i]);


//                         // Price Column
//                         sitePrice[i] = sitePrice[i].replace(/$/g, '')
//                         if (sitePrice[i] != DBPrice[i]) {
//                             console.log(sitePrice[i]);
//                             console.log(DBPrice[i]);
//                         }
//                         expect(sitePrice[i]).toMatch(DBPrice[i]);


//                         //  Created On Column
//                         if (siteCreatedOn[i] != DBCreatedOn[i]) {
//                             console.log(siteCreatedOn[i]);
//                             console.log(DBCreatedOn[i]);
//                         }
//                         expect(siteCreatedOn[i]).toMatch(DBCreatedOn[i]);


//                         //  Product Type
//                         if (siteProductType[i] != DBProductType[i]) {
//                             console.log(siteProductType[i]);
//                             console.log(DBProductType[i]);
//                         }
//                         expect(siteProductType[i]).toMatch(DBProductType[i]);


//                         //  Provision Type
//                         if (siteProvisionType[i] != DBProvisionType[i]) {
//                             console.log(siteProvisionType[i]);
//                             console.log(DBProvisionType[i]);
//                         }
//                         expect(siteProvisionType[i]).toMatch(DBProvisionType[i]);

//                         //  Support Type
//                         if (siteSupportType[i] != DBSupportType[i]) {
//                             console.log(siteSupportType[i]);
//                             console.log(DBSupportType[i]);
//                         }
//                         expect(siteSupportType[i]).toMatch(DBSupportType[i]);

//                         //  Created By column
//                         if (siteCreatedBy[i] != DBCreatedBy[i]) {
//                             console.log(siteCreatedBy[i]);
//                             console.log(DBCreatedBy[i]);

//                         }
//                         expect(siteCreatedBy[i]).toMatch(DBCreatedBy[i]);



//                         //  Tenant Id Column
//                         if (siteTenantId[i] != DBTenantId[i]) {
//                             console.log(siteTenantId[i]);
//                             console.log(DBTenantId[i]);
//                         }
//                         expect(siteTenantId[i]).toMatch(DBTenantId[i]);


//                     }

//                     await pagination.FirstPageBtn.click();
//                 }

//             }

//         });


//         test('TC_Verify_Tenant_Status_Filter_Using_DataBase', async () => {


//             const { browser, page, moreLocators, filter, table, functions, pagination } = await defaultBrowser();
//             const Testtime = test.setTimeout(10000000);

//             await page.goto(site.Dev_BoldBI_TenantDetail), { waitUntil: 'load' }
//             await page.locator('.body-section').nth(0).waitFor({ state: 'visible' });
//             await page.waitForTimeout(2000);
//             let siteFilterOptions: string[] = [];

//             await filter.filterBtn.click()
//             await page.waitForTimeout(1000);
//             await filter.OpenDropdown.nth(4).click();
//             await page.waitForTimeout(2000);
//             const dropDownOptionArray = await page.locator('.e-popup-open').nth(1).innerText();
//             siteFilterOptions = dropDownOptionArray.split("\n").map(x => x.trim());
//             siteFilterOptions = siteFilterOptions.filter(item => item !== "Select All");
//             await filter.closeMoreFilterDialog.click();

//             let BoldBITenantStatus = await BoldBiTenantStatus()
//             if (!BoldBITenantStatus) {
//                 return;
//             }

//             const nthFilter = 4;

//             let startDate: Date = new Date();
//             startDate.setDate(startDate.getDate() - 29)
//             let EndDate: Date = new Date()
//             EndDate.getDate()




//             for (let i = 0; i < siteFilterOptions.length; i++) {




//                 let data = await getData(`${await DBDateFormat(startDate)} 00:00:00`, `${await DBDateFormat(EndDate)} 23:59:59`, siteFilterOptions[i], '', '1,2', '', '', '', '', '', '');   // ✅ array
//                 if (!data) {
//                     return;
//                 }
//                 let NoOfData: number = 0;

//                 const DBCustomerName = data.map(item => item.CustomerName);
//                 const DBEmail = data.map(item => item.Email);
//                 const DBTenantName = data.map(item => item.TenantName);
//                 const DBKnownCompany = data.map(item => item.KnownCompany);
//                 const DBStatus = data.map(item => item.Status);
//                 const DBPlanName = data.map(item => item.SubscriptionPlanName);
//                 const DBPlanInterval = data.map(item => item.PaymentInterval);
//                 let DBPrice = data.map(item => item.Price);
//                 DBPrice = DBPrice.map(v => `$${v.toFixed(2)}`);
//                 const DBCreatedOn = data.map(item => item.CreatedOn);
//                 const DBProductType = data.map(item => item.ProductType);
//                 const DBProvisionType = data.map(item => item.ProvisionType);
//                 const DBSupportType = data.map(item => item.ServiceType);
//                 const DBCreatedBy = data.map(item => item.CreatedUserName);
//                 let DBTenantId = data.map(item => item.TenantId);
//                 DBTenantId = DBTenantId.map(item => item.toLowerCase());



//                 const siteCustomerName: string[] = []
//                 const siteTenantName: string[] = []
//                 const siteKnownCompany: string[] = []
//                 const siteStatus: string[] = []
//                 const sitePlanName: string[] = []
//                 const sitePrice: string[] = []
//                 const siteCreatedOn: string[] = []
//                 const siteProductType: string[] = []
//                 const siteProvisionType: string[] = []
//                 const siteSupportType: string[] = []
//                 const siteCreatedBy: string[] = []
//                 const siteTenantId: string[] = []


//                 // await filter.setCustomRange(`${await siteDateFormat(startDate)} - ${await siteDateFormat(EndDate)}`)



//                 await filter.filterBtn.click();
//                 await page.waitForTimeout(2000);
//                 await filter.FilterPlaceholders.nth(nthFilter).hover()
//                 const ClearFilter = filter.clearFilter.nth(nthFilter);
//                 if (await ClearFilter.isVisible()) {
//                     await ClearFilter.click();
//                 }
//                 await page.waitForTimeout(3000)
//                 await filter.OpenDropdown.nth(nthFilter).click();
//                 await filter.dialogBox.nth(1).getByText(siteFilterOptions[i], { exact: true }).nth(0).click();
//                 await page.waitForTimeout(2000);
//                 filter.closeMoreFilterDialog.click();
//                 await page.waitForTimeout(5000);



//                 if (await page.getByText('No records to display').nth(0).isVisible() != true) {
//                     await functions.SiteDataInArray(siteCustomerName, siteTenantName, siteKnownCompany, siteStatus, sitePlanName,
//                         sitePrice, siteCreatedOn, siteProductType, siteProvisionType, siteSupportType, siteCreatedBy, siteTenantId)






//                     for (let i = 0; i < siteCustomerName.length; i++) {


//                         // Customer Name Column
//                         siteCustomerName[i] = siteCustomerName[i].replace(/\n/g, '').replace(/\s+/g, '').replace(/\(/, '(');;
//                         DBCustomerName[i] = (`${DBCustomerName[i]}(${DBEmail[i]})`).replace(/\s+/g, '').replace(/\(/, '(');;

//                         if (siteCustomerName[i] != DBCustomerName[i]) {
//                             console.log(siteCustomerName[i])
//                             console.log(DBCustomerName[i])
//                         }

//                         expect(siteCustomerName[i]).toBe(DBCustomerName[i]);


//                         //  Tenant Name
//                         if (siteTenantName[i] != DBTenantName[i]) {
//                             console.log(siteTenantName[i])
//                             console.log(DBTenantName[i])
//                         }

//                         expect(siteTenantName[i]).toMatch(DBTenantName[i]);

//                         //  Known Company
//                         if (siteKnownCompany[i] != DBKnownCompany[i]) {
//                             console.log(siteKnownCompany[i])
//                             console.log(DBKnownCompany[i])
//                         }
//                         expect(siteKnownCompany[i]).toMatch(DBKnownCompany[i]);


//                         //  Status Column
//                         if (siteStatus[i] != DBStatus[i]) {
//                             console.log(siteStatus[i]);
//                             console.log(DBStatus[i]);
//                         }
//                         expect(siteStatus[i]).toMatch(DBStatus[i]);


//                         //  Plan Name Column
//                         sitePlanName[i] = sitePlanName[i].replace(/\n/g, '').replace(/\s+/g, '').replace(/\(/, '(');
//                         DBPlanName[i] = (`${DBPlanName[i]}(${DBPlanInterval[i]})`).replace(/\s+/g, '').replace(/\(/, '(');;
//                         if (sitePlanName[i] != sitePlanName[i]) {
//                             console.log(sitePlanName[i]);
//                             console.log(DBPlanName[i]);
//                         }
//                         expect(sitePlanName[i]).toMatch(DBPlanName[i]);


//                         // Price Column
//                         sitePrice[i] = sitePrice[i].replace(/$/g, '')
//                         if (sitePrice[i] != DBPrice[i]) {
//                             console.log(sitePrice[i]);
//                             console.log(DBPrice[i]);
//                         }
//                         expect(sitePrice[i]).toMatch(DBPrice[i]);


//                         //  Created On Column
//                         if (siteCreatedOn[i] != DBCreatedOn[i]) {
//                             console.log(siteCreatedOn[i]);
//                             console.log(DBCreatedOn[i]);
//                         }
//                         expect(siteCreatedOn[i]).toMatch(DBCreatedOn[i]);


//                         //  Product Type
//                         if (siteProductType[i] != DBProductType[i]) {
//                             console.log(siteProductType[i]);
//                             console.log(DBProductType[i]);
//                         }
//                         expect(siteProductType[i]).toMatch(DBProductType[i]);


//                         //  Provision Type
//                         if (siteProvisionType[i] != DBProvisionType[i]) {
//                             console.log(siteProvisionType[i]);
//                             console.log(DBProvisionType[i]);
//                         }
//                         expect(siteProvisionType[i]).toMatch(DBProvisionType[i]);

//                         //  Support Type
//                         if (siteSupportType[i] != DBSupportType[i]) {
//                             console.log(siteSupportType[i]);
//                             console.log(DBSupportType[i]);
//                         }
//                         expect(siteSupportType[i]).toMatch(DBSupportType[i]);

//                         //  Created By column
//                         if (siteCreatedBy[i] != DBCreatedBy[i]) {
//                             console.log(siteCreatedBy[i]);
//                             console.log(DBCreatedBy[i]);

//                         }
//                         expect(siteCreatedBy[i]).toMatch(DBCreatedBy[i]);



//                         //  Tenant Id Column
//                         if (siteTenantId[i] != DBTenantId[i]) {
//                             console.log(siteTenantId[i]);
//                             console.log(DBTenantId[i]);
//                         }
//                         expect(siteTenantId[i]).toMatch(DBTenantId[i]);


//                     }

//                     await pagination.FirstPageBtn.click();
//                 }


//             }

//         });


//         test('TC_Verify_Service_Type_Filter_Using_DataBase', async () => {


//             const { browser, page, moreLocators, filter, table, functions, pagination } = await defaultBrowser();
//             const Testtime = test.setTimeout(10000000);

//             await page.goto(site.Dev_BoldBI_TenantDetail), { waitUntil: 'load' }
//             await page.locator('.body-section').nth(0).waitFor({ state: 'visible' });
//             await page.waitForTimeout(2000);
//             let siteFilterOptions: string[] = [];

//             await filter.filterBtn.click()
//             await page.waitForTimeout(1000);
//             await filter.OpenDropdown.nth(5).click();
//             await page.waitForTimeout(2000);
//             const dropDownOptionArray = await page.locator('.e-popup-open').nth(1).innerText();
//             siteFilterOptions = dropDownOptionArray.split("\n").map(x => x.trim());
//             siteFilterOptions = siteFilterOptions.filter(item => item !== "Select All");
//             const DBFilterOption: string[] = ['1', '2']
//             await filter.closeMoreFilterDialog.click();

//             let BoldBITenantStatus = await BoldBiTenantStatus()
//             if (!BoldBITenantStatus) {
//                 return;
//             }

//             const nthFilter = 5;

//             let startDate: Date = new Date();
//             startDate.setDate(startDate.getDate() - 29)
//             let EndDate: Date = new Date()
//             EndDate.getDate()




//             for (let i = 0; i < siteFilterOptions.length; i++) {




//                 let data = await getData(`${await DBDateFormat(startDate)} 00:00:00`, `${await DBDateFormat(EndDate)} 23:59:59`, '', '', '1,2', '', DBFilterOption[i], '', '', '', '');   // ✅ array
//                 if (!data) {
//                     return;
//                 }
//                 let NoOfData: number = 0;

//                 const DBCustomerName = data.map(item => item.CustomerName);
//                 const DBEmail = data.map(item => item.Email);
//                 const DBTenantName = data.map(item => item.TenantName);
//                 const DBKnownCompany = data.map(item => item.KnownCompany);
//                 const DBStatus = data.map(item => item.Status);
//                 const DBPlanName = data.map(item => item.SubscriptionPlanName);
//                 const DBPlanInterval = data.map(item => item.PaymentInterval);
//                 let DBPrice = data.map(item => item.Price);
//                 DBPrice = DBPrice.map(v => `$${v.toFixed(2)}`);
//                 const DBCreatedOn = data.map(item => item.CreatedOn);
//                 const DBProductType = data.map(item => item.ProductType);
//                 const DBProvisionType = data.map(item => item.ProvisionType);
//                 const DBSupportType = data.map(item => item.ServiceType);
//                 const DBCreatedBy = data.map(item => item.CreatedUserName);
//                 let DBTenantId = data.map(item => item.TenantId);
//                 DBTenantId = DBTenantId.map(item => item.toLowerCase());



//                 const siteCustomerName: string[] = []
//                 const siteTenantName: string[] = []
//                 const siteKnownCompany: string[] = []
//                 const siteStatus: string[] = []
//                 const sitePlanName: string[] = []
//                 const sitePrice: string[] = []
//                 const siteCreatedOn: string[] = []
//                 const siteProductType: string[] = []
//                 const siteProvisionType: string[] = []
//                 const siteSupportType: string[] = []
//                 const siteCreatedBy: string[] = []
//                 const siteTenantId: string[] = []


//                 // await filter.setCustomRange(`${await siteDateFormat(startDate)} - ${await siteDateFormat(EndDate)}`)



//                 await filter.filterBtn.click();
//                 await page.waitForTimeout(2000);
//                 await filter.FilterPlaceholders.nth(nthFilter).hover()
//                 const ClearFilter = filter.clearFilter.nth(nthFilter);
//                 if (await ClearFilter.isVisible()) {
//                     await ClearFilter.click();
//                 }
//                 await page.waitForTimeout(3000)
//                 await filter.OpenDropdown.nth(nthFilter).click();
//                 await filter.dialogBox.nth(1).getByText(siteFilterOptions[i], { exact: true }).nth(0).click();
//                 await page.waitForTimeout(2000);
//                 filter.closeMoreFilterDialog.click();
//                 await page.waitForTimeout(5000);



//                 if (await page.getByText('No records to display').nth(0).isVisible() != true) {
//                     await functions.SiteDataInArray(siteCustomerName, siteTenantName, siteKnownCompany, siteStatus, sitePlanName,
//                         sitePrice, siteCreatedOn, siteProductType, siteProvisionType, siteSupportType, siteCreatedBy, siteTenantId)






//                     for (let i = 0; i < siteCustomerName.length; i++) {


//                         // Customer Name Column
//                         siteCustomerName[i] = siteCustomerName[i].replace(/\n/g, '').replace(/\s+/g, '').replace(/\(/, '(');;
//                         DBCustomerName[i] = (`${DBCustomerName[i]}(${DBEmail[i]})`).replace(/\s+/g, '').replace(/\(/, '(');;

//                         if (siteCustomerName[i] != DBCustomerName[i]) {
//                             console.log(siteCustomerName[i])
//                             console.log(DBCustomerName[i])
//                         }

//                         expect(siteCustomerName[i]).toBe(DBCustomerName[i]);


//                         //  Tenant Name
//                         if (siteTenantName[i] != DBTenantName[i]) {
//                             console.log(siteTenantName[i])
//                             console.log(DBTenantName[i])
//                         }

//                         expect(siteTenantName[i]).toMatch(DBTenantName[i]);

//                         //  Known Company
//                         if (siteKnownCompany[i] != DBKnownCompany[i]) {
//                             console.log(siteKnownCompany[i])
//                             console.log(DBKnownCompany[i])
//                         }
//                         expect(siteKnownCompany[i]).toMatch(DBKnownCompany[i]);


//                         //  Status Column
//                         if (siteStatus[i] != DBStatus[i]) {
//                             console.log(siteStatus[i]);
//                             console.log(DBStatus[i]);
//                         }
//                         expect(siteStatus[i]).toMatch(DBStatus[i]);


//                         //  Plan Name Column
//                         sitePlanName[i] = sitePlanName[i].replace(/\n/g, '').replace(/\s+/g, '').replace(/\(/, '(');
//                         DBPlanName[i] = (`${DBPlanName[i]}(${DBPlanInterval[i]})`).replace(/\s+/g, '').replace(/\(/, '(');;
//                         if (sitePlanName[i] != sitePlanName[i]) {
//                             console.log(sitePlanName[i]);
//                             console.log(DBPlanName[i]);
//                         }
//                         expect(sitePlanName[i]).toMatch(DBPlanName[i]);


//                         // Price Column
//                         sitePrice[i] = sitePrice[i].replace(/$/g, '')
//                         if (sitePrice[i] != DBPrice[i]) {
//                             console.log(sitePrice[i]);
//                             console.log(DBPrice[i]);
//                         }
//                         expect(sitePrice[i]).toMatch(DBPrice[i]);


//                         //  Created On Column
//                         if (siteCreatedOn[i] != DBCreatedOn[i]) {
//                             console.log(siteCreatedOn[i]);
//                             console.log(DBCreatedOn[i]);
//                         }
//                         expect(siteCreatedOn[i]).toMatch(DBCreatedOn[i]);


//                         //  Product Type
//                         if (siteProductType[i] != DBProductType[i]) {
//                             console.log(siteProductType[i]);
//                             console.log(DBProductType[i]);
//                         }
//                         expect(siteProductType[i]).toMatch(DBProductType[i]);


//                         //  Provision Type
//                         if (siteProvisionType[i] != DBProvisionType[i]) {
//                             console.log(siteProvisionType[i]);
//                             console.log(DBProvisionType[i]);
//                         }
//                         expect(siteProvisionType[i]).toMatch(DBProvisionType[i]);

//                         //  Support Type
//                         if (siteSupportType[i] != DBSupportType[i]) {
//                             console.log(siteSupportType[i]);
//                             console.log(DBSupportType[i]);
//                         }
//                         expect(siteSupportType[i]).toMatch(DBSupportType[i]);

//                         //  Created By column
//                         if (siteCreatedBy[i] != DBCreatedBy[i]) {
//                             console.log(siteCreatedBy[i]);
//                             console.log(DBCreatedBy[i]);

//                         }
//                         expect(siteCreatedBy[i]).toMatch(DBCreatedBy[i]);



//                         //  Tenant Id Column
//                         if (siteTenantId[i] != DBTenantId[i]) {
//                             console.log(siteTenantId[i]);
//                             console.log(DBTenantId[i]);
//                         }
//                         expect(siteTenantId[i]).toMatch(DBTenantId[i]);


//                     }

//                     await pagination.FirstPageBtn.click();
//                 }


//             }

//         });


//     })

//     test.describe('Created On Filter', () => {


//         test('TC_Verify_CreatedOn_Range_Today_DB', async ({ }) => {

//             const { page, functions, filter, pagination } = await defaultBrowser();

//             await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//             await page.locator('.body-section').first().waitFor({ state: 'visible' });
//             await page.waitForTimeout(3000);

//             // Apply "Today" filter
//             await filter.filterBtn.click();
//             await page.waitForTimeout(2000);

//             await page.locator('//*[@id="morefilters-dialog_dialog-content"]/div[1]/div[2]/span/span[2]').click();
//             await page.waitForTimeout(500);

//             await page.locator('.e-list-item').first().click(); // Today
//             await filter.closeMoreFilterDialog.first().click();
//             await page.waitForTimeout(2000);

//             // Date range
//             const endDate = new Date();
//             const startDate = new Date();





//             let data = await getData(`${await DBDateFormat(startDate)} 00:00:00`, `${await DBDateFormat(endDate)} 23:59:59`, '', '', '1,2', '', '', '', '', '', '');   // ✅ array
//             if (!data) {
//                 return;
//             }
//             let NoOfData: number = 0;

//             const DBCustomerName = data.map(item => item.CustomerName);
//             const DBEmail = data.map(item => item.Email);
//             const DBTenantName = data.map(item => item.TenantName);
//             const DBKnownCompany = data.map(item => item.KnownCompany);
//             const DBStatus = data.map(item => item.Status);
//             const DBPlanName = data.map(item => item.SubscriptionPlanName);
//             const DBPlanInterval = data.map(item => item.PaymentInterval);
//             let DBPrice = data.map(item => item.Price);
//             DBPrice = DBPrice.map(v => `$${v.toFixed(2)}`);
//             const DBCreatedOn = data.map(item => item.CreatedOn);
//             const DBProductType = data.map(item => item.ProductType);
//             const DBProvisionType = data.map(item => item.ProvisionType);
//             const DBSupportType = data.map(item => item.ServiceType);
//             const DBCreatedBy = data.map(item => item.CreatedUserName);
//             let DBTenantId = data.map(item => item.TenantId);
//             DBTenantId = DBTenantId.map(item => item.toLowerCase());



//             const siteCustomerName: string[] = []
//             const siteTenantName: string[] = []
//             const siteKnownCompany: string[] = []
//             const siteStatus: string[] = []
//             const sitePlanName: string[] = []
//             const sitePrice: string[] = []
//             const siteCreatedOn: string[] = []
//             const siteProductType: string[] = []
//             const siteProvisionType: string[] = []
//             const siteSupportType: string[] = []
//             const siteCreatedBy: string[] = []
//             const siteTenantId: string[] = []





//             await functions.SiteDataInArray(siteCustomerName, siteTenantName, siteKnownCompany, siteStatus, sitePlanName,
//                 sitePrice, siteCreatedOn, siteProductType, siteProvisionType, siteSupportType, siteCreatedBy, siteTenantId)




//             for (let i = 0; i < siteCustomerName.length; i++) {


//                 // Customer Name Column
//                 siteCustomerName[i] = siteCustomerName[i].replace(/\n/g, '').replace(/\s+/g, '').replace(/\(/, '(');;
//                 DBCustomerName[i] = (`${DBCustomerName[i]}(${DBEmail[i]})`).replace(/\s+/g, '').replace(/\(/, '(');;

//                 if (siteCustomerName[i] != DBCustomerName[i]) {
//                     console.log(siteCustomerName[i])
//                     console.log(DBCustomerName[i])
//                 }

//                 expect(siteCustomerName[i]).toBe(DBCustomerName[i]);


//                 //  Tenant Name
//                 if (siteTenantName[i] != DBTenantName[i]) {
//                     console.log(siteTenantName[i])
//                     console.log(DBTenantName[i])
//                 }

//                 expect(siteTenantName[i]).toMatch(DBTenantName[i]);

//                 //  Known Company
//                 if (siteKnownCompany[i] != DBKnownCompany[i]) {
//                     console.log(siteKnownCompany[i])
//                     console.log(DBKnownCompany[i])
//                 }
//                 expect(siteKnownCompany[i]).toMatch(DBKnownCompany[i]);


//                 //  Status Column
//                 if (siteStatus[i] != DBStatus[i]) {
//                     console.log(siteStatus[i]);
//                     console.log(DBStatus[i]);
//                 }
//                 expect(siteStatus[i]).toMatch(DBStatus[i]);


//                 //  Plan Name Column
//                 sitePlanName[i] = sitePlanName[i].replace(/\n/g, '').replace(/\s+/g, '').replace(/\(/, '(');
//                 DBPlanName[i] = (`${DBPlanName[i]}(${DBPlanInterval[i]})`).replace(/\s+/g, '').replace(/\(/, '(');;
//                 if (sitePlanName[i] != sitePlanName[i]) {
//                     console.log(sitePlanName[i]);
//                     console.log(DBPlanName[i]);
//                 }
//                 expect(sitePlanName[i]).toMatch(DBPlanName[i]);


//                 // Price Column
//                 sitePrice[i] = sitePrice[i].replace(/$/g, '')
//                 if (sitePrice[i] != DBPrice[i]) {
//                     console.log(sitePrice[i]);
//                     console.log(DBPrice[i]);
//                 }
//                 expect(sitePrice[i]).toMatch(DBPrice[i]);


//                 //  Created On Column
//                 if (siteCreatedOn[i] != DBCreatedOn[i]) {
//                     console.log(siteCreatedOn[i]);
//                     console.log(DBCreatedOn[i]);
//                 }
//                 expect(siteCreatedOn[i]).toMatch(DBCreatedOn[i]);


//                 //  Product Type
//                 if (siteProductType[i] != DBProductType[i]) {
//                     console.log(siteProductType[i]);
//                     console.log(DBProductType[i]);
//                 }
//                 expect(siteProductType[i]).toMatch(DBProductType[i]);


//                 //  Provision Type
//                 if (siteProvisionType[i] != DBProvisionType[i]) {
//                     console.log(siteProvisionType[i]);
//                     console.log(DBProvisionType[i]);
//                 }
//                 expect(siteProvisionType[i]).toMatch(DBProvisionType[i]);

//                 //  Support Type
//                 if (siteSupportType[i] != DBSupportType[i]) {
//                     console.log(siteSupportType[i]);
//                     console.log(DBSupportType[i]);
//                 }
//                 expect(siteSupportType[i]).toMatch(DBSupportType[i]);

//                 //  Created By column
//                 if (siteCreatedBy[i] != DBCreatedBy[i]) {
//                     console.log(siteCreatedBy[i]);
//                     console.log(DBCreatedBy[i]);

//                 }
//                 expect(siteCreatedBy[i]).toMatch(DBCreatedBy[i]);



//                 //  Tenant Id Column
//                 if (siteTenantId[i] != DBTenantId[i]) {
//                     console.log(siteTenantId[i]);
//                     console.log(DBTenantId[i]);
//                 }
//                 expect(siteTenantId[i]).toMatch(DBTenantId[i]);


//             }


//         });


//         test('TC_Verify_CreatedOn_Range_Last2Days_DB', async ({ }) => {

//             const { page, table, filter, pagination, functions } = await defaultBrowser();

//             await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//             await page.locator('.body-section').first().waitFor({ state: 'visible' });
//             await page.waitForTimeout(3000);

//             // Apply filter
//             await filter.filterBtn.click();
//             await page.waitForTimeout(2000);

//             await page.locator('//*[@id="morefilters-dialog_dialog-content"]/div[1]/div[2]/span/span[2]').click();
//             await page.waitForTimeout(500);

//             await page.locator('.e-list-item').nth(1).click(); // Last 2 Days
//             await filter.closeMoreFilterDialog.first().click();
//             await page.waitForTimeout(2000);

//             // Date range
//             const endDate = new Date();
//             const startDate = new Date();
//             startDate.setDate(endDate.getDate() - 1);



//             let data = await getData(`${await DBDateFormat(startDate)} 00:00:00`, `${await DBDateFormat(endDate)} 23:59:59`, '', '', '1,2', '', '', '', '', '', '');   // ✅ array
//             if (!data) {
//                 return;
//             }
//             let NoOfData: number = 0;

//             const DBCustomerName = data.map(item => item.CustomerName);
//             const DBEmail = data.map(item => item.Email);
//             const DBTenantName = data.map(item => item.TenantName);
//             const DBKnownCompany = data.map(item => item.KnownCompany);
//             const DBStatus = data.map(item => item.Status);
//             const DBPlanName = data.map(item => item.SubscriptionPlanName);
//             const DBPlanInterval = data.map(item => item.PaymentInterval);
//             let DBPrice = data.map(item => item.Price);
//             DBPrice = DBPrice.map(v => `$${v.toFixed(2)}`);
//             const DBCreatedOn = data.map(item => item.CreatedOn);
//             const DBProductType = data.map(item => item.ProductType);
//             const DBProvisionType = data.map(item => item.ProvisionType);
//             const DBSupportType = data.map(item => item.ServiceType);
//             const DBCreatedBy = data.map(item => item.CreatedUserName);
//             let DBTenantId = data.map(item => item.TenantId);
//             DBTenantId = DBTenantId.map(item => item.toLowerCase());



//             const siteCustomerName: string[] = []
//             const siteTenantName: string[] = []
//             const siteKnownCompany: string[] = []
//             const siteStatus: string[] = []
//             const sitePlanName: string[] = []
//             const sitePrice: string[] = []
//             const siteCreatedOn: string[] = []
//             const siteProductType: string[] = []
//             const siteProvisionType: string[] = []
//             const siteSupportType: string[] = []
//             const siteCreatedBy: string[] = []
//             const siteTenantId: string[] = []





//             await functions.SiteDataInArray(siteCustomerName, siteTenantName, siteKnownCompany, siteStatus, sitePlanName,
//                 sitePrice, siteCreatedOn, siteProductType, siteProvisionType, siteSupportType, siteCreatedBy, siteTenantId)




//             for (let i = 0; i < siteCustomerName.length; i++) {


//                 // Customer Name Column
//                 siteCustomerName[i] = siteCustomerName[i].replace(/\n/g, '').replace(/\s+/g, '').replace(/\(/, '(');;
//                 DBCustomerName[i] = (`${DBCustomerName[i]}(${DBEmail[i]})`).replace(/\s+/g, '').replace(/\(/, '(');;

//                 if (siteCustomerName[i] != DBCustomerName[i]) {
//                     console.log(siteCustomerName[i])
//                     console.log(DBCustomerName[i])
//                 }

//                 expect(siteCustomerName[i]).toBe(DBCustomerName[i]);


//                 //  Tenant Name
//                 if (siteTenantName[i] != DBTenantName[i]) {
//                     console.log(siteTenantName[i])
//                     console.log(DBTenantName[i])
//                 }

//                 expect(siteTenantName[i]).toMatch(DBTenantName[i]);

//                 //  Known Company
//                 if (siteKnownCompany[i] != DBKnownCompany[i]) {
//                     console.log(siteKnownCompany[i])
//                     console.log(DBKnownCompany[i])
//                 }
//                 expect(siteKnownCompany[i]).toMatch(DBKnownCompany[i]);


//                 //  Status Column
//                 if (siteStatus[i] != DBStatus[i]) {
//                     console.log(siteStatus[i]);
//                     console.log(DBStatus[i]);
//                 }
//                 expect(siteStatus[i]).toMatch(DBStatus[i]);


//                 //  Plan Name Column
//                 sitePlanName[i] = sitePlanName[i].replace(/\n/g, '').replace(/\s+/g, '').replace(/\(/, '(');
//                 DBPlanName[i] = (`${DBPlanName[i]}(${DBPlanInterval[i]})`).replace(/\s+/g, '').replace(/\(/, '(');;
//                 if (sitePlanName[i] != sitePlanName[i]) {
//                     console.log(sitePlanName[i]);
//                     console.log(DBPlanName[i]);
//                 }
//                 expect(sitePlanName[i]).toMatch(DBPlanName[i]);


//                 // Price Column
//                 sitePrice[i] = sitePrice[i].replace(/$/g, '')
//                 if (sitePrice[i] != DBPrice[i]) {
//                     console.log(sitePrice[i]);
//                     console.log(DBPrice[i]);
//                 }
//                 expect(sitePrice[i]).toMatch(DBPrice[i]);


//                 //  Created On Column
//                 if (siteCreatedOn[i] != DBCreatedOn[i]) {
//                     console.log(siteCreatedOn[i]);
//                     console.log(DBCreatedOn[i]);
//                 }
//                 expect(siteCreatedOn[i]).toMatch(DBCreatedOn[i]);


//                 //  Product Type
//                 if (siteProductType[i] != DBProductType[i]) {
//                     console.log(siteProductType[i]);
//                     console.log(DBProductType[i]);
//                 }
//                 expect(siteProductType[i]).toMatch(DBProductType[i]);


//                 //  Provision Type
//                 if (siteProvisionType[i] != DBProvisionType[i]) {
//                     console.log(siteProvisionType[i]);
//                     console.log(DBProvisionType[i]);
//                 }
//                 expect(siteProvisionType[i]).toMatch(DBProvisionType[i]);

//                 //  Support Type
//                 if (siteSupportType[i] != DBSupportType[i]) {
//                     console.log(siteSupportType[i]);
//                     console.log(DBSupportType[i]);
//                 }
//                 expect(siteSupportType[i]).toMatch(DBSupportType[i]);

//                 //  Created By column
//                 if (siteCreatedBy[i] != DBCreatedBy[i]) {
//                     console.log(siteCreatedBy[i]);
//                     console.log(DBCreatedBy[i]);

//                 }
//                 expect(siteCreatedBy[i]).toMatch(DBCreatedBy[i]);



//                 //  Tenant Id Column
//                 if (siteTenantId[i] != DBTenantId[i]) {
//                     console.log(siteTenantId[i]);
//                     console.log(DBTenantId[i]);
//                 }
//                 expect(siteTenantId[i]).toMatch(DBTenantId[i]);


//             }
//         });


//         test('TC_Verify_CreatedOn_Range_Last7Days_DB', async ({ }) => {

//             const { page, table, filter, pagination, functions } = await defaultBrowser();

//             await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//             await page.locator('.body-section').first().waitFor({ state: 'visible' });
//             await page.waitForTimeout(3000);

//             // Apply filter
//             await filter.filterBtn.click();
//             await page.waitForTimeout(2000);

//             await page.locator('//*[@id="morefilters-dialog_dialog-content"]/div[1]/div[2]/span/span[2]').click();
//             await page.waitForTimeout(500);

//             await page.locator('.e-list-item').nth(3).click(); // Last 7 Days
//             await filter.closeMoreFilterDialog.first().click();
//             await page.waitForTimeout(2000);

//             const endDate = new Date();
//             const startDate = new Date();
//             startDate.setDate(endDate.getDate() - 6); // last 7 days



//             let data = await getData(`${await DBDateFormat(startDate)} 00:00:00`, `${await DBDateFormat(endDate)} 23:59:59`, '', '', '1,2', '', '', '', '', '', '');   // ✅ array
//             if (!data) {
//                 return;
//             }
//             let NoOfData: number = 0;

//             const DBCustomerName = data.map(item => item.CustomerName);
//             const DBEmail = data.map(item => item.Email);
//             const DBTenantName = data.map(item => item.TenantName);
//             const DBKnownCompany = data.map(item => item.KnownCompany);
//             const DBStatus = data.map(item => item.Status);
//             const DBPlanName = data.map(item => item.SubscriptionPlanName);
//             const DBPlanInterval = data.map(item => item.PaymentInterval);
//             let DBPrice = data.map(item => item.Price);
//             DBPrice = DBPrice.map(v => `$${v.toFixed(2)}`);
//             const DBCreatedOn = data.map(item => item.CreatedOn);
//             const DBProductType = data.map(item => item.ProductType);
//             const DBProvisionType = data.map(item => item.ProvisionType);
//             const DBSupportType = data.map(item => item.ServiceType);
//             const DBCreatedBy = data.map(item => item.CreatedUserName);
//             let DBTenantId = data.map(item => item.TenantId);
//             DBTenantId = DBTenantId.map(item => item.toLowerCase());



//             const siteCustomerName: string[] = []
//             const siteTenantName: string[] = []
//             const siteKnownCompany: string[] = []
//             const siteStatus: string[] = []
//             const sitePlanName: string[] = []
//             const sitePrice: string[] = []
//             const siteCreatedOn: string[] = []
//             const siteProductType: string[] = []
//             const siteProvisionType: string[] = []
//             const siteSupportType: string[] = []
//             const siteCreatedBy: string[] = []
//             const siteTenantId: string[] = []





//             await functions.SiteDataInArray(siteCustomerName, siteTenantName, siteKnownCompany, siteStatus, sitePlanName,
//                 sitePrice, siteCreatedOn, siteProductType, siteProvisionType, siteSupportType, siteCreatedBy, siteTenantId)




//             for (let i = 0; i < siteCustomerName.length; i++) {


//                 // Customer Name Column
//                 siteCustomerName[i] = siteCustomerName[i].replace(/\n/g, '').replace(/\s+/g, '').replace(/\(/, '(');;
//                 DBCustomerName[i] = (`${DBCustomerName[i]}(${DBEmail[i]})`).replace(/\s+/g, '').replace(/\(/, '(');;

//                 if (siteCustomerName[i] != DBCustomerName[i]) {
//                     console.log(siteCustomerName[i])
//                     console.log(DBCustomerName[i])
//                 }

//                 expect(siteCustomerName[i]).toBe(DBCustomerName[i]);


//                 //  Tenant Name
//                 if (siteTenantName[i] != DBTenantName[i]) {
//                     console.log(siteTenantName[i])
//                     console.log(DBTenantName[i])
//                 }

//                 expect(siteTenantName[i]).toMatch(DBTenantName[i]);

//                 //  Known Company
//                 if (siteKnownCompany[i] != DBKnownCompany[i]) {
//                     console.log(siteKnownCompany[i])
//                     console.log(DBKnownCompany[i])
//                 }
//                 expect(siteKnownCompany[i]).toMatch(DBKnownCompany[i]);


//                 //  Status Column
//                 if (siteStatus[i] != DBStatus[i]) {
//                     console.log(siteStatus[i]);
//                     console.log(DBStatus[i]);
//                 }
//                 expect(siteStatus[i]).toMatch(DBStatus[i]);


//                 //  Plan Name Column
//                 sitePlanName[i] = sitePlanName[i].replace(/\n/g, '').replace(/\s+/g, '').replace(/\(/, '(');
//                 DBPlanName[i] = (`${DBPlanName[i]}(${DBPlanInterval[i]})`).replace(/\s+/g, '').replace(/\(/, '(');;
//                 if (sitePlanName[i] != sitePlanName[i]) {
//                     console.log(sitePlanName[i]);
//                     console.log(DBPlanName[i]);
//                 }
//                 expect(sitePlanName[i]).toMatch(DBPlanName[i]);


//                 // Price Column
//                 sitePrice[i] = sitePrice[i].replace(/$/g, '')
//                 if (sitePrice[i] != DBPrice[i]) {
//                     console.log(sitePrice[i]);
//                     console.log(DBPrice[i]);
//                 }
//                 expect(sitePrice[i]).toMatch(DBPrice[i]);


//                 //  Created On Column
//                 if (siteCreatedOn[i] != DBCreatedOn[i]) {
//                     console.log(siteCreatedOn[i]);
//                     console.log(DBCreatedOn[i]);
//                 }
//                 expect(siteCreatedOn[i]).toMatch(DBCreatedOn[i]);


//                 //  Product Type
//                 if (siteProductType[i] != DBProductType[i]) {
//                     console.log(siteProductType[i]);
//                     console.log(DBProductType[i]);
//                 }
//                 expect(siteProductType[i]).toMatch(DBProductType[i]);


//                 //  Provision Type
//                 if (siteProvisionType[i] != DBProvisionType[i]) {
//                     console.log(siteProvisionType[i]);
//                     console.log(DBProvisionType[i]);
//                 }
//                 expect(siteProvisionType[i]).toMatch(DBProvisionType[i]);

//                 //  Support Type
//                 if (siteSupportType[i] != DBSupportType[i]) {
//                     console.log(siteSupportType[i]);
//                     console.log(DBSupportType[i]);
//                 }
//                 expect(siteSupportType[i]).toMatch(DBSupportType[i]);

//                 //  Created By column
//                 if (siteCreatedBy[i] != DBCreatedBy[i]) {
//                     console.log(siteCreatedBy[i]);
//                     console.log(DBCreatedBy[i]);

//                 }
//                 expect(siteCreatedBy[i]).toMatch(DBCreatedBy[i]);



//                 //  Tenant Id Column
//                 if (siteTenantId[i] != DBTenantId[i]) {
//                     console.log(siteTenantId[i]);
//                     console.log(DBTenantId[i]);
//                 }
//                 expect(siteTenantId[i]).toMatch(DBTenantId[i]);


//             }

//         });


//         test('TC_Verify_CreatedOn_Range_ThisMonth_DB', async ({ }) => {

//             const { page, table, filter, pagination, functions } = await defaultBrowser();

//             await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//             await page.locator('.body-section').first().waitFor({ state: 'visible' });
//             await page.waitForTimeout(3000);

//             // Apply filter
//             await filter.filterBtn.click();
//             await page.waitForTimeout(2000);

//             await page.locator('//*[@id="morefilters-dialog_dialog-content"]/div[1]/div[2]/span/span[2]').click();
//             await page.waitForTimeout(500);

//             await page.locator('.e-list-item').nth(4).click(); // This Month
//             await filter.closeMoreFilterDialog.first().click();
//             await page.waitForTimeout(2000);

//             const endDate = new Date();

//             // Start of month
//             const startDate = new Date(endDate.getFullYear(), endDate.getMonth(), 1);



//             let data = await getData(`${await DBDateFormat(startDate)} 00:00:00`, `${await DBDateFormat(endDate)} 23:59:59`, '', '', '1,2', '', '', '', '', '', '');   // ✅ array
//             if (!data) {
//                 return;
//             }
//             let NoOfData: number = 0;

//             const DBCustomerName = data.map(item => item.CustomerName);
//             const DBEmail = data.map(item => item.Email);
//             const DBTenantName = data.map(item => item.TenantName);
//             const DBKnownCompany = data.map(item => item.KnownCompany);
//             const DBStatus = data.map(item => item.Status);
//             const DBPlanName = data.map(item => item.SubscriptionPlanName);
//             const DBPlanInterval = data.map(item => item.PaymentInterval);
//             let DBPrice = data.map(item => item.Price);
//             DBPrice = DBPrice.map(v => `$${v.toFixed(2)}`);
//             const DBCreatedOn = data.map(item => item.CreatedOn);
//             const DBProductType = data.map(item => item.ProductType);
//             const DBProvisionType = data.map(item => item.ProvisionType);
//             const DBSupportType = data.map(item => item.ServiceType);
//             const DBCreatedBy = data.map(item => item.CreatedUserName);
//             let DBTenantId = data.map(item => item.TenantId);
//             DBTenantId = DBTenantId.map(item => item.toLowerCase());



//             const siteCustomerName: string[] = []
//             const siteTenantName: string[] = []
//             const siteKnownCompany: string[] = []
//             const siteStatus: string[] = []
//             const sitePlanName: string[] = []
//             const sitePrice: string[] = []
//             const siteCreatedOn: string[] = []
//             const siteProductType: string[] = []
//             const siteProvisionType: string[] = []
//             const siteSupportType: string[] = []
//             const siteCreatedBy: string[] = []
//             const siteTenantId: string[] = []





//             await functions.SiteDataInArray(siteCustomerName, siteTenantName, siteKnownCompany, siteStatus, sitePlanName,
//                 sitePrice, siteCreatedOn, siteProductType, siteProvisionType, siteSupportType, siteCreatedBy, siteTenantId)




//             for (let i = 0; i < siteCustomerName.length; i++) {


//                 // Customer Name Column
//                 siteCustomerName[i] = siteCustomerName[i].replace(/\n/g, '').replace(/\s+/g, '').replace(/\(/, '(');;
//                 DBCustomerName[i] = (`${DBCustomerName[i]}(${DBEmail[i]})`).replace(/\s+/g, '').replace(/\(/, '(');;

//                 if (siteCustomerName[i] != DBCustomerName[i]) {
//                     console.log(siteCustomerName[i])
//                     console.log(DBCustomerName[i])
//                 }

//                 expect(siteCustomerName[i]).toBe(DBCustomerName[i]);


//                 //  Tenant Name
//                 if (siteTenantName[i] != DBTenantName[i]) {
//                     console.log(siteTenantName[i])
//                     console.log(DBTenantName[i])
//                 }

//                 expect(siteTenantName[i]).toMatch(DBTenantName[i]);

//                 //  Known Company
//                 if (siteKnownCompany[i] != DBKnownCompany[i]) {
//                     console.log(siteKnownCompany[i])
//                     console.log(DBKnownCompany[i])
//                 }
//                 expect(siteKnownCompany[i]).toMatch(DBKnownCompany[i]);


//                 //  Status Column
//                 if (siteStatus[i] != DBStatus[i]) {
//                     console.log(siteStatus[i]);
//                     console.log(DBStatus[i]);
//                 }
//                 expect(siteStatus[i]).toMatch(DBStatus[i]);


//                 //  Plan Name Column
//                 sitePlanName[i] = sitePlanName[i].replace(/\n/g, '').replace(/\s+/g, '').replace(/\(/, '(');
//                 DBPlanName[i] = (`${DBPlanName[i]}(${DBPlanInterval[i]})`).replace(/\s+/g, '').replace(/\(/, '(');;
//                 if (sitePlanName[i] != sitePlanName[i]) {
//                     console.log(sitePlanName[i]);
//                     console.log(DBPlanName[i]);
//                 }
//                 expect(sitePlanName[i]).toMatch(DBPlanName[i]);


//                 // Price Column
//                 sitePrice[i] = sitePrice[i].replace(/$/g, '')
//                 if (sitePrice[i] != DBPrice[i]) {
//                     console.log(sitePrice[i]);
//                     console.log(DBPrice[i]);
//                 }
//                 expect(sitePrice[i]).toMatch(DBPrice[i]);


//                 //  Created On Column
//                 if (siteCreatedOn[i] != DBCreatedOn[i]) {
//                     console.log(siteCreatedOn[i]);
//                     console.log(DBCreatedOn[i]);
//                 }
//                 expect(siteCreatedOn[i]).toMatch(DBCreatedOn[i]);


//                 //  Product Type
//                 if (siteProductType[i] != DBProductType[i]) {
//                     console.log(siteProductType[i]);
//                     console.log(DBProductType[i]);
//                 }
//                 expect(siteProductType[i]).toMatch(DBProductType[i]);


//                 //  Provision Type
//                 if (siteProvisionType[i] != DBProvisionType[i]) {
//                     console.log(siteProvisionType[i]);
//                     console.log(DBProvisionType[i]);
//                 }
//                 expect(siteProvisionType[i]).toMatch(DBProvisionType[i]);

//                 //  Support Type
//                 if (siteSupportType[i] != DBSupportType[i]) {
//                     console.log(siteSupportType[i]);
//                     console.log(DBSupportType[i]);
//                 }
//                 expect(siteSupportType[i]).toMatch(DBSupportType[i]);

//                 //  Created By column
//                 if (siteCreatedBy[i] != DBCreatedBy[i]) {
//                     console.log(siteCreatedBy[i]);
//                     console.log(DBCreatedBy[i]);

//                 }
//                 expect(siteCreatedBy[i]).toMatch(DBCreatedBy[i]);



//                 //  Tenant Id Column
//                 if (siteTenantId[i] != DBTenantId[i]) {
//                     console.log(siteTenantId[i]);
//                     console.log(DBTenantId[i]);
//                 }
//                 expect(siteTenantId[i]).toMatch(DBTenantId[i]);


//             }
//         });
//         ``

//         test('TC_Verify_CreatedOn_Range_Last30Days_DB', async ({ }) => {

//             const { page, table, filter, pagination, functions } = await defaultBrowser();

//             await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//             await page.locator('.body-section').first().waitFor({ state: 'visible' });
//             await page.waitForTimeout(3000);

//             // Apply filter
//             await filter.filterBtn.click();
//             await page.waitForTimeout(2000);

//             await page.locator('//*[@id="morefilters-dialog_dialog-content"]/div[1]/div[2]/span/span[2]').click();
//             await page.waitForTimeout(500);

//             await page.locator('.e-list-item').nth(5).click(); // Last 30 Days
//             await filter.closeMoreFilterDialog.first().click();
//             await page.waitForTimeout(2000);

//             const endDate = new Date();
//             const startDate = new Date();
//             startDate.setDate(endDate.getDate() - 30);



//             let data = await getData(`${await DBDateFormat(startDate)} 00:00:00`, `${await DBDateFormat(endDate)} 23:59:59`, '', '', '1,2', '', '', '', '', '', '');   // ✅ array
//             if (!data) {
//                 return;
//             }
//             let NoOfData: number = 0;

//             const DBCustomerName = data.map(item => item.CustomerName);
//             const DBEmail = data.map(item => item.Email);
//             const DBTenantName = data.map(item => item.TenantName);
//             const DBKnownCompany = data.map(item => item.KnownCompany);
//             const DBStatus = data.map(item => item.Status);
//             const DBPlanName = data.map(item => item.SubscriptionPlanName);
//             const DBPlanInterval = data.map(item => item.PaymentInterval);
//             let DBPrice = data.map(item => item.Price);
//             DBPrice = DBPrice.map(v => `$${v.toFixed(2)}`);
//             const DBCreatedOn = data.map(item => item.CreatedOn);
//             const DBProductType = data.map(item => item.ProductType);
//             const DBProvisionType = data.map(item => item.ProvisionType);
//             const DBSupportType = data.map(item => item.ServiceType);
//             const DBCreatedBy = data.map(item => item.CreatedUserName);
//             let DBTenantId = data.map(item => item.TenantId);
//             DBTenantId = DBTenantId.map(item => item.toLowerCase());



//             const siteCustomerName: string[] = []
//             const siteTenantName: string[] = []
//             const siteKnownCompany: string[] = []
//             const siteStatus: string[] = []
//             const sitePlanName: string[] = []
//             const sitePrice: string[] = []
//             const siteCreatedOn: string[] = []
//             const siteProductType: string[] = []
//             const siteProvisionType: string[] = []
//             const siteSupportType: string[] = []
//             const siteCreatedBy: string[] = []
//             const siteTenantId: string[] = []





//             await functions.SiteDataInArray(siteCustomerName, siteTenantName, siteKnownCompany, siteStatus, sitePlanName,
//                 sitePrice, siteCreatedOn, siteProductType, siteProvisionType, siteSupportType, siteCreatedBy, siteTenantId)




//             for (let i = 0; i < siteCustomerName.length; i++) {


//                 // Customer Name Column
//                 siteCustomerName[i] = siteCustomerName[i].replace(/\n/g, '').replace(/\s+/g, '').replace(/\(/, '(');;
//                 DBCustomerName[i] = (`${DBCustomerName[i]}(${DBEmail[i]})`).replace(/\s+/g, '').replace(/\(/, '(');;

//                 if (siteCustomerName[i] != DBCustomerName[i]) {
//                     console.log(siteCustomerName[i])
//                     console.log(DBCustomerName[i])
//                 }

//                 expect(siteCustomerName[i]).toBe(DBCustomerName[i]);


//                 //  Tenant Name
//                 if (siteTenantName[i] != DBTenantName[i]) {
//                     console.log(siteTenantName[i])
//                     console.log(DBTenantName[i])
//                 }

//                 expect(siteTenantName[i]).toMatch(DBTenantName[i]);

//                 //  Known Company
//                 if (siteKnownCompany[i] != DBKnownCompany[i]) {
//                     console.log(siteKnownCompany[i])
//                     console.log(DBKnownCompany[i])
//                 }
//                 expect(siteKnownCompany[i]).toMatch(DBKnownCompany[i]);


//                 //  Status Column
//                 if (siteStatus[i] != DBStatus[i]) {
//                     console.log(siteStatus[i]);
//                     console.log(DBStatus[i]);
//                 }
//                 expect(siteStatus[i]).toMatch(DBStatus[i]);


//                 //  Plan Name Column
//                 sitePlanName[i] = sitePlanName[i].replace(/\n/g, '').replace(/\s+/g, '').replace(/\(/, '(');
//                 DBPlanName[i] = (`${DBPlanName[i]}(${DBPlanInterval[i]})`).replace(/\s+/g, '').replace(/\(/, '(');;
//                 if (sitePlanName[i] != sitePlanName[i]) {
//                     console.log(sitePlanName[i]);
//                     console.log(DBPlanName[i]);
//                 }
//                 expect(sitePlanName[i]).toMatch(DBPlanName[i]);


//                 // Price Column
//                 sitePrice[i] = sitePrice[i].replace(/$/g, '')
//                 if (sitePrice[i] != DBPrice[i]) {
//                     console.log(sitePrice[i]);
//                     console.log(DBPrice[i]);
//                 }
//                 expect(sitePrice[i]).toMatch(DBPrice[i]);


//                 //  Created On Column
//                 if (siteCreatedOn[i] != DBCreatedOn[i]) {
//                     console.log(siteCreatedOn[i]);
//                     console.log(DBCreatedOn[i]);
//                 }
//                 expect(siteCreatedOn[i]).toMatch(DBCreatedOn[i]);


//                 //  Product Type
//                 if (siteProductType[i] != DBProductType[i]) {
//                     console.log(siteProductType[i]);
//                     console.log(DBProductType[i]);
//                 }
//                 expect(siteProductType[i]).toMatch(DBProductType[i]);


//                 //  Provision Type
//                 if (siteProvisionType[i] != DBProvisionType[i]) {
//                     console.log(siteProvisionType[i]);
//                     console.log(DBProvisionType[i]);
//                 }
//                 expect(siteProvisionType[i]).toMatch(DBProvisionType[i]);

//                 //  Support Type
//                 if (siteSupportType[i] != DBSupportType[i]) {
//                     console.log(siteSupportType[i]);
//                     console.log(DBSupportType[i]);
//                 }
//                 expect(siteSupportType[i]).toMatch(DBSupportType[i]);

//                 //  Created By column
//                 if (siteCreatedBy[i] != DBCreatedBy[i]) {
//                     console.log(siteCreatedBy[i]);
//                     console.log(DBCreatedBy[i]);

//                 }
//                 expect(siteCreatedBy[i]).toMatch(DBCreatedBy[i]);



//                 //  Tenant Id Column
//                 if (siteTenantId[i] != DBTenantId[i]) {
//                     console.log(siteTenantId[i]);
//                     console.log(DBTenantId[i]);
//                 }
//                 expect(siteTenantId[i]).toMatch(DBTenantId[i]);


//             }

//         });


//         test('TC_Verify_CreatedOn_Range_LastMonth_DB', async ({ }) => {

//             const { page, table, filter, pagination, functions } = await defaultBrowser();

//             await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//             await page.locator('.body-section').first().waitFor({ state: 'visible' });
//             await page.waitForTimeout(3000);

//             // Apply filter
//             await filter.filterBtn.click();
//             await page.waitForTimeout(2000);

//             await page.locator('//*[@id="morefilters-dialog_dialog-content"]/div[1]/div[2]/span/span[2]').click();
//             await page.waitForTimeout(500);

//             await page.locator('.e-list-item').nth(6).click(); // Last Month
//             await filter.closeMoreFilterDialog.first().click();
//             await page.waitForTimeout(2000);

//             // Proper last month range
//             const today = new Date();
//             const startDate = new Date(today.getFullYear(), today.getMonth() - 1, 1);
//             const endDate = new Date(today.getFullYear(), today.getMonth(), 0);



//             let data = await getData(`${await DBDateFormat(startDate)} 00:00:00`, `${await DBDateFormat(endDate)} 23:59:59`, '', '', '1,2', '', '', '', '', '', '');   // ✅ array
//             if (!data) {
//                 return;
//             }
//             let NoOfData: number = 0;

//             const DBCustomerName = data.map(item => item.CustomerName);
//             const DBEmail = data.map(item => item.Email);
//             const DBTenantName = data.map(item => item.TenantName);
//             const DBKnownCompany = data.map(item => item.KnownCompany);
//             const DBStatus = data.map(item => item.Status);
//             const DBPlanName = data.map(item => item.SubscriptionPlanName);
//             const DBPlanInterval = data.map(item => item.PaymentInterval);
//             let DBPrice = data.map(item => item.Price);
//             DBPrice = DBPrice.map(v => `$${v.toFixed(2)}`);
//             const DBCreatedOn = data.map(item => item.CreatedOn);
//             const DBProductType = data.map(item => item.ProductType);
//             const DBProvisionType = data.map(item => item.ProvisionType);
//             const DBSupportType = data.map(item => item.ServiceType);
//             const DBCreatedBy = data.map(item => item.CreatedUserName);
//             let DBTenantId = data.map(item => item.TenantId);
//             DBTenantId = DBTenantId.map(item => item.toLowerCase());



//             const siteCustomerName: string[] = []
//             const siteTenantName: string[] = []
//             const siteKnownCompany: string[] = []
//             const siteStatus: string[] = []
//             const sitePlanName: string[] = []
//             const sitePrice: string[] = []
//             const siteCreatedOn: string[] = []
//             const siteProductType: string[] = []
//             const siteProvisionType: string[] = []
//             const siteSupportType: string[] = []
//             const siteCreatedBy: string[] = []
//             const siteTenantId: string[] = []





//             await functions.SiteDataInArray(siteCustomerName, siteTenantName, siteKnownCompany, siteStatus, sitePlanName,
//                 sitePrice, siteCreatedOn, siteProductType, siteProvisionType, siteSupportType, siteCreatedBy, siteTenantId)




//             for (let i = 0; i < siteCustomerName.length; i++) {


//                 // Customer Name Column
//                 siteCustomerName[i] = siteCustomerName[i].replace(/\n/g, '').replace(/\s+/g, '').replace(/\(/, '(');;
//                 DBCustomerName[i] = (`${DBCustomerName[i]}(${DBEmail[i]})`).replace(/\s+/g, '').replace(/\(/, '(');;

//                 if (siteCustomerName[i] != DBCustomerName[i]) {
//                     console.log(siteCustomerName[i])
//                     console.log(DBCustomerName[i])
//                 }

//                 expect(siteCustomerName[i]).toBe(DBCustomerName[i]);


//                 //  Tenant Name
//                 if (siteTenantName[i] != DBTenantName[i]) {
//                     console.log(siteTenantName[i])
//                     console.log(DBTenantName[i])
//                 }

//                 expect(siteTenantName[i]).toMatch(DBTenantName[i]);

//                 //  Known Company
//                 if (siteKnownCompany[i] != DBKnownCompany[i]) {
//                     console.log(siteKnownCompany[i])
//                     console.log(DBKnownCompany[i])
//                 }
//                 expect(siteKnownCompany[i]).toMatch(DBKnownCompany[i]);


//                 //  Status Column
//                 if (siteStatus[i] != DBStatus[i]) {
//                     console.log(siteStatus[i]);
//                     console.log(DBStatus[i]);
//                 }
//                 expect(siteStatus[i]).toMatch(DBStatus[i]);


//                 //  Plan Name Column
//                 sitePlanName[i] = sitePlanName[i].replace(/\n/g, '').replace(/\s+/g, '').replace(/\(/, '(');
//                 DBPlanName[i] = (`${DBPlanName[i]}(${DBPlanInterval[i]})`).replace(/\s+/g, '').replace(/\(/, '(');;
//                 if (sitePlanName[i] != sitePlanName[i]) {
//                     console.log(sitePlanName[i]);
//                     console.log(DBPlanName[i]);
//                 }
//                 expect(sitePlanName[i]).toMatch(DBPlanName[i]);


//                 // Price Column
//                 sitePrice[i] = sitePrice[i].replace(/$/g, '')
//                 if (sitePrice[i] != DBPrice[i]) {
//                     console.log(sitePrice[i]);
//                     console.log(DBPrice[i]);
//                 }
//                 expect(sitePrice[i]).toMatch(DBPrice[i]);


//                 //  Created On Column
//                 if (siteCreatedOn[i] != DBCreatedOn[i]) {
//                     console.log(siteCreatedOn[i]);
//                     console.log(DBCreatedOn[i]);
//                 }
//                 expect(siteCreatedOn[i]).toMatch(DBCreatedOn[i]);


//                 //  Product Type
//                 if (siteProductType[i] != DBProductType[i]) {
//                     console.log(siteProductType[i]);
//                     console.log(DBProductType[i]);
//                 }
//                 expect(siteProductType[i]).toMatch(DBProductType[i]);


//                 //  Provision Type
//                 if (siteProvisionType[i] != DBProvisionType[i]) {
//                     console.log(siteProvisionType[i]);
//                     console.log(DBProvisionType[i]);
//                 }
//                 expect(siteProvisionType[i]).toMatch(DBProvisionType[i]);

//                 //  Support Type
//                 if (siteSupportType[i] != DBSupportType[i]) {
//                     console.log(siteSupportType[i]);
//                     console.log(DBSupportType[i]);
//                 }
//                 expect(siteSupportType[i]).toMatch(DBSupportType[i]);

//                 //  Created By column
//                 if (siteCreatedBy[i] != DBCreatedBy[i]) {
//                     console.log(siteCreatedBy[i]);
//                     console.log(DBCreatedBy[i]);

//                 }
//                 expect(siteCreatedBy[i]).toMatch(DBCreatedBy[i]);



//                 //  Tenant Id Column
//                 if (siteTenantId[i] != DBTenantId[i]) {
//                     console.log(siteTenantId[i]);
//                     console.log(DBTenantId[i]);
//                 }
//                 expect(siteTenantId[i]).toMatch(DBTenantId[i]);


//             }

//         });


//         test('TC_Verify_CreatedOn_Range_Last90Days_DB', async ({ }) => {

//             const { page, table, filter, pagination, functions } = await defaultBrowser();

//             await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//             await page.locator('.body-section').first().waitFor({ state: 'visible' });
//             await page.waitForTimeout(3000);

//             // Apply filter
//             await filter.filterBtn.click();
//             await page.waitForTimeout(2000);

//             await page.locator('//*[@id="morefilters-dialog_dialog-content"]/div[1]/div[2]/span/span[2]').click();
//             await page.waitForTimeout(500);

//             await page.locator('.e-list-item').nth(7).click(); // Last 90 Days
//             await filter.closeMoreFilterDialog.first().click();
//             await page.waitForTimeout(2000);

//             const endDate = new Date();
//             const startDate = new Date();
//             startDate.setDate(endDate.getDate() - 90);



//             let data = await getData(`${await DBDateFormat(startDate)} 00:00:00`, `${await DBDateFormat(endDate)} 23:59:59`, '', '', '1,2', '', '', '', '', '', '');   // ✅ array
//             if (!data) {
//                 return;
//             }
//             let NoOfData: number = 0;

//             const DBCustomerName = data.map(item => item.CustomerName);
//             const DBEmail = data.map(item => item.Email);
//             const DBTenantName = data.map(item => item.TenantName);
//             const DBKnownCompany = data.map(item => item.KnownCompany);
//             const DBStatus = data.map(item => item.Status);
//             const DBPlanName = data.map(item => item.SubscriptionPlanName);
//             const DBPlanInterval = data.map(item => item.PaymentInterval);
//             let DBPrice = data.map(item => item.Price);
//             DBPrice = DBPrice.map(v => `$${v.toFixed(2)}`);
//             const DBCreatedOn = data.map(item => item.CreatedOn);
//             const DBProductType = data.map(item => item.ProductType);
//             const DBProvisionType = data.map(item => item.ProvisionType);
//             const DBSupportType = data.map(item => item.ServiceType);
//             const DBCreatedBy = data.map(item => item.CreatedUserName);
//             let DBTenantId = data.map(item => item.TenantId);
//             DBTenantId = DBTenantId.map(item => item.toLowerCase());



//             const siteCustomerName: string[] = []
//             const siteTenantName: string[] = []
//             const siteKnownCompany: string[] = []
//             const siteStatus: string[] = []
//             const sitePlanName: string[] = []
//             const sitePrice: string[] = []
//             const siteCreatedOn: string[] = []
//             const siteProductType: string[] = []
//             const siteProvisionType: string[] = []
//             const siteSupportType: string[] = []
//             const siteCreatedBy: string[] = []
//             const siteTenantId: string[] = []





//             await functions.SiteDataInArray(siteCustomerName, siteTenantName, siteKnownCompany, siteStatus, sitePlanName,
//                 sitePrice, siteCreatedOn, siteProductType, siteProvisionType, siteSupportType, siteCreatedBy, siteTenantId)




//             for (let i = 0; i < siteCustomerName.length; i++) {


//                 // Customer Name Column
//                 siteCustomerName[i] = siteCustomerName[i].replace(/\n/g, '').replace(/\s+/g, '').replace(/\(/, '(');;
//                 DBCustomerName[i] = (`${DBCustomerName[i]}(${DBEmail[i]})`).replace(/\s+/g, '').replace(/\(/, '(');;

//                 if (siteCustomerName[i] != DBCustomerName[i]) {
//                     console.log(siteCustomerName[i])
//                     console.log(DBCustomerName[i])
//                 }

//                 expect(siteCustomerName[i]).toBe(DBCustomerName[i]);


//                 //  Tenant Name
//                 if (siteTenantName[i] != DBTenantName[i]) {
//                     console.log(siteTenantName[i])
//                     console.log(DBTenantName[i])
//                 }

//                 expect(siteTenantName[i]).toMatch(DBTenantName[i]);

//                 //  Known Company
//                 if (siteKnownCompany[i] != DBKnownCompany[i]) {
//                     console.log(siteKnownCompany[i])
//                     console.log(DBKnownCompany[i])
//                 }
//                 expect(siteKnownCompany[i]).toMatch(DBKnownCompany[i]);


//                 //  Status Column
//                 if (siteStatus[i] != DBStatus[i]) {
//                     console.log(siteStatus[i]);
//                     console.log(DBStatus[i]);
//                 }
//                 expect(siteStatus[i]).toMatch(DBStatus[i]);


//                 //  Plan Name Column
//                 sitePlanName[i] = sitePlanName[i].replace(/\n/g, '').replace(/\s+/g, '').replace(/\(/, '(');
//                 DBPlanName[i] = (`${DBPlanName[i]}(${DBPlanInterval[i]})`).replace(/\s+/g, '').replace(/\(/, '(');;
//                 if (sitePlanName[i] != sitePlanName[i]) {
//                     console.log(sitePlanName[i]);
//                     console.log(DBPlanName[i]);
//                 }
//                 expect(sitePlanName[i]).toMatch(DBPlanName[i]);


//                 // Price Column
//                 sitePrice[i] = sitePrice[i].replace(/$/g, '')
//                 if (sitePrice[i] != DBPrice[i]) {
//                     console.log(sitePrice[i]);
//                     console.log(DBPrice[i]);
//                 }
//                 expect(sitePrice[i]).toMatch(DBPrice[i]);


//                 //  Created On Column
//                 if (siteCreatedOn[i] != DBCreatedOn[i]) {
//                     console.log(siteCreatedOn[i]);
//                     console.log(DBCreatedOn[i]);
//                 }
//                 expect(siteCreatedOn[i]).toMatch(DBCreatedOn[i]);


//                 //  Product Type
//                 if (siteProductType[i] != DBProductType[i]) {
//                     console.log(siteProductType[i]);
//                     console.log(DBProductType[i]);
//                 }
//                 expect(siteProductType[i]).toMatch(DBProductType[i]);


//                 //  Provision Type
//                 if (siteProvisionType[i] != DBProvisionType[i]) {
//                     console.log(siteProvisionType[i]);
//                     console.log(DBProvisionType[i]);
//                 }
//                 expect(siteProvisionType[i]).toMatch(DBProvisionType[i]);

//                 //  Support Type
//                 if (siteSupportType[i] != DBSupportType[i]) {
//                     console.log(siteSupportType[i]);
//                     console.log(DBSupportType[i]);
//                 }
//                 expect(siteSupportType[i]).toMatch(DBSupportType[i]);

//                 //  Created By column
//                 if (siteCreatedBy[i] != DBCreatedBy[i]) {
//                     console.log(siteCreatedBy[i]);
//                     console.log(DBCreatedBy[i]);

//                 }
//                 expect(siteCreatedBy[i]).toMatch(DBCreatedBy[i]);



//                 //  Tenant Id Column
//                 if (siteTenantId[i] != DBTenantId[i]) {
//                     console.log(siteTenantId[i]);
//                     console.log(DBTenantId[i]);
//                 }
//                 expect(siteTenantId[i]).toMatch(DBTenantId[i]);


//             }

//         });


//         test('TC_Verify_CreatedOn_Range_Custom_DB', async ({ }) => {

//             const { page, table, filter, pagination, functions } = await defaultBrowser();

//             await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//             await page.locator('.body-section').first().waitFor({ state: 'visible' });
//             await page.waitForTimeout(3000);

//             const customRange = '1/1/2025 - 12/31/2025';

//             // Apply custom range
//             await filter.setCustomRange(customRange);
//             await page.waitForTimeout(2000);

//             // Parse range
//             const [start, end] = customRange.split('-').map(x => x.trim());

//             const [sm, sd, sy] = start.split('/');
//             const [em, ed, ey] = end.split('/');

//             const startDate = new Date(Number(sy), Number(sm) - 1, Number(sd));
//             const endDate = new Date(Number(ey), Number(em) - 1, Number(ed));



//             let data = await getData(`${await DBDateFormat(startDate)} 00:00:00`, `${await DBDateFormat(endDate)} 23:59:59`, '', '', '1,2', '', '', '', '', '', '');   // ✅ array
//             if (!data) {
//                 return;
//             }
//             let NoOfData: number = 0;

//             const DBCustomerName = data.map(item => item.CustomerName);
//             const DBEmail = data.map(item => item.Email);
//             const DBTenantName = data.map(item => item.TenantName);
//             const DBKnownCompany = data.map(item => item.KnownCompany);
//             const DBStatus = data.map(item => item.Status);
//             const DBPlanName = data.map(item => item.SubscriptionPlanName);
//             const DBPlanInterval = data.map(item => item.PaymentInterval);
//             let DBPrice = data.map(item => item.Price);
//             DBPrice = DBPrice.map(v => `$${v.toFixed(2)}`);
//             const DBCreatedOn = data.map(item => item.CreatedOn);
//             const DBProductType = data.map(item => item.ProductType);
//             const DBProvisionType = data.map(item => item.ProvisionType);
//             const DBSupportType = data.map(item => item.ServiceType);
//             const DBCreatedBy = data.map(item => item.CreatedUserName);
//             let DBTenantId = data.map(item => item.TenantId);
//             DBTenantId = DBTenantId.map(item => item.toLowerCase());



//             const siteCustomerName: string[] = []
//             const siteTenantName: string[] = []
//             const siteKnownCompany: string[] = []
//             const siteStatus: string[] = []
//             const sitePlanName: string[] = []
//             const sitePrice: string[] = []
//             const siteCreatedOn: string[] = []
//             const siteProductType: string[] = []
//             const siteProvisionType: string[] = []
//             const siteSupportType: string[] = []
//             const siteCreatedBy: string[] = []
//             const siteTenantId: string[] = []





//             await functions.SiteDataInArray(siteCustomerName, siteTenantName, siteKnownCompany, siteStatus, sitePlanName,
//                 sitePrice, siteCreatedOn, siteProductType, siteProvisionType, siteSupportType, siteCreatedBy, siteTenantId)




//             for (let i = 0; i < siteCustomerName.length; i++) {


//                 // Customer Name Column
//                 siteCustomerName[i] = siteCustomerName[i].replace(/\n/g, '').replace(/\s+/g, '').replace(/\(/, '(');;
//                 DBCustomerName[i] = (`${DBCustomerName[i]}(${DBEmail[i]})`).replace(/\s+/g, '').replace(/\(/, '(');;

//                 if (siteCustomerName[i] != DBCustomerName[i]) {
//                     console.log(siteCustomerName[i])
//                     console.log(DBCustomerName[i])
//                 }

//                 expect(siteCustomerName[i]).toBe(DBCustomerName[i]);


//                 //  Tenant Name
//                 if (siteTenantName[i] != DBTenantName[i]) {
//                     console.log(siteTenantName[i])
//                     console.log(DBTenantName[i])
//                 }

//                 expect(siteTenantName[i]).toMatch(DBTenantName[i]);

//                 //  Known Company
//                 if (siteKnownCompany[i] != DBKnownCompany[i]) {
//                     console.log(siteKnownCompany[i])
//                     console.log(DBKnownCompany[i])
//                 }
//                 expect(siteKnownCompany[i]).toMatch(DBKnownCompany[i]);


//                 //  Status Column
//                 if (siteStatus[i] != DBStatus[i]) {
//                     console.log(siteStatus[i]);
//                     console.log(DBStatus[i]);
//                 }
//                 expect(siteStatus[i]).toMatch(DBStatus[i]);


//                 //  Plan Name Column
//                 sitePlanName[i] = sitePlanName[i].replace(/\n/g, '').replace(/\s+/g, '').replace(/\(/, '(');
//                 DBPlanName[i] = (`${DBPlanName[i]}(${DBPlanInterval[i]})`).replace(/\s+/g, '').replace(/\(/, '(');;
//                 if (sitePlanName[i] != sitePlanName[i]) {
//                     console.log(sitePlanName[i]);
//                     console.log(DBPlanName[i]);
//                 }
//                 expect(sitePlanName[i]).toMatch(DBPlanName[i]);


//                 // Price Column
//                 sitePrice[i] = sitePrice[i].replace(/$/g, '')
//                 if (sitePrice[i] != DBPrice[i]) {
//                     console.log(sitePrice[i]);
//                     console.log(DBPrice[i]);
//                 }
//                 expect(sitePrice[i]).toMatch(DBPrice[i]);


//                 //  Created On Column
//                 if (siteCreatedOn[i] != DBCreatedOn[i]) {
//                     console.log(siteCreatedOn[i]);
//                     console.log(DBCreatedOn[i]);
//                 }
//                 expect(siteCreatedOn[i]).toMatch(DBCreatedOn[i]);


//                 //  Product Type
//                 if (siteProductType[i] != DBProductType[i]) {
//                     console.log(siteProductType[i]);
//                     console.log(DBProductType[i]);
//                 }
//                 expect(siteProductType[i]).toMatch(DBProductType[i]);


//                 //  Provision Type
//                 if (siteProvisionType[i] != DBProvisionType[i]) {
//                     console.log(siteProvisionType[i]);
//                     console.log(DBProvisionType[i]);
//                 }
//                 expect(siteProvisionType[i]).toMatch(DBProvisionType[i]);

//                 //  Support Type
//                 if (siteSupportType[i] != DBSupportType[i]) {
//                     console.log(siteSupportType[i]);
//                     console.log(DBSupportType[i]);
//                 }
//                 expect(siteSupportType[i]).toMatch(DBSupportType[i]);

//                 //  Created By column
//                 if (siteCreatedBy[i] != DBCreatedBy[i]) {
//                     console.log(siteCreatedBy[i]);
//                     console.log(DBCreatedBy[i]);

//                 }
//                 expect(siteCreatedBy[i]).toMatch(DBCreatedBy[i]);


//                 //  Tenant Id Column
//                 if (siteTenantId[i] != DBTenantId[i]) {
//                     console.log(siteTenantId[i]);
//                     console.log(DBTenantId[i]);
//                 }
//                 expect(siteTenantId[i]).toMatch(DBTenantId[i]);


//             }

//         });


//         test('TC_Verify_CreatedOn_Range_Today', async ({ }) => {

//             const { page, functions, filter, pagination } = await defaultBrowser();

//             await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//             await page.locator('.body-section').first().waitFor({ state: 'visible' });
//             await page.waitForTimeout(3000);

//             // Apply "Today" filter
//             await filter.filterBtn.click();
//             await page.waitForTimeout(2000);

//             await page.locator('//*[@id="morefilters-dialog_dialog-content"]/div[1]/div[2]/span/span[2]').click();
//             await page.waitForTimeout(500);

//             await page.locator('.e-list-item').first().click(); // Today
//             await filter.closeMoreFilterDialog.first().click();
//             await page.waitForTimeout(2000);

//             // Date range
//             const endDate = new Date();
//             const startDate = new Date();

//             let allDates: string[] = [];

//             // Collect all dates
//             await functions.dataContainsInColumn(7, allDates)

//             // Validate each date\
//             for (let i = 0; i < allDates.length; i++) {
//                 const covertDate = new Date(allDates[i]);

//                 if ((endDate >= covertDate || startDate <= covertDate) === false) {
//                     console.log('Created On not Functioning Properly')
//                 }
//                 else {
//                     expect(endDate >= covertDate || startDate <= covertDate).toBe(true)
//                 }

//             }

//             console.log('Created On Functioning Properly')


//         });


//         test('TC_Verify_CreatedOn_Range_Last2Days', async ({ }) => {

//             const { page, table, filter, pagination } = await defaultBrowser();

//             await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//             await page.locator('.body-section').first().waitFor({ state: 'visible' });
//             await page.waitForTimeout(3000);

//             // Apply filter
//             await filter.filterBtn.click();
//             await page.waitForTimeout(2000);

//             await page.locator('//*[@id="morefilters-dialog_dialog-content"]/div[1]/div[2]/span/span[2]').click();
//             await page.waitForTimeout(500);

//             await page.locator('.e-list-item').nth(1).click(); // Last 2 Days
//             await filter.closeMoreFilterDialog.first().click();
//             await page.waitForTimeout(2000);

//             // Date range
//             const endDate = new Date();
//             const startDate = new Date();
//             startDate.setDate(endDate.getDate() - 1);

//             let allDates: string[] = [];

//             // Collect data
//             while (true) {
//                 const rows = await table.rowCells7.allInnerTexts();
//                 allDates.push(...rows);

//                 if (await pagination.IsNextPageDisabled.isVisible()) break;

//                 await pagination.goToNextPageBtn.click();
//                 await page.waitForTimeout(2000);
//             }

//             // Validate
//             for (let i = 0; i < allDates.length; i++) {
//                 const covertDate = new Date(allDates[i]);

//                 if ((endDate >= covertDate || startDate <= covertDate) === false) {
//                     console.log('Created On not Functioning Properly')
//                 }
//                 else {
//                     expect(endDate >= covertDate || startDate <= covertDate).toBe(true)
//                 }

//             }

//             console.log('Created On Functioning Properly')

//         });


//         test('TC_Verify_CreatedOn_Range_ThisWeek', async ({ }) => {

//             const { page, table, filter, pagination } = await defaultBrowser();

//             await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//             await page.locator('.body-section').first().waitFor({ state: 'visible' });
//             await page.waitForTimeout(3000);

//             // Apply filter
//             await filter.filterBtn.click();
//             await page.waitForTimeout(2000);

//             await page.locator('//*[@id="morefilters-dialog_dialog-content"]/div[1]/div[2]/span/span[2]').click();
//             await page.waitForTimeout(500);

//             await page.locator('.e-list-item').nth(2).click(); // This Week
//             await filter.closeMoreFilterDialog.first().click();
//             await page.waitForTimeout(2000);

//             // Compute week start (Sunday or Monday based on JS)
//             const endDate = new Date();
//             const startDate = new Date();
//             startDate.setDate(endDate.getDate() - endDate.getDay());

//             let allDates: string[] = [];

//             // Collect data
//             while (true) {

//                 const rows = await table.rowCells7.allInnerTexts();
//                 allDates.push(...rows);

//                 if (await pagination.IsNextPageDisabled.isVisible()) break;

//                 await pagination.goToNextPageBtn.click();
//                 await page.waitForTimeout(2000);
//             }

//             // Validate
//             for (let i = 0; i < allDates.length; i++) {
//                 const covertDate = new Date(allDates[i]);

//                 if ((endDate >= covertDate || startDate <= covertDate) === false) {
//                     console.log('Created On not Functioning Properly')
//                 }
//                 else {
//                     expect(endDate >= covertDate || startDate <= covertDate).toBe(true)
//                 }

//             }

//             console.log('Created On Functioning Properly')
//         });


//         test('TC_Verify_CreatedOn_Range_Last7Days', async ({ }) => {

//             const { page, table, filter, pagination } = await defaultBrowser();

//             await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//             await page.locator('.body-section').first().waitFor({ state: 'visible' });
//             await page.waitForTimeout(3000);

//             // Apply filter
//             await filter.filterBtn.click();
//             await page.waitForTimeout(2000);

//             await page.locator('//*[@id="morefilters-dialog_dialog-content"]/div[1]/div[2]/span/span[2]').click();
//             await page.waitForTimeout(500);

//             await page.locator('.e-list-item').nth(3).click(); // Last 7 Days
//             await filter.closeMoreFilterDialog.first().click();
//             await page.waitForTimeout(2000);

//             const endDate = new Date();
//             const startDate = new Date();
//             startDate.setDate(endDate.getDate() - 6); // last 7 days

//             let allDates: string[] = [];

//             // Collect data across pages
//             while (true) {
//                 const rows = await table.rowCells7.allInnerTexts();
//                 allDates.push(...rows);

//                 if (await pagination.IsNextPageDisabled.isVisible()) break;

//                 await pagination.goToNextPageBtn.click();
//                 await page.waitForTimeout(2000);
//             }

//             // Validate dates
//             for (let i = 0; i < allDates.length; i++) {
//                 const covertDate = new Date(allDates[i]);

//                 if ((endDate >= covertDate || startDate <= covertDate) === false) {
//                     console.log('Created On not Functioning Properly')
//                 }
//                 else {
//                     expect(endDate >= covertDate || startDate <= covertDate).toBe(true)
//                 }

//             }

//             console.log('Created On Functioning Properly')

//         });


//         test('TC_Verify_CreatedOn_Range_ThisMonth', async ({ }) => {

//             const { page, table, filter, pagination } = await defaultBrowser();

//             await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//             await page.locator('.body-section').first().waitFor({ state: 'visible' });
//             await page.waitForTimeout(3000);

//             // Apply filter
//             await filter.filterBtn.click();
//             await page.waitForTimeout(2000);

//             await page.locator('//*[@id="morefilters-dialog_dialog-content"]/div[1]/div[2]/span/span[2]').click();
//             await page.waitForTimeout(500);

//             await page.locator('.e-list-item').nth(4).click(); // This Month
//             await filter.closeMoreFilterDialog.first().click();
//             await page.waitForTimeout(2000);

//             const endDate = new Date();

//             // Start of month
//             const startDate = new Date(endDate.getFullYear(), endDate.getMonth(), 1);

//             let allDates: string[] = [];

//             // Collect data
//             while (true) {
//                 const rows = await table.rowCells7.allInnerTexts();
//                 allDates.push(...rows);

//                 if (await pagination.IsNextPageDisabled.isVisible()) break;

//                 await pagination.goToNextPageBtn.click();
//                 await page.waitForTimeout(2000);
//             }

//             // Validate
//             for (let i = 0; i < allDates.length; i++) {
//                 const covertDate = new Date(allDates[i]);

//                 if ((endDate >= covertDate || startDate <= covertDate) === false) {
//                     console.log('Created On not Functioning Properly')
//                 }
//                 else {
//                     expect(endDate >= covertDate || startDate <= covertDate).toBe(true)
//                 }

//             }

//             console.log('Created On Functioning Properly')

//         });


//         test('TC_Verify_CreatedOn_Range_Last30Days', async ({ }) => {

//             const { page, table, filter, pagination } = await defaultBrowser();

//             await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//             await page.locator('.body-section').first().waitFor({ state: 'visible' });
//             await page.waitForTimeout(3000);

//             // Apply filter
//             await filter.filterBtn.click();
//             await page.waitForTimeout(2000);

//             await page.locator('//*[@id="morefilters-dialog_dialog-content"]/div[1]/div[2]/span/span[2]').click();
//             await page.waitForTimeout(500);

//             await page.locator('.e-list-item').nth(5).click(); // Last 30 Days
//             await filter.closeMoreFilterDialog.first().click();
//             await page.waitForTimeout(2000);

//             const endDate = new Date();
//             const startDate = new Date();
//             startDate.setDate(endDate.getDate() - 30);

//             let allDates: string[] = [];

//             // Collect data
//             while (true) {
//                 const rows = await table.rowCells7.allInnerTexts();
//                 allDates.push(...rows);

//                 if (await pagination.IsNextPageDisabled.isVisible()) break;

//                 await pagination.goToNextPageBtn.click();
//                 await page.waitForTimeout(2000);
//             }

//             // Validate
//             for (let i = 0; i < allDates.length; i++) {
//                 const covertDate = new Date(allDates[i]);

//                 if ((endDate >= covertDate || startDate <= covertDate) === false) {
//                     console.log('Created On not Functioning Properly')
//                 }
//                 else {
//                     expect(endDate >= covertDate || startDate <= covertDate).toBe(true)
//                 }

//             }

//             console.log('Created On Functioning Properly')

//         });


//         test('TC_Verify_CreatedOn_Range_LastMonth', async ({ }) => {

//             const { page, table, filter, pagination } = await defaultBrowser();

//             await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//             await page.locator('.body-section').first().waitFor({ state: 'visible' });
//             await page.waitForTimeout(3000);

//             // Apply filter
//             await filter.filterBtn.click();
//             await page.waitForTimeout(2000);

//             await page.locator('//*[@id="morefilters-dialog_dialog-content"]/div[1]/div[2]/span/span[2]').click();
//             await page.waitForTimeout(500);

//             await page.locator('.e-list-item').nth(6).click(); // Last Month
//             await filter.closeMoreFilterDialog.first().click();
//             await page.waitForTimeout(2000);

//             // Proper last month range
//             const today = new Date();
//             const startDate = new Date(today.getFullYear(), today.getMonth() - 1, 1);
//             const endDate = new Date(today.getFullYear(), today.getMonth(), 0);

//             let allDates: string[] = [];

//             // Collect data
//             while (true) {

//                 const rows = await table.rowCells7.allInnerTexts();
//                 allDates.push(...rows);

//                 if (await pagination.IsNextPageDisabled.isVisible()) break;

//                 await pagination.goToNextPageBtn.click();
//                 await page.waitForTimeout(2000);
//             }

//             // Validate
//             for (let i = 0; i < allDates.length; i++) {
//                 const covertDate = new Date(allDates[i]);

//                 if ((endDate >= covertDate || startDate <= covertDate) === false) {
//                     console.log('Created On not Functioning Properly')
//                 }
//                 else {
//                     expect(endDate >= covertDate || startDate <= covertDate).toBe(true)
//                 }

//             }

//             console.log('Created On Functioning Properly')

//         });


//         test('TC_Verify_CreatedOn_Range_Last90Days', async ({ }) => {

//             const { page, table, filter, pagination } = await defaultBrowser();

//             await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//             await page.locator('.body-section').first().waitFor({ state: 'visible' });
//             await page.waitForTimeout(3000);

//             // Apply filter
//             await filter.filterBtn.click();
//             await page.waitForTimeout(2000);

//             await page.locator('//*[@id="morefilters-dialog_dialog-content"]/div[1]/div[2]/span/span[2]').click();
//             await page.waitForTimeout(500);

//             await page.locator('.e-list-item').nth(7).click(); // Last 90 Days
//             await filter.closeMoreFilterDialog.first().click();
//             await page.waitForTimeout(2000);

//             const endDate = new Date();
//             const startDate = new Date();
//             startDate.setDate(endDate.getDate() - 90);

//             let allDates: string[] = [];

//             // Collect data
//             while (true) {

//                 const rows = await table.rowCells7.allInnerTexts();
//                 allDates.push(...rows);

//                 if (await pagination.IsNextPageDisabled.isVisible()) break;

//                 await pagination.goToNextPageBtn.click();
//                 await page.waitForTimeout(2000);
//             }

//             // Validate
//             for (let i = 0; i < allDates.length; i++) {
//                 const covertDate = new Date(allDates[i]);

//                 if ((endDate >= covertDate || startDate <= covertDate) === false) {
//                     console.log('Created On not Functioning Properly')
//                 }
//                 else {
//                     expect(endDate >= covertDate || startDate <= covertDate).toBe(true)
//                 }

//             }

//             console.log('Created On Functioning Properly')

//         });


//         test('TC_Verify_CreatedOn_Range_Custom', async ({ }) => {

//             const { page, table, filter, pagination } = await defaultBrowser();

//             await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//             await page.locator('.body-section').first().waitFor({ state: 'visible' });
//             await page.waitForTimeout(3000);

//             const customRange = '1/1/2025 - 12/31/2025';

//             // Apply custom range
//             await filter.setCustomRange(customRange);
//             await page.waitForTimeout(2000);

//             // Parse range
//             const [start, end] = customRange.split('-').map(x => x.trim());

//             const [sm, sd, sy] = start.split('/');
//             const [em, ed, ey] = end.split('/');

//             const startDate = new Date(Number(sy), Number(sm) - 1, Number(sd));
//             const endDate = new Date(Number(ey), Number(em) - 1, Number(ed));

//             let allDates: string[] = [];

//             // Collect data
//             while (true) {

//                 const rows = await table.rowCells7.allInnerTexts();
//                 allDates.push(...rows);

//                 if (await pagination.IsNextPageDisabled.isVisible()) break;

//                 await pagination.goToNextPageBtn.click();
//                 await page.waitForTimeout(2000);
//             }

//             // Validate
//             for (let i = 0; i < allDates.length; i++) {
//                 const covertDate = new Date(allDates[i]);

//                 if ((endDate >= covertDate || startDate <= covertDate) === false) {
//                     console.log('Created On not Functioning Properly')
//                 }
//                 else {
//                     expect(endDate >= covertDate || startDate <= covertDate).toBe(true)
//                 }

//             }

//             console.log('Created On Functioning Properly')

//         });


//     })

//     test.describe('Checkbox Filter', () => {

//         test('TC_Verify_Show_Internal_Tenants_Filter_Using_Database', async () => {


//             const { browser, page, moreLocators, filter, table, functions, pagination } = await defaultBrowser();
//             await page.goto(site.Dev_BoldBI_TenantDetail), { waitUntil: 'load' }
//             await page.locator('.body-section').nth(0).waitFor({ state: 'visible' });
//             await page.waitForTimeout(2000);
//             const DBFilterOption: string[] = ['0', '1']


//             let startDate: Date = new Date();
//             startDate.setDate(startDate.getDate() - 29)
//             let EndDate: Date = new Date()
//             EndDate.getDate()



//             for (let i = 0; i < DBFilterOption.length; i++) {


//                 const data = await getData(`${await DBDateFormat(startDate)} 00:00:00`, `${await DBDateFormat(EndDate)} 23:59:59`, '', '', DBFilterOption[i], '', '', '', '', '', '');   // ✅ array

//                 if (!data) {
//                     return;
//                 }



//                 let NoOfData: number = 0;


//                 const DBCustomerName = data.map(item => item.CustomerName);
//                 const DBEmail = data.map(item => item.Email);
//                 const DBTenantName = data.map(item => item.TenantName);
//                 const DBKnownCompany = data.map(item => item.KnownCompany);
//                 const DBStatus = data.map(item => item.Status);
//                 const DBPlanName = data.map(item => item.SubscriptionPlanName);
//                 const DBPlanInterval = data.map(item => item.PaymentInterval);
//                 let DBPrice = data.map(item => item.Price);
//                 DBPrice = DBPrice.map(v => `$${v.toFixed(2)}`);
//                 const DBCreatedOn = data.map(item => item.CreatedOn);
//                 const DBProductType = data.map(item => item.ProductType);
//                 const DBProvisionType = data.map(item => item.ProvisionType);
//                 const DBSupportType = data.map(item => item.ServiceType);
//                 const DBCreatedBy = data.map(item => item.CreatedUserName);
//                 let DBTenantId = data.map(item => item.TenantId);
//                 DBTenantId = DBTenantId.map(item => item.toLowerCase());

//                 const siteCustomerName: string[] = [];
//                 const siteTenantName: string[] = [];
//                 const siteKnownCompany: string[] = [];
//                 const siteStatus: string[] = [];
//                 const sitePlanName: string[] = [];
//                 const sitePrice: string[] = [];
//                 const siteCreatedOn: string[] = [];
//                 const siteProductType: string[] = [];
//                 const siteProvisionType: string[] = [];
//                 const siteSupportType: string[] = [];
//                 const siteCreatedBy: string[] = [];
//                 const siteTenantId: string[] = [];

//                 await page.goto(site.Dev_BoldBI_TenantDetail), { waitUntil: 'load' }
//                 await page.locator('.body-section').nth(0).waitFor({ state: 'visible' });;
//                 await filter.setCustomRange(`${await siteDateFormat(startDate)} - ${await siteDateFormat(EndDate)}`)

//                 // await functions.dataContainsInColumn(1,siteCustomerName);
//                 // await pagination.FirstPageBtn.click();
//                 // await page.waitForTimeout(3000)
//                 await functions.SiteDataInArray(siteCustomerName, siteTenantName, siteKnownCompany, siteStatus, sitePlanName,
//                     sitePrice, siteCreatedOn, siteProductType, siteProvisionType, siteSupportType, siteCreatedBy, siteTenantId)


//                 // console.log(siteCustomerName.length)
//                 // console.log(DBCustomerName.length)



//                 for (let i = 0; i < siteCustomerName.length; i++) {


//                     // Customer Name Column
//                     siteCustomerName[i] = siteCustomerName[i].replace(/\n/g, '').replace(/\s+/g, '').replace(/\(/, '(');;
//                     DBCustomerName[i] = (`${DBCustomerName[i]}(${DBEmail[i]})`).replace(/\s+/g, '').replace(/\(/, '(');;

//                     if (siteCustomerName[i] != DBCustomerName[i]) {
//                         console.log(siteCustomerName[i])
//                         console.log(DBCustomerName[i])
//                     }

//                     expect(siteCustomerName[i]).toBe(DBCustomerName[i]);


//                     //  Tenant Name
//                     if (siteTenantName[i] != DBTenantName[i]) {
//                         console.log(siteTenantName[i])
//                         console.log(DBTenantName[i])
//                     }

//                     expect(siteTenantName[i]).toMatch(DBTenantName[i]);

//                     //  Known Company
//                     if (siteKnownCompany[i] != DBKnownCompany[i]) {
//                         console.log(siteKnownCompany[i])
//                         console.log(DBKnownCompany[i])
//                     }
//                     expect(siteKnownCompany[i]).toMatch(DBKnownCompany[i]);


//                     //  Status Column
//                     if (siteStatus[i] != DBStatus[i]) {
//                         console.log(siteStatus[i]);
//                         console.log(DBStatus[i]);
//                     }
//                     expect(siteStatus[i]).toMatch(DBStatus[i]);


//                     //  Plan Name Column
//                     sitePlanName[i] = sitePlanName[i].replace(/\n/g, '').replace(/\s+/g, '').replace(/\(/, '(');
//                     DBPlanName[i] = (`${DBPlanName[i]}(${DBPlanInterval[i]})`).replace(/\s+/g, '').replace(/\(/, '(');;
//                     if (sitePlanName[i] != sitePlanName[i]) {
//                         console.log(sitePlanName[i]);
//                         console.log(DBPlanName[i]);
//                     }
//                     expect(sitePlanName[i]).toMatch(DBPlanName[i]);


//                     // Price Column
//                     sitePrice[i] = sitePrice[i].replace(/$/g, '')
//                     if (sitePrice[i] != DBPrice[i]) {
//                         console.log(sitePrice[i]);
//                         console.log(DBPrice[i]);
//                     }
//                     expect(sitePrice[i]).toMatch(DBPrice[i]);


//                     //  Created On Column
//                     if (siteCreatedOn[i] != DBCreatedOn[i]) {
//                         console.log(siteCreatedOn[i]);
//                         console.log(DBCreatedOn[i]);
//                     }
//                     expect(siteCreatedOn[i]).toMatch(DBCreatedOn[i]);


//                     //  Product Type
//                     if (siteProductType[i] != DBProductType[i]) {
//                         console.log(siteProductType[i]);
//                         console.log(DBProductType[i]);
//                     }
//                     expect(siteProductType[i]).toMatch(DBProductType[i]);


//                     //  Provision Type
//                     if (siteProvisionType[i] != DBProvisionType[i]) {
//                         console.log(siteProvisionType[i]);
//                         console.log(DBProvisionType[i]);
//                     }
//                     expect(siteProvisionType[i]).toMatch(DBProvisionType[i]);

//                     //  Support Type
//                     if (siteSupportType[i] != DBSupportType[i]) {
//                         console.log(siteSupportType[i]);
//                         console.log(DBSupportType[i]);
//                     }
//                     expect(siteSupportType[i]).toMatch(DBSupportType[i]);

//                     //  Created By column
//                     if (siteCreatedBy[i] != DBCreatedBy[i]) {
//                         console.log(siteCreatedBy[i]);
//                         console.log(DBCreatedBy[i]);

//                     }
//                     expect(siteCreatedBy[i]).toMatch(DBCreatedBy[i]);



//                     //  Tenant Id Column
//                     if (siteTenantId[i] != DBTenantId[i]) {
//                         console.log(siteTenantId[i]);
//                         console.log(DBTenantId[i]);
//                     }
//                     expect(siteTenantId[i]).toMatch(DBTenantId[i]);


//                 }

//                 await filter.filterBtn.click()
//                 await filter.OpenDropdown.nth(0).click();
//                 await page.waitForTimeout(1000);


//             }

//         });

//     })

// })

// test.describe('Testcases automated within site', () => {

//     test.describe('Column Sorting', () => {

//         test('TC_Verify_Default_DateRange_Applied_On_CreatedOn_Filter', async ({ }) => {

//             const { page, table, pagination, functions, filter } = await defaultBrowser();

//             await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//             await page.locator('.body-section').nth(0).waitFor({ state: 'visible' });

//             await page.waitForTimeout(2000);

//             let endDate = new Date(); // today
//             let startDate: Date = new Date(endDate);

//             startDate.setDate(startDate.getDate() - 30); // last 30 days


//             let allDates: string[] = [];
//             await functions.dataContainsInColumn(7, allDates)

//             // Validate each date falls within range
//             for (let i = 0; i < allDates.length; i++) {
//                 const covertDate = new Date(allDates[i]);

//                 if ((endDate >= covertDate || startDate <= covertDate) === false) {
//                     console.log('Created On not Functioning Properly');
//                 }
//                 else {
//                     expect(endDate >= covertDate || startDate <= covertDate).toBe(true)
//                 }

//             }



//             await filter.SetOneYearRange();

//             await filter.filterBtn.click();
//             expect(await page.locator('//*[@id="morefilters-dialog_dialog-content"]/div[2]/div[2]/div/div/span[4]').nth(0).isVisible());
//             await page.waitForTimeout(2000);

//             await filter.closeMoreFilterDialog.click();
//             await page.waitForTimeout(2000);

//             await pagination.FirstPageBtn.click();
//             await page.waitForTimeout(2000);


//             // set the Created On Filter 
//             await filter.SetOneYearRange();
//             await page.waitForTimeout(2000)



//             // Click Reset
//             await filter.filterBtn.click();
//             await page.waitForTimeout(2000);

//             await filter.SelectRange.nth(0).click()
//             const ClearFilter = page.locator('.e-clear-icon').nth(0);
//             if (await ClearFilter.isVisible()) {
//                 await ClearFilter.click();
//             }


//             // Logging (No logic change)
//             if (await filter.SelectRange.nth(0).inputValue() != '') {
//                 console.log(await filter.SelectRange.nth(0).inputValue());
//             }

//             console.log(await filter.SelectRange.nth(0).inputValue());

//             // Final Assertions
//             expect(await filter.SelectRange.nth(0).inputValue()).toBe('');


//             await filter.closeMoreFilterDialog.click();
//             await page.waitForTimeout(2000);



//             await pagination.FirstPageBtn.click();
//             await page.waitForTimeout(2000);


//             allDates = [];
//             await functions.dataContainsInColumn(7, allDates)

//             // Validate each date falls within range
//             for (let i = 0; i < allDates.length; i++) {
//                 const covertDate = new Date(allDates[i]);

//                 if ((endDate >= covertDate || startDate <= covertDate) === false) {
//                     console.log('Created On not Functioning Properly')
//                     expect(endDate >= covertDate || startDate <= covertDate).toBe(true)
//                 }
//                 else {

//                     console.log('Created On Functioning Properly');
//                 }

//             }


//         });


//         test('TC_Verify_Customer_Name_Column_sorting', async ({ }) => {

//             const { browser, page, table, pagination, filter, functions } = await defaultBrowser();

//             await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//             await page.locator('.body-section').nth(0).waitFor({ state: 'visible' });
//             await page.waitForTimeout(3000);

//             const ColumnNo = 1;

//             // Capture initial sort state
//             const SortType1 = await table.columnHeader.nth(ColumnNo - 1).getAttribute("aria-sort");
//             console.log(`Initial Sort Type: ${SortType1}`);

//             let defaultOrder: string[] = [];

//             // Get full dataset
//             await functions.dataContainsInColumn(ColumnNo, defaultOrder);

//             // Build expected ascending order
//             const ExpectAcsendingOrder = defaultOrder.sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));

//             // Clean values
//             for (let i = 0; i < defaultOrder.length; i++) {
//                 defaultOrder[i] = defaultOrder[i].split('\n')[0];
//             }

//             await pagination.FirstPageBtn.click();
//             await page.waitForTimeout(3000);

//             // Apply ascending sort
//             await table.columnHeader.nth(ColumnNo - 1).click();
//             await page.waitForTimeout(3000);

//             const SortType2 = await table.columnHeader.nth(ColumnNo - 1).getAttribute("aria-sort");
//             console.log(`Ascending Sort Type: ${SortType2}`);

//             const ActualAcsendingOrder: string[] = [];

//             await functions.dataContainsInColumn(ColumnNo, ActualAcsendingOrder);

//             // Clean UI data
//             for (let i = 0; i < ActualAcsendingOrder.length; i++) {
//                 ActualAcsendingOrder[i] = ActualAcsendingOrder[i].split('\n')[0];
//             }

//             console.log(ExpectAcsendingOrder)
//             console.log(ActualAcsendingOrder)

//             expect(ExpectAcsendingOrder).toStrictEqual(ActualAcsendingOrder);


//             // Build expected descending order
//             const ExpectDescendingOrder: string[] = [];

//             for (let i = 0; i < ExpectAcsendingOrder.length; i++) {
//                 ExpectDescendingOrder[i] =
//                     ExpectAcsendingOrder[(ExpectAcsendingOrder.length - 1) - i];
//             }

//             await pagination.FirstPageBtn.click();
//             await page.waitForTimeout(3000);

//             // Apply descending sort
//             await table.columnHeader.nth(ColumnNo - 1).click();
//             await page.waitForTimeout(3000);

//             const SortType3 = await table.columnHeader.nth(ColumnNo - 1).getAttribute("aria-sort");
//             console.log(`Descending Sort Type: ${SortType3}`);

//             const ActualDesendingOrder: string[] = [];

//             await functions.dataContainsInColumn(ColumnNo, ActualDesendingOrder);

//             // Clean UI data
//             for (let i = 0; i < ActualDesendingOrder.length; i++) {
//                 ActualDesendingOrder[i] = ActualDesendingOrder[i].split('\n')[0];
//             }

//             expect(ExpectDescendingOrder).toStrictEqual(ActualDesendingOrder);

//         });


//         test('TC_Verify_TenantName_Column_sorting', async ({ }) => {
//             const { browser, page, table, pagination, filter, functions } = await defaultBrowser();

//             await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//             await page.locator('.body-section').nth(0).waitFor({ state: 'visible' });
//             await page.waitForTimeout(3000);

//             const ColumnNo = 2;

//             // Capture initial sort state
//             const SortType1 = await table.columnHeader.nth(ColumnNo - 1).getAttribute("aria-sort");
//             console.log(`Initial Sort Type: ${SortType1}`);

//             let defaultOrder: string[] = [];

//             // Get full dataset
//             await functions.dataContainsInColumn(ColumnNo, defaultOrder);

//             // Build expected ascending order
//             const ExpectAcsendingOrder = [...defaultOrder].sort((a, b) =>
//                 a.toLowerCase().localeCompare(b.toLowerCase())
//             );

//             // Clean values
//             for (let i = 0; i < defaultOrder.length; i++) {
//                 defaultOrder[i] = defaultOrder[i].split('\n')[0];
//             }

//             await pagination.FirstPageBtn.click();
//             await page.waitForTimeout(3000);

//             // Apply ascending sort
//             await table.columnHeader.nth(ColumnNo - 1).click();
//             await page.waitForTimeout(3000);

//             const SortType2 = await table.columnHeader.nth(ColumnNo - 1).getAttribute("aria-sort");
//             console.log(`Ascending Sort Type: ${SortType2}`);

//             const ActualAcsendingOrder: string[] = [];

//             await functions.dataContainsInColumn(ColumnNo, ActualAcsendingOrder);

//             // Clean UI data
//             for (let i = 0; i < ActualAcsendingOrder.length; i++) {
//                 ActualAcsendingOrder[i] = ActualAcsendingOrder[i].split('\n')[0];
//             }



//             expect(ExpectAcsendingOrder).toStrictEqual(ActualAcsendingOrder);


//             // Build expected descending order
//             const ExpectDescendingOrder: string[] = [];

//             for (let i = 0; i < ExpectAcsendingOrder.length; i++) {
//                 ExpectDescendingOrder[i] =
//                     ExpectAcsendingOrder[(ExpectAcsendingOrder.length - 1) - i];
//             }

//             await pagination.FirstPageBtn.click();
//             await page.waitForTimeout(3000);

//             // Apply descending sort
//             await table.columnHeader.nth(ColumnNo - 1).click();
//             await page.waitForTimeout(3000);

//             const SortType3 = await table.columnHeader.nth(ColumnNo - 1).getAttribute("aria-sort");
//             console.log(`Descending Sort Type: ${SortType3}`);

//             const ActualDesendingOrder: string[] = [];

//             await functions.dataContainsInColumn(ColumnNo, ActualDesendingOrder);

//             // Clean UI data
//             for (let i = 0; i < ActualDesendingOrder.length; i++) {
//                 ActualDesendingOrder[i] = ActualDesendingOrder[i].split('\n')[0];
//             }

//             expect(ExpectDescendingOrder).toStrictEqual(ActualDesendingOrder);

//         })


//         test('TC_Verify_Known_Company_Column_sorting', async ({ }) => {

//             const { page, table, pagination, filter, functions } = await defaultBrowser();

//             await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//             await page.locator('.body-section').first().waitFor({ state: 'visible' });
//             await page.waitForTimeout(3000);

//             await filter.SetOneYearRange();
//             await page.waitForTimeout(2000);

//             const ColumnNo = 3;

//             // Capture initial sort state
//             const initialSort = await table.columnHeader.nth(ColumnNo - 1).getAttribute("aria-sort");
//             console.log(`Initial Sort: ${initialSort}`);

//             let defaultOrder: string[] = [];

//             // Get full dataset
//             await functions.dataContainsInColumn(ColumnNo, defaultOrder);

//             // Expected ascending (clone to avoid mutation)
//             const expectedAsc = [...defaultOrder].sort((a, b) =>
//                 a.toLowerCase().localeCompare(b.toLowerCase())
//             );

//             await pagination.FirstPageBtn.click();
//             await page.waitForTimeout(3000);

//             // Apply ascending sort
//             await table.columnHeader.nth(ColumnNo - 1).click();
//             await page.waitForTimeout(3000);

//             const actualAsc: string[] = [];
//             await functions.dataContainsInColumn(ColumnNo, actualAsc);



//             expect(expectedAsc).toStrictEqual(actualAsc);


//             // Build descending
//             const expectedDesc = [...expectedAsc].reverse();

//             await pagination.FirstPageBtn.click();
//             await page.waitForTimeout(3000);

//             // Apply descending sort
//             await table.columnHeader.nth(ColumnNo - 1).click();
//             await page.waitForTimeout(3000);

//             const actualDesc: string[] = [];
//             await functions.dataContainsInColumn(ColumnNo, actualDesc);

//             expect(expectedDesc).toStrictEqual(actualDesc);

//         });


//         test('TC_Verify_Status_Column_sorting', async ({ }) => {

//             const { page, table, pagination, filter, functions } = await defaultBrowser();

//             await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//             await page.locator('.body-section').first().waitFor({ state: 'visible' });
//             await page.waitForTimeout(3000);

//             await filter.SetOneYearRange();
//             await page.waitForTimeout(2000);

//             const ColumnNo = 4;

//             // Capture initial sort state
//             const initialSort = await table.columnHeader.nth(ColumnNo - 1).getAttribute("aria-sort");
//             console.log(`Initial Sort: ${initialSort}`);

//             let defaultOrder: string[] = [];

//             // Get full dataset
//             await functions.dataContainsInColumn(ColumnNo, defaultOrder);

//             // Expected ascending order
//             const expectedAsc = [...defaultOrder].sort((a, b) =>
//                 a.toLowerCase().localeCompare(b.toLowerCase())
//             );

//             await pagination.FirstPageBtn.click();
//             await page.waitForTimeout(3000);

//             // Apply ascending sort
//             await table.columnHeader.nth(ColumnNo - 1).click();
//             await page.waitForTimeout(3000);

//             const actualAsc: string[] = [];
//             await functions.dataContainsInColumn(ColumnNo, actualAsc);


//             expect(expectedAsc).toStrictEqual(actualAsc);


//             // Build descending
//             const expectedDesc = [...expectedAsc].reverse();

//             await pagination.FirstPageBtn.click();
//             await page.waitForTimeout(3000);

//             // Apply descending sort
//             await table.columnHeader.nth(ColumnNo - 1).click();
//             await page.waitForTimeout(3000);

//             const actualDesc: string[] = [];
//             await functions.dataContainsInColumn(ColumnNo, actualDesc);


//             expect(expectedDesc).toStrictEqual(actualDesc);

//         });


//         test('TC_Verify_Plan Name_Column_sorting', async ({ }) => {
//             const { browser, page, table, pagination, filter, functions } = await defaultBrowser()
//             await page.goto(site.Dev_BoldBI_TenantDetail), { waitUntil: 'load' }
//             await page.locator('.body-section').nth(0).waitFor({ state: 'visible' });;
//             await page.waitForTimeout(6000)
//             const ColumnNo = 5;

//             // Get the sorting order type
//             const SortType1 = await table.columnHeader.nth(ColumnNo - 1).getAttribute("aria-sort");
//             console.log("initial sort type: " + SortType1);
//             await page.waitForTimeout(3000)

//             // The while loop stores values from the Tenant Name column in an empty array.
//             let defaultOrder: string[] = [];


//             await functions.dataContainsInColumn(ColumnNo, defaultOrder);
//             // Acsending Order verfication
//             const ExpectAcsendingOrder = defaultOrder.sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));


//             for (let i = 0; i < defaultOrder.length; i++) {
//                 defaultOrder[i] = defaultOrder[i].split('\n')[0];
//             }

//             // Go Back to First Page
//             await pagination.FirstPageBtn.click();
//             await page.waitForTimeout(4000);
//             // Again Click the column Header to sort Ascending Order
//             await table.columnHeader.nth(ColumnNo - 1).click();
//             await page.waitForTimeout(4000);

//             // Get the sorting order type
//             const SortType2 = await table.columnHeader.nth(ColumnNo - 1).getAttribute("aria-sort");
//             console.log("ascending sort type: " + SortType2);

//             // Get all data from the table
//             const ActualAcsendingOrder: string[] = [];
//             await functions.dataContainsInColumn(ColumnNo, ActualAcsendingOrder);

//             for (let i = 0; i < ActualAcsendingOrder.length; i++) {
//                 ActualAcsendingOrder[i] = ActualAcsendingOrder[i].split('\n')[0];
//             }

//             // comparing both the system sorting and site are equal 
//             expect(ExpectAcsendingOrder).toStrictEqual(ActualAcsendingOrder);


//             const ExpectDescendingOrder: string[] = [];
//             for (let i = 0; i < ExpectAcsendingOrder.length; i++) {
//                 ExpectDescendingOrder[i] = (ExpectAcsendingOrder[(ExpectAcsendingOrder.length - 1) - i])
//             }

//             // Go Back to First Page
//             await pagination.FirstPageBtn.click();
//             await page.waitForTimeout(4000);
//             // Again Click the column Header to sort Desending Order
//             await table.columnHeader.nth(ColumnNo - 1).click();
//             await page.waitForTimeout(4000);

//             // Get the sorting order type
//             const SortType3 = await table.columnHeader.nth(ColumnNo - 1).getAttribute("aria-sort");
//             console.log("sort type: " + SortType3);

//             // Get all data from the table
//             const ActualDesendingOrder: string[] = [];
//             await functions.dataContainsInColumn(ColumnNo, ActualDesendingOrder)

//             for (let i = 0; i < ActualDesendingOrder.length; i++) {
//                 ActualDesendingOrder[i] = ActualDesendingOrder[i].split('\n')[0];
//             }


//             // comparing both the system sorting and site are equal 
//             expect(ExpectDescendingOrder).toStrictEqual(ActualDesendingOrder)
//         })


//         test('TC_Verify_Pricing_column_sorting', async ({ }) => {
//             const { browser, page, table, pagination, filter, functions } = await defaultBrowser()
//             await page.goto(site.Dev_BoldBI_TenantDetail), { waitUntil: 'load' }
//             await page.locator('.body-section').nth(0).waitFor({ state: 'visible' });;
//             await page.waitForTimeout(6000)
//             const ColumnNo = 6;
//             await filter.SetOneYearRange();

//             // Get the sorting order type
//             const SortType1 = await table.columnHeader.nth(ColumnNo - 1).getAttribute("aria-sort");
//             console.log("initial sort type: " + SortType1);
//             await page.waitForTimeout(3000)

//             // The while loop stores values from the Tenant Name column in an empty array.
//             let defaultOrder: string[] = [];

//             await functions.dataContainsInColumn(ColumnNo, defaultOrder);
//             // Acsending Order verfication
//             const ExpectAcsendingOrder = defaultOrder.sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));


//             // Go Back to First Page
//             await pagination.FirstPageBtn.click();
//             await page.waitForTimeout(4000);
//             // Again Click the column Header to sort Ascending Order
//             await table.columnHeader.nth(ColumnNo - 1).click();
//             await page.waitForTimeout(4000);

//             // Get the sorting order type
//             const SortType2 = await table.columnHeader.nth(ColumnNo - 1).getAttribute("aria-sort");
//             console.log("ascending sort type: " + SortType2);

//             // Get all data from the table
//             const ActualAcsendingOrder: string[] = [];
//             await functions.dataContainsInColumn(ColumnNo, ActualAcsendingOrder);

//             // comparing both the system sorting and site are equal 
//             expect(ExpectAcsendingOrder).toStrictEqual(ActualAcsendingOrder);


//             const ExpectDescendingOrder: string[] = [];
//             for (let i = 0; i < ExpectAcsendingOrder.length; i++) {
//                 ExpectDescendingOrder[i] = (ExpectAcsendingOrder[(ExpectAcsendingOrder.length - 1) - i])
//             }

//             // Go Back to First Page
//             await pagination.FirstPageBtn.click();
//             await page.waitForTimeout(4000);
//             // Again Click the column Header to sort Desending Order
//             await table.columnHeader.nth(ColumnNo - 1).click();
//             await page.waitForTimeout(4000);

//             // Get the sorting order type
//             const SortType3 = await table.columnHeader.nth(ColumnNo - 1).getAttribute("aria-sort");
//             console.log("sort type: " + SortType3);

//             // Get all data from the table
//             const ActualDesendingOrder: string[] = [];
//             await functions.dataContainsInColumn(ColumnNo, ActualDesendingOrder)

//             // comparing both the system sorting and site are equal 
//             expect(ExpectDescendingOrder).toStrictEqual(ActualDesendingOrder)

//         })


//         test('TC_Verify_Pricing_Column_sorting', async ({ }) => {

//             const { page, table, pagination, filter, functions } = await defaultBrowser();

//             await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//             await page.locator('.body-section').first().waitFor({ state: 'visible' });
//             await page.waitForTimeout(3000);

//             await filter.SetOneYearRange();
//             await page.waitForTimeout(2000);

//             const ColumnNo = 6;

//             // Capture initial sort state
//             const initialSort = await table.columnHeader.nth(ColumnNo - 1).getAttribute("aria-sort");
//             console.log(`Initial Sort: ${initialSort}`);

//             let defaultOrder: string[] = [];

//             // Get full dataset
//             await functions.dataContainsInColumn(ColumnNo, defaultOrder);

//             // Numeric sorting (important for pricing)
//             const expectedAsc = [...defaultOrder].sort((a, b) =>
//                 a.localeCompare(b, undefined, { numeric: true })
//             );

//             await pagination.FirstPageBtn.click();
//             await page.waitForTimeout(3000);

//             // Apply ascending sort
//             await table.columnHeader.nth(ColumnNo - 1).click();
//             await page.waitForTimeout(3000);

//             const actualAsc: string[] = [];

//             await functions.dataContainsInColumn(ColumnNo, actualAsc);


//             expect(expectedAsc).toStrictEqual(actualAsc);


//             // Build descending
//             const expectedDesc = [...expectedAsc].reverse();

//             await pagination.FirstPageBtn.click();
//             await page.waitForTimeout(3000);

//             // Apply descending sort
//             await table.columnHeader.nth(ColumnNo - 1).click();
//             await page.waitForTimeout(3000);

//             const actualDesc: string[] = [];

//             await functions.dataContainsInColumn(ColumnNo, actualDesc);

//             expect(expectedDesc).toStrictEqual(actualDesc);

//         });


//         test('TC_Verify_CreatedOn_Column_sorting', async ({ }) => {

//             const { page, table, pagination, filter, functions } = await defaultBrowser();

//             await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//             await page.locator('.body-section').first().waitFor({ state: 'visible' });
//             await page.waitForTimeout(3000);

//             await filter.SetOneYearRange();
//             await page.waitForTimeout(2000);

//             const ColumnNo = 7;

//             // Capture initial sort state
//             const initialSort = await table.columnHeader.nth(ColumnNo - 1).getAttribute("aria-sort");
//             console.log(`Initial Sort: ${initialSort}`);

//             let defaultOrder: string[] = [];

//             // Get full dataset
//             await functions.dataContainsInColumn(ColumnNo, defaultOrder);

//             // Build expected ascending (date comparison)
//             const expectedAsc = [...defaultOrder].sort((a, b) => {
//                 return new Date(a).getTime() - new Date(b).getTime();
//             });

//             await pagination.FirstPageBtn.click();
//             await page.waitForTimeout(3000);

//             // Apply ascending sort
//             await table.columnHeader.nth(ColumnNo - 1).click();
//             await page.waitForTimeout(3000);

//             const actualAsc: string[] = [];
//             await functions.dataContainsInColumn(ColumnNo, actualAsc);



//             expect(expectedAsc).toStrictEqual(actualAsc);


//             // Build expected descending
//             const expectedDesc = [...expectedAsc].reverse();

//             await pagination.FirstPageBtn.click();
//             await page.waitForTimeout(3000);

//             // Apply descending sort
//             await table.columnHeader.nth(ColumnNo - 1).click();
//             await page.waitForTimeout(3000);

//             const actualDesc: string[] = [];
//             await functions.dataContainsInColumn(ColumnNo, actualDesc);

//             expect(expectedDesc).toStrictEqual(actualDesc);

//         });


//         test('TC_Verify_ProductType_Column_sorting', async ({ }) => {

//             const { page, table, pagination, filter, functions } = await defaultBrowser();

//             await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//             await page.locator('.body-section').first().waitFor({ state: 'visible' });
//             await page.waitForTimeout(3000);

//             await filter.SetOneYearRange();
//             await page.waitForTimeout(2000);

//             const ColumnNo = 8;

//             // Capture initial sort state
//             const initialSort = await table.columnHeader.nth(ColumnNo - 1).getAttribute("aria-sort");
//             console.log(`Initial Sort: ${initialSort}`);

//             let defaultOrder: string[] = [];

//             // Get full dataset
//             await functions.dataContainsInColumn(ColumnNo, defaultOrder);

//             // Build expected ascending (case-insensitive string)
//             const expectedAsc = [...defaultOrder].sort((a, b) =>
//                 a.toLowerCase().localeCompare(b.toLowerCase())
//             );

//             await pagination.FirstPageBtn.click();
//             await page.waitForTimeout(3000);

//             // Apply ascending sort
//             await table.columnHeader.nth(ColumnNo - 1).click();
//             await page.waitForTimeout(3000);

//             const actualAsc: string[] = [];
//             await functions.dataContainsInColumn(ColumnNo, actualAsc);

//             expect(expectedAsc).toStrictEqual(actualAsc);

//             // Build expected descending
//             const expectedDesc = [...expectedAsc].reverse();

//             await pagination.FirstPageBtn.click();
//             await page.waitForTimeout(3000);

//             // Apply descending sort
//             await table.columnHeader.nth(ColumnNo - 1).click();
//             await page.waitForTimeout(3000);

//             const actualDesc: string[] = [];
//             await functions.dataContainsInColumn(ColumnNo, actualDesc);



//             expect(expectedDesc).toStrictEqual(actualDesc);

//         });


//         test('TC_Verify_ProvisionType_Column_sorting', async ({ }) => {

//             const { page, table, pagination, filter, functions } = await defaultBrowser();

//             await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//             await page.locator('.body-section').first().waitFor({ state: 'visible' });
//             await page.waitForTimeout(3000);

//             await filter.SetOneYearRange();
//             await page.waitForTimeout(2000);

//             const ColumnNo = 9;

//             // Capture initial sort state
//             const initialSort = await table.columnHeader.nth(ColumnNo - 1).getAttribute("aria-sort");
//             console.log(`Initial Sort: ${initialSort}`);

//             let defaultOrder: string[] = [];

//             // Get full dataset
//             await functions.dataContainsInColumn(ColumnNo, defaultOrder);

//             // Build expected ascending (case-insensitive string)
//             const expectedAsc = [...defaultOrder].sort((a, b) =>
//                 a.toLowerCase().localeCompare(b.toLowerCase())
//             );

//             await pagination.FirstPageBtn.click();
//             await page.waitForTimeout(3000);

//             // Apply ascending sort
//             await table.columnHeader.nth(ColumnNo - 1).click();
//             await page.waitForTimeout(3000);

//             const actualAsc: string[] = [];
//             await functions.dataContainsInColumn(ColumnNo, actualAsc);


//             expect(expectedAsc).toStrictEqual(actualAsc);


//             // Build expected descending
//             const expectedDesc = [...expectedAsc].reverse();

//             await pagination.FirstPageBtn.click();
//             await page.waitForTimeout(3000);

//             // Apply descending sort
//             await table.columnHeader.nth(ColumnNo - 1).click();
//             await page.waitForTimeout(3000);

//             const actualDesc: string[] = [];
//             await functions.dataContainsInColumn(ColumnNo, actualDesc);

//             expect(expectedDesc).toStrictEqual(actualDesc);

//         });


//         test('TC_Verify_Created_By_Column_sorting', async ({ }) => {

//             const { page, table, pagination, filter, functions } = await defaultBrowser();

//             await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//             await page.locator('.body-section').first().waitFor({ state: 'visible' });
//             await page.waitForTimeout(3000);

//             await filter.SetOneYearRange();
//             await page.waitForTimeout(2000);

//             const ColumnNo = 10;

//             // Capture initial sort state
//             const initialSort = await table.columnHeader.nth(ColumnNo - 1).getAttribute("aria-sort");
//             console.log(`Initial Sort: ${initialSort}`);

//             let defaultOrder: string[] = [];

//             // Get full dataset
//             await functions.dataContainsInColumn(ColumnNo, defaultOrder);

//             // Build expected ascending
//             const expectedAsc = [...defaultOrder].sort((a, b) =>
//                 a.toLowerCase().localeCompare(b.toLowerCase())
//             );

//             await pagination.FirstPageBtn.click();
//             await page.waitForTimeout(3000);

//             // Apply ascending sort
//             await table.columnHeader.nth(ColumnNo - 1).click();
//             await page.waitForTimeout(3000);

//             const actualAsc: string[] = [];
//             await functions.dataContainsInColumn(ColumnNo, actualAsc);


//             expect(expectedAsc).toStrictEqual(actualAsc);


//             // Build expected descending
//             const expectedDesc = [...expectedAsc].reverse();

//             await pagination.FirstPageBtn.click();
//             await page.waitForTimeout(3000);

//             // Apply descending sort
//             await table.columnHeader.nth(ColumnNo - 1).click();
//             await page.waitForTimeout(3000);

//             const actualDesc: string[] = [];
//             await functions.dataContainsInColumn(ColumnNo, actualDesc);


//             expect(expectedDesc).toStrictEqual(actualDesc);

//         });



//         test('TC_Verify_Tenant_ID_Column_sorting', async ({ }) => {

//             const { page, table, pagination, filter, functions } = await defaultBrowser();

//             await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//             await page.locator('.body-section').first().waitFor({ state: 'visible' });
//             await page.waitForTimeout(3000);

//             await filter.SetOneYearRange();
//             await page.waitForTimeout(2000);

//             const ColumnNo = 11;

//             // Capture initial sort state
//             const initialSort = await table.columnHeader.nth(ColumnNo - 1).getAttribute("aria-sort");
//             console.log(`Initial Sort: ${initialSort}`);

//             let defaultOrder: string[] = [];

//             // Get full dataset
//             await functions.dataContainsInColumn(ColumnNo, defaultOrder);

//             // Build expected ascending (string-based ID sorting)
//             const expectedAsc = [...defaultOrder].sort((a, b) =>
//                 a.toLowerCase().localeCompare(b.toLowerCase())
//             );

//             await pagination.FirstPageBtn.click();
//             await page.waitForTimeout(3000);

//             // Apply ascending sort
//             await table.columnHeader.nth(ColumnNo - 1).click();
//             await page.waitForTimeout(3000);

//             const actualAsc: string[] = [];
//             await functions.dataContainsInColumn(ColumnNo, actualAsc);

//             expect(expectedAsc).toStrictEqual(actualAsc);


//             // Build expected descending
//             const expectedDesc = [...expectedAsc].reverse();

//             await pagination.FirstPageBtn.click();
//             await page.waitForTimeout(3000);

//             // Apply descending sort
//             await table.columnHeader.nth(ColumnNo - 1).click();
//             await page.waitForTimeout(3000);

//             const actualDesc: string[] = [];
//             await functions.dataContainsInColumn(ColumnNo, actualDesc);

//             expect(expectedDesc).toStrictEqual(actualDesc);

//         });

//     })

//     test.describe('Tab & Tiles', () => {



//         test('TC_Verify_StatusTile_InfoButtons_AllTab', async ({ }) => {

//             const { page, tab } = await defaultBrowser();

//             await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//             await page.locator('.body-section').first().waitFor({ state: 'visible' });
//             await page.waitForTimeout(3000);

//             const totalButtons = await tab.tileInfobtn.count();

//             // Validate each info button dynamically
//             for (let i = 0; i < totalButtons; i++) {

//                 await tab.tileInfobtn.nth(i).click();
//                 await page.waitForTimeout(500);

//                 const isVisible = await tab.infoDialog.first().isVisible();

//                 // Ensure dialog opens
//                 if (!isVisible) {
//                     console.log(`Info dialog not opened for index ${i}`);
//                 }

//                 expect(isVisible).toBe(true);

//                 const expectedText = await tab.tileInfobtn.nth(i).getAttribute('data-content');
//                 const actualText = await tab.infoDialog.first().innerText();

//                 // Validate dialog content
//                 if (actualText !== expectedText) {
//                     console.log(`Info text mismatch at index ${i}`);
//                     console.log(`Expected: ${expectedText}`);
//                     console.log(`Actual: ${actualText}`);
//                 }

//                 expect(actualText).toStrictEqual(expectedText);
//             }

//         });


//         test('TC_Verify_StatusTiles_Count_AllTab', async ({ }) => {

//             const { page, table, filter, tab, pagination } = await defaultBrowser();

//             await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//             await page.locator('.body-section').first().waitFor({ state: 'visible' });
//             await page.waitForTimeout(3000);

//             await filter.SetOneYearRange();
//             await page.waitForTimeout(2000);

//             let allData: string[] = [];

//             // Collect all status values across pagination
//             while (true) {

//                 const rows = await table.rowCells4.allInnerTexts();
//                 allData.push(...rows);

//                 if (await pagination.IsNextPageDisabled.isVisible()) break;

//                 await pagination.NextPageBtn.click();
//                 await page.waitForTimeout(2000);
//             }

//             // Categorize data
//             const trialData = allData.filter(x =>
//                 x === 'Trial' || x === 'Trial-Not Started'
//             );

//             const activeData = allData.filter(x =>
//                 x.includes('Active')
//             );

//             const suspendedData = allData.filter(x =>
//                 x === 'Suspended' || x === 'Marked For Suspension'
//             );

//             const deletedData = allData.filter(x =>
//                 x === 'Deleted' || x === 'Marked For Deletion'
//             );

//             const otherCount = allData.length -
//                 (trialData.length + activeData.length + suspendedData.length + deletedData.length);

//             // Get UI tile counts
//             const uiAll = await tab.TotalTile.nth(1).innerText();
//             const uiTrial = await tab.TrialTile.nth(1).innerText();
//             const uiActive = await tab.ActiveTile.nth(1).innerText();
//             const uiSuspended = await tab.SuspendedTile.nth(1).innerText();
//             const uiDeleted = await tab.DeletedTile.nth(1).innerText();
//             const uiOthers = await tab.OthersTile.nth(1).innerText();

//             // Convert to string for comparison
//             const actualAll = String(allData.length);
//             const actualTrial = String(trialData.length);
//             const actualActive = String(activeData.length);
//             const actualSuspended = String(suspendedData.length);
//             const actualDeleted = String(deletedData.length);
//             const actualOthers = String(otherCount);

//             // Validate each tile count
//             if (uiAll !== actualAll) {
//                 console.log(`All count mismatch → UI: ${uiAll}, Actual: ${actualAll}`);
//             }
//             expect(uiAll).toMatch(actualAll);

//             if (uiTrial !== actualTrial) {
//                 console.log(`Trial count mismatch → UI: ${uiTrial}, Actual: ${actualTrial}`);
//             }
//             expect(uiTrial).toMatch(actualTrial);

//             if (uiActive !== actualActive) {
//                 console.log(`Active count mismatch → UI: ${uiActive}, Actual: ${actualActive}`);
//             }
//             expect(uiActive).toMatch(actualActive);

//             if (uiSuspended !== actualSuspended) {
//                 console.log(`Suspended count mismatch → UI: ${uiSuspended}, Actual: ${actualSuspended}`);
//             }
//             expect(uiSuspended).toMatch(actualSuspended);

//             if (uiDeleted !== actualDeleted) {
//                 console.log(`Deleted count mismatch → UI: ${uiDeleted}, Actual: ${actualDeleted}`);
//             }
//             expect(uiDeleted).toMatch(actualDeleted);

//             if (uiOthers !== actualOthers) {
//                 console.log(`Others count mismatch → UI: ${uiOthers}, Actual: ${actualOthers}`);
//             }
//             expect(uiOthers).toMatch(actualOthers);

//         });


//         test('TC_Verify_StatusTiles_Count_TrialTab', async ({ }) => {

//             const { page, table, filter, tab, pagination } = await defaultBrowser();

//             await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//             await page.locator('.body-section').first().waitFor({ state: 'visible' });
//             await page.waitForTimeout(3000);

//             await filter.SetOneYearRange();
//             await page.waitForTimeout(2000);

//             // Get trial count from All tab
//             const allTabTrialCount = await tab.TrialTile.nth(1).innerText();

//             // Navigate to Trial tab
//             await tab.TrialTab.click();
//             await page.waitForTimeout(3000);

//             const tabTotal = await tab.TotalTile.nth(1).innerText();

//             // Validate tab count vs tile count
//             if (allTabTrialCount !== tabTotal) {
//                 console.log(`Trial count mismatch → AllTab: ${allTabTrialCount}, TrialTab: ${tabTotal}`);
//             }

//             expect(allTabTrialCount).toBe(tabTotal);

//             let allData: string[] = [];

//             // Collect all rows
//             while (true) {

//                 const rows = await table.rowCells4.allInnerTexts();
//                 allData.push(...rows);

//                 if (await pagination.IsNextPageDisabled.isVisible()) break;

//                 await pagination.NextPageBtn.click();
//                 await page.waitForTimeout(2000);
//             }

//             // Categorize
//             const trialData = allData.filter(x => x === 'Trial');
//             const trialNotStarted = allData.filter(x => x === 'Trial-Not Started');

//             // UI values
//             const uiTotal = await tab.TotalTile.nth(1).innerText();
//             const uiTrial = await tab.TrialTile.nth(1).innerText();
//             const uiTrialNS = await tab.TrialNotStartedTile.nth(1).innerText();

//             // Actual values
//             const actualTotal = String(allData.length);
//             const actualTrial = String(trialData.length);
//             const actualTrialNS = String(trialNotStarted.length);

//             // Assertions
//             if (uiTotal !== actualTotal) {
//                 console.log(`Total mismatch → UI: ${uiTotal}, Actual: ${actualTotal}`);
//             }
//             expect(uiTotal).toMatch(actualTotal);

//             if (uiTrial !== actualTrial) {
//                 console.log(`Trial mismatch → UI: ${uiTrial}, Actual: ${actualTrial}`);
//             }
//             expect(uiTrial).toMatch(actualTrial);

//             if (uiTrialNS !== actualTrialNS) {
//                 console.log(`Trial-NotStarted mismatch → UI: ${uiTrialNS}, Actual: ${actualTrialNS}`);
//             }
//             expect(uiTrialNS).toMatch(actualTrialNS);

//         });


//         test('TC_Verify_StatusTiles_Count_ActiveTab', async ({ }) => {

//             const { page, table, filter, tab, pagination } = await defaultBrowser();

//             await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//             await page.locator('.body-section').first().waitFor({ state: 'visible' });
//             await page.waitForTimeout(3000);

//             await filter.SetOneYearRange();
//             await page.waitForTimeout(2000);

//             // Get Active count from All tab
//             const allTabActiveCount = await tab.ActiveTile.nth(1).innerText();

//             // Navigate to Active tab
//             await tab.ActiveTab.click();
//             await page.waitForTimeout(3000);

//             const tabTotal = await tab.TotalTile.nth(1).innerText();

//             // Validate tab vs tile
//             if (allTabActiveCount !== tabTotal) {
//                 console.log(`Active count mismatch → AllTab: ${allTabActiveCount}, ActiveTab: ${tabTotal}`);
//             }

//             expect(allTabActiveCount).toBe(tabTotal);

//             let allData: string[] = [];

//             // Collect all rows
//             while (true) {

//                 const rows = await table.rowCells4.allInnerTexts();
//                 allData.push(...rows);

//                 if (await pagination.IsNextPageDisabled.isVisible()) break;

//                 await pagination.NextPageBtn.click();
//                 await page.waitForTimeout(2000);
//             }

//             // Categorize active types
//             const active = allData.filter(x => x === 'Active');
//             const activeDT = allData.filter(x => x === 'Active – DT Payment');
//             const activeSyncfusion = allData.filter(x => x === 'Active - Syncfusion Benefits');
//             const activePaymentReq = allData.filter(x => x === 'Active - Payment Required');

//             // UI values
//             const uiTotal = await tab.TotalTile.nth(1).innerText();
//             const uiActive = await tab.ActiveTile.nth(1).innerText();
//             const uiDT = await tab.ActiveDTPaymentTile.nth(1).innerText();
//             const uiSync = await tab.ActiveSyncfusionBenifitsTile.nth(1).innerText();
//             const uiPayReq = await tab.ActivePaymentRequiredTile.nth(1).innerText();

//             // Actual values
//             const actualTotal = String(allData.length);
//             const actualActive = String(active.length);
//             const actualDT = String(activeDT.length);
//             const actualSync = String(activeSyncfusion.length);
//             const actualPayReq = String(activePaymentReq.length);

//             // Assertions
//             if (uiTotal !== actualTotal) {
//                 console.log(`Total mismatch → UI: ${uiTotal}, Actual: ${actualTotal}`);
//             }
//             expect(uiTotal).toMatch(actualTotal);

//             if (uiActive !== actualActive) {
//                 console.log(`Active mismatch → UI: ${uiActive}, Actual: ${actualActive}`);
//             }
//             expect(uiActive).toMatch(actualActive);

//             if (uiDT !== actualDT) {
//                 console.log(`Active-DT mismatch → UI: ${uiDT}, Actual: ${actualDT}`);
//             }
//             expect(uiDT).toMatch(actualDT);

//             if (uiSync !== actualSync) {
//                 console.log(`Active-Syncfusion mismatch → UI: ${uiSync}, Actual: ${actualSync}`);
//             }
//             expect(uiSync).toMatch(actualSync);

//             if (uiPayReq !== actualPayReq) {
//                 console.log(`Active-PaymentRequired mismatch → UI: ${uiPayReq}, Actual: ${actualPayReq}`);
//             }
//             expect(uiPayReq).toMatch(actualPayReq);

//         });


//         test('TC_Verify_StatusTiles_Count_SuspendedTab', async ({ }) => {

//             const { page, table, filter, tab, pagination } = await defaultBrowser();

//             await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//             await page.locator('.body-section').first().waitFor({ state: 'visible' });
//             await page.waitForTimeout(3000);

//             await filter.SetOneYearRange();
//             await page.waitForTimeout(2000);

//             // Get Suspended count from All tab
//             const allTabSuspended = await tab.SuspendedTile.nth(1).innerText();

//             await tab.SuspendedTab.click();
//             await page.waitForTimeout(3000);

//             const tabTotal = await tab.TotalTile.nth(1).innerText();

//             // Validate tile vs tab
//             if (allTabSuspended !== tabTotal) {
//                 console.log(`Suspended mismatch → AllTab: ${allTabSuspended}, SuspendedTab: ${tabTotal}`);
//             }

//             expect(allTabSuspended).toBe(tabTotal);

//             let allData: string[] = [];

//             // Collect all rows across pages
//             while (true) {
//                 const rows = await table.rowCells4.allInnerTexts();
//                 allData.push(...rows);

//                 if (await pagination.IsNextPageDisabled.isVisible()) break;

//                 await pagination.NextPageBtn.click();
//                 await page.waitForTimeout(2000);
//             }

//             // Categorize
//             const suspended = allData.filter(x => x === 'Suspended');
//             const markedSuspension = allData.filter(x => x === 'Marked For Suspension');

//             // UI values
//             const uiTotal = await tab.TotalTile.nth(1).innerText();
//             const uiSuspended = await tab.SuspendedTile.nth(1).innerText();
//             const uiMarked = await tab.MarkedForSuspensionTile.nth(1).innerText();

//             // Actual values
//             const actualTotal = String(allData.length);
//             const actualSuspended = String(suspended.length);
//             const actualMarked = String(markedSuspension.length);

//             // Assertions
//             if (uiTotal !== actualTotal) {
//                 console.log(`Total mismatch → UI: ${uiTotal}, Actual: ${actualTotal}`);
//             }
//             expect(uiTotal).toMatch(actualTotal);

//             if (uiSuspended !== actualSuspended) {
//                 console.log(`Suspended count mismatch → UI: ${uiSuspended}, Actual: ${actualSuspended}`);
//             }
//             expect(uiSuspended).toMatch(actualSuspended);

//             if (uiMarked !== actualMarked) {
//                 console.log(`MarkedForSuspension mismatch → UI: ${uiMarked}, Actual: ${actualMarked}`);
//             }
//             expect(uiMarked).toMatch(actualMarked);

//         });


//         test('TC_Verify_StatusTiles_Count_DeletedTab', async ({ }) => {

//             const { page, table, filter, tab, pagination } = await defaultBrowser();

//             await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//             await page.locator('.body-section').first().waitFor({ state: 'visible' });
//             await page.waitForTimeout(3000);

//             await filter.SetOneYearRange();
//             await page.waitForTimeout(2000);

//             // Get Deleted count from All tab
//             const allTabDeleted = await tab.DeletedTile.nth(1).innerText();

//             await tab.DeletedTab.click();
//             await page.waitForTimeout(3000);

//             const tabTotal = await tab.TotalTile.nth(1).innerText();

//             // Validate tile vs tab
//             if (allTabDeleted !== tabTotal) {
//                 console.log(`Deleted mismatch → AllTab: ${allTabDeleted}, DeletedTab: ${tabTotal}`);
//             }

//             expect(allTabDeleted).toBe(tabTotal);

//             let allData: string[] = [];

//             // Collect all rows
//             while (true) {
//                 const rows = await table.rowCells4.allInnerTexts();
//                 allData.push(...rows);

//                 if (await pagination.IsNextPageDisabled.isVisible()) break;

//                 await pagination.NextPageBtn.click();
//                 await page.waitForTimeout(2000);
//             }

//             // Categorize
//             const deleted = allData.filter(x => x === 'Deleted');
//             const markedDeletion = allData.filter(x => x === 'Marked For Deletion');

//             // UI values
//             const uiTotal = await tab.TotalTile.nth(1).innerText();
//             const uiDeleted = await tab.DeletedTile.nth(1).innerText();
//             const uiMarked = await tab.MarkedForDeletionTile.nth(1).innerText();

//             // Actual values
//             const actualTotal = String(allData.length);
//             const actualDeleted = String(deleted.length);
//             const actualMarked = String(markedDeletion.length);

//             // Assertions
//             if (uiTotal !== actualTotal) {
//                 console.log(`Total mismatch → UI: ${uiTotal}, Actual: ${actualTotal}`);
//             }
//             expect(uiTotal).toMatch(actualTotal);

//             if (uiDeleted !== actualDeleted) {
//                 console.log(`Deleted count mismatch → UI: ${uiDeleted}, Actual: ${actualDeleted}`);
//             }
//             expect(uiDeleted).toMatch(actualDeleted);

//             if (uiMarked !== actualMarked) {
//                 console.log(`MarkedForDeletion mismatch → UI: ${uiMarked}, Actual: ${actualMarked}`);
//             }
//             expect(uiMarked).toMatch(actualMarked);

//         });


//     })

//     test.describe('Dropdown Filter', () => {

//         test.describe('All Tab', () => {

//             test('TC_Verify_ProductType_Dropdown_Filter_All_Tab', async ({ }) => {

//                 const nthFilter = 0;

//                 const { page, filter, pagination, functions } = await defaultBrowser();

//                 await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//                 await page.locator('.body-section').first().waitFor({ state: 'visible' });
//                 await page.waitForTimeout(2000);

//                 await filter.setCustomRange('10/10/2025 - 6/7/2026');
//                 await page.waitForTimeout(2000);

//                 const ColumnNo = 8;

//                 let allRecords: string[] = [];
//                 await functions.dataContainsInColumn(ColumnNo, allRecords);

//                 await pagination.FirstPageBtn.click();
//                 await page.waitForTimeout(2000);

//                 // Fetch dropdown values
//                 await filter.filterBtn.click();
//                 await page.waitForTimeout(2000);

//                 await filter.OpenDropdown.nth(nthFilter).click();
//                 await page.waitForTimeout(2000);

//                 const optionsText = await filter.dialogBox.nth(1).innerText();
//                 const options = optionsText.split('\n').map(x => x.trim());

//                 filter.closeMoreFilterDialog.click();

//                 let index = 1;

//                 // Validate each dropdown option
//                 while (options.length > index) {

//                     await pagination.FirstPageBtn.click();
//                     await page.waitForTimeout(2000);

//                     // Calculate expected count
//                     let expectedCount = allRecords.filter(x => x === options[index]).length;

//                     // Apply filter
//                     await filter.filterBtn.click();
//                     await page.waitForTimeout(2000);

//                     await filter.FilterPlaceholders.nth(nthFilter).hover()
//                     const ClearFilter = filter.clearFilter.nth(nthFilter);
//                     if (await ClearFilter.isVisible()) {
//                         await ClearFilter.click();
//                     }

//                     await filter.OpenDropdown.nth(nthFilter).click();
//                     await page.waitForTimeout(2000);

//                     await filter.dialogBox.nth(1)
//                         .getByText(options[index], { exact: true })
//                         .click();

//                     filter.closeMoreFilterDialog.click();
//                     await page.waitForTimeout(2000);

//                     // Get filtered data
//                     let filteredRecords: string[] = [];
//                     await functions.dataContainsInColumn(ColumnNo, filteredRecords);

//                     // Validate each row
//                     for (const value of filteredRecords) {

//                         if (value !== options[index]) {
//                             console.log(`Value mismatch: Expected "${options[index]}" but found "${value}"`);
//                         }

//                         expect(value).toBe(options[index]);
//                     }

//                     // Validate count
//                     if (filteredRecords.length !== expectedCount) {
//                         console.log(`Count mismatch: Expected ${expectedCount}, Actual ${filteredRecords.length}`);
//                     }

//                     expect(filteredRecords.length).toBe(expectedCount);

//                     index++;
//                 }

//             });


//             test('TC_Verify_Provisional_Dropdown_Filter_All_Tab', async ({ }) => {

//                 const nthFilter = 1;

//                 const { page, filter, pagination, functions, browser } = await defaultBrowser();

//                 await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//                 await page.locator('.body-section').first().waitFor({ state: 'visible' });
//                 await page.waitForTimeout(2000);

//                 await filter.setCustomRange('10/10/2025 - 6/7/2026');
//                 await page.waitForTimeout(2000);

//                 const ColumnNo = 9;

//                 let allRecords: string[] = [];

//                 // Get complete dataset before filtering
//                 await functions.dataContainsInColumn(ColumnNo, allRecords);

//                 await pagination.FirstPageBtn.click();
//                 await page.waitForTimeout(2000);

//                 // Fetch dropdown filter options
//                 await filter.filterBtn.click();
//                 await page.waitForTimeout(2000);

//                 await filter.OpenDropdown.nth(nthFilter).click();
//                 await page.waitForTimeout(2000);

//                 const optionsText = await filter.dialogBox.nth(1).innerText();
//                 const options = optionsText.split('\n').map(x => x.trim());

//                 filter.closeMoreFilterDialog.click();

//                 let index = 1;

//                 // Iterate through each filter option
//                 while (options.length > index) {

//                     await pagination.FirstPageBtn.click();
//                     await page.waitForTimeout(2000);

//                     // Calculate expected count from full dataset
//                     const expectedCount = allRecords.filter(x => x === options[index]).length;

//                     // Open filter and clear previous selection
//                     await filter.filterBtn.click();
//                     await page.waitForTimeout(2000);

//                     await filter.FilterPlaceholders.nth(nthFilter).hover()
//                     const ClearFilter = filter.clearFilter.nth(nthFilter);
//                     if (await ClearFilter.isVisible()) {
//                         await ClearFilter.click();
//                     }

//                     // Apply new filter
//                     await filter.OpenDropdown.nth(nthFilter).click();
//                     await page.waitForTimeout(2000);

//                     await filter.dialogBox.nth(1)
//                         .getByText(options[index], { exact: true })
//                         .click();

//                     filter.closeMoreFilterDialog.click();
//                     await page.waitForTimeout(2000);

//                     // Fetch filtered dataset
//                     let filteredRecords: string[] = [];
//                     await functions.dataContainsInColumn(ColumnNo, filteredRecords);

//                     // Validate each record matches selected filter
//                     for (const value of filteredRecords) {

//                         if (value !== options[index]) {
//                             console.log(`Value mismatch → Expected: "${options[index]}", Actual: "${value}"`);
//                         }

//                         expect(value).toBe(options[index]);
//                     }

//                     // Validate count accuracy
//                     if (filteredRecords.length !== expectedCount) {
//                         console.log(`Count mismatch → Expected: ${expectedCount}, Actual: ${filteredRecords.length}`);
//                     }

//                     expect(filteredRecords.length).toBe(expectedCount);

//                     index++;
//                 }

//                 // Clean up
//                 await page.close();
//                 await browser.close();

//             });


//             test('TC_Verify_Plan_Dropdown_Filter_All_Tab', async ({ }) => {

//                 const nthFilter = 2;

//                 const { page, filter, pagination, functions } = await defaultBrowser();

//                 test.setTimeout(5000000);

//                 await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//                 await page.locator('.body-section').first().waitFor({ state: 'visible' });
//                 await page.waitForTimeout(3000);

//                 await filter.setCustomRange('1/10/2026 - 6/8/2026');
//                 await page.waitForTimeout(2000);

//                 const ColumnNo = 5;

//                 let allRecords: string[] = [];

//                 // Fetch full dataset
//                 await functions.dataContainsInColumn(ColumnNo, allRecords);

//                 // Clean data (remove text inside brackets)
//                 const cleanedRecords = allRecords.map(x => x.split('(')[0].trim());

//                 // Fetch dropdown options
//                 await filter.filterBtn.click();
//                 await page.waitForTimeout(2000);

//                 await filter.OpenDropdown.nth(nthFilter).click();
//                 await page.waitForTimeout(2000);

//                 const optionsText = await filter.dialogBox.nth(1).innerText();
//                 const options = optionsText.split('\n').map(x => x.trim());

//                 filter.closeMoreFilterDialog.click();

//                 let index = 1;

//                 // Iterate through each filter option
//                 while (options.length > index) {

//                     const currentOption = options[index];

//                     // Skip unwanted options
//                     if (currentOption === 'Active' || currentOption === 'Archived') {
//                         index++;
//                         continue;
//                     }

//                     await pagination.FirstPageBtn.click();
//                     await page.waitForTimeout(2000);

//                     // Calculate expected count
//                     const expectedCount = cleanedRecords.filter(x => x === currentOption).length;

//                     // Apply filter
//                     await filter.filterBtn.click();
//                     await page.waitForTimeout(2000);

//                     await filter.FilterPlaceholders.nth(nthFilter).hover()
//                     const ClearFilter = filter.clearFilter.nth(nthFilter);
//                     if (await ClearFilter.isVisible()) {
//                         await ClearFilter.click();
//                     }

//                     await filter.OpenDropdown.nth(nthFilter).click();
//                     await page.waitForTimeout(2000);

//                     await filter.dialogBox.nth(1)
//                         .getByText(currentOption, { exact: true })
//                         .click();

//                     filter.closeMoreFilterDialog.click();
//                     await page.waitForTimeout(2000);

//                     // Get filtered data
//                     let filteredRecords: string[] = [];
//                     await functions.dataContainsInColumn(ColumnNo, filteredRecords);

//                     // Clean filtered data
//                     const cleanedFiltered = filteredRecords.map(x => x.split('(')[0].trim());

//                     // Validate values
//                     for (const value of cleanedFiltered) {

//                         if (value !== currentOption) {
//                             console.log(`Value mismatch → Expected: "${currentOption}", Actual: "${value}"`);
//                         }

//                         expect(value).toBe(currentOption);
//                     }

//                     // Validate count
//                     if (cleanedFiltered.length !== expectedCount) {
//                         console.log(`Count mismatch → Expected: ${expectedCount}, Actual: ${cleanedFiltered.length}`);
//                     }

//                     expect(cleanedFiltered.length).toBe(expectedCount);

//                     index++;
//                 }

//             });


//             test('TC_Verify_PaymentInterval_Dropdown_Filter_All_Tab', async ({ }) => {

//                 const nthFilter = 3;

//                 const { page, filter, pagination, functions } = await defaultBrowser();

//                 await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//                 await page.locator('.body-section').first().waitFor({ state: 'visible' });
//                 await page.waitForTimeout(2000);

//                 const ColumnNo = 5;

//                 let allRecords: string[] = [];

//                 // Get full dataset
//                 await functions.dataContainsInColumn(ColumnNo, allRecords);

//                 // Extract Payment Interval (text inside brackets)
//                 const extractedRecords = allRecords.map(x =>
//                     x.split('(')[1]?.replace(')', '').trim()
//                 );

//                 await pagination.FirstPageBtn.click();
//                 await page.waitForTimeout(2000);

//                 // Fetch dropdown options
//                 await filter.filterBtn.click();
//                 await page.waitForTimeout(2000);

//                 await filter.OpenDropdown.nth(nthFilter).click();
//                 await page.waitForTimeout(2000);

//                 const optionsText = await filter.dialogBox.nth(1).innerText();
//                 const options = optionsText.split('\n').map(x => x.trim());

//                 filter.closeMoreFilterDialog.click();

//                 let index = 1;

//                 // Iterate through each filter option
//                 while (options.length > index) {

//                     const currentOption = options[index];

//                     await pagination.FirstPageBtn.click();
//                     await page.waitForTimeout(2000);

//                     // Calculate expected count
//                     const expectedCount = extractedRecords.filter(x => x === currentOption).length;

//                     // Apply filter
//                     await filter.filterBtn.click();
//                     await page.waitForTimeout(2000);

//                     await filter.FilterPlaceholders.nth(nthFilter).hover()
//                     const ClearFilter = filter.clearFilter.nth(nthFilter);
//                     if (await ClearFilter.isVisible()) {
//                         await ClearFilter.click();
//                     }

//                     await filter.OpenDropdown.nth(nthFilter).click();
//                     await page.waitForTimeout(2000);

//                     await filter.dialogBox.nth(1)
//                         .getByText(currentOption, { exact: true })
//                         .click();

//                     filter.closeMoreFilterDialog.click();
//                     await page.waitForTimeout(2000);

//                     // Fetch filtered data
//                     let filteredRecords: string[] = [];
//                     await functions.dataContainsInColumn(ColumnNo, filteredRecords);

//                     // Validate values (extract again before compare)
//                     for (const value of filteredRecords) {

//                         const extractedValue = value.split('(')[1]?.replace(')', '').trim();

//                         if (extractedValue !== currentOption) {
//                             console.log(`Value mismatch → Expected: "${currentOption}", Actual: "${extractedValue}"`);
//                         }

//                         expect(extractedValue).toBe(currentOption);
//                     }

//                     // Validate count
//                     if (filteredRecords.length !== expectedCount) {
//                         console.log(`Count mismatch → Expected: ${expectedCount}, Actual: ${filteredRecords.length}`);
//                     }

//                     expect(filteredRecords.length).toBe(expectedCount);

//                     index++;
//                 }

//             });


//             test('TC_Verify_TenantStatus_Dropdown_Filter_All_Tab', async ({ }) => {

//                 const nthFilter = 4;

//                 const { page, filter, pagination, functions } = await defaultBrowser();

//                 await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//                 await page.locator('.body-section').first().waitFor({ state: 'visible' });
//                 await page.waitForTimeout(2000);

//                 const ColumnNo = 4;

//                 let allRecords: string[] = [];

//                 // Get full dataset
//                 await functions.dataContainsInColumn(ColumnNo, allRecords);

//                 await pagination.FirstPageBtn.click();
//                 await page.waitForTimeout(2000);

//                 // Fetch dropdown options
//                 await filter.filterBtn.click();
//                 await page.waitForTimeout(2000);

//                 await filter.OpenDropdown.nth(nthFilter).click();
//                 await page.waitForTimeout(2000);

//                 const optionsText = await filter.dialogBox.nth(1).innerText();
//                 const options = optionsText.split('\n').map(x => x.trim());

//                 filter.closeMoreFilterDialog.click();

//                 let index = 1;

//                 // Iterate each dropdown option
//                 while (options.length > index) {

//                     const currentOption = options[index];

//                     await pagination.FirstPageBtn.click();
//                     await page.waitForTimeout(2000);

//                     // Calculate expected count
//                     const expectedCount = allRecords.filter(x => x === currentOption).length;

//                     // Apply filter
//                     await filter.filterBtn.click();
//                     await page.waitForTimeout(2000);

//                     await filter.FilterPlaceholders.nth(nthFilter).hover()
//                     const ClearFilter = filter.clearFilter.nth(nthFilter);
//                     if (await ClearFilter.isVisible()) {
//                         await ClearFilter.click();
//                     }

//                     await filter.OpenDropdown.nth(nthFilter).click();
//                     await page.waitForTimeout(2000);

//                     await filter.dialogBox.nth(1)
//                         .getByText(currentOption, { exact: true })
//                         .click();

//                     filter.closeMoreFilterDialog.click();
//                     await page.waitForTimeout(2000);

//                     // Get filtered records
//                     let filteredRecords: string[] = [];
//                     await functions.dataContainsInColumn(ColumnNo, filteredRecords);

//                     // Validate values
//                     for (const value of filteredRecords) {

//                         if (value !== currentOption) {
//                             console.log(`Value mismatch → Expected: "${currentOption}", Actual: "${value}"`);
//                         }

//                         expect(value).toBe(currentOption);
//                     }

//                     // Validate count
//                     if (filteredRecords.length !== expectedCount) {
//                         console.log(`Count mismatch → Expected: ${expectedCount}, Actual: ${filteredRecords.length}`);
//                     }

//                     expect(filteredRecords.length).toBe(expectedCount);

//                     index++;
//                 }

//             });

//             test('TC_Verify_ServiceType_Dropdown_Filter', async ({ }) => {

//                 const nthFilter = 5;

//                 const { page, filter, pagination, functions } = await defaultBrowser();

//                 await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//                 await page.locator('.body-section').first().waitFor({ state: 'visible' });
//                 await page.waitForTimeout(2000);

//                 const ColumnNo = 10;

//                 let allRecords: string[] = [];

//                 // Get full dataset
//                 await functions.dataContainsInColumn(ColumnNo, allRecords);

//                 await pagination.FirstPageBtn.click();
//                 await page.waitForTimeout(2000);

//                 // Fetch dropdown options
//                 await filter.filterBtn.click();
//                 await page.waitForTimeout(2000);

//                 await filter.OpenDropdown.nth(nthFilter).click();
//                 await page.waitForTimeout(2000);

//                 const optionsText = await filter.dialogBox.nth(1).innerText();
//                 const options = optionsText.split('\n').map(x => x.trim());

//                 filter.closeMoreFilterDialog.click();

//                 let index = 1;

//                 // Iterate each dropdown option
//                 while (options.length > index) {

//                     const currentOption = options[index];

//                     await pagination.FirstPageBtn.click();
//                     await page.waitForTimeout(2000);

//                     // Calculate expected count
//                     const expectedCount = allRecords.filter(x => x === currentOption).length;

//                     // Apply filter
//                     await filter.filterBtn.click();
//                     await page.waitForTimeout(2000);

//                     await filter.FilterPlaceholders.nth(nthFilter).hover()
//                     const ClearFilter = filter.clearFilter.nth(nthFilter);
//                     if (await ClearFilter.isVisible()) {
//                         await ClearFilter.click();
//                     }

//                     await filter.OpenDropdown.nth(nthFilter).click();
//                     await page.waitForTimeout(2000);

//                     await filter.dialogBox.nth(1)
//                         .getByText(currentOption, { exact: true })
//                         .click();

//                     filter.closeMoreFilterDialog.click();
//                     await page.waitForTimeout(2000);

//                     // Fetch filtered data
//                     let filteredRecords: string[] = [];
//                     await functions.dataContainsInColumn(ColumnNo, filteredRecords);

//                     // Validate values
//                     for (const value of filteredRecords) {

//                         if (value !== currentOption) {
//                             console.log(`Value mismatch → Expected: "${currentOption}", Actual: "${value}"`);
//                         }

//                         expect(value).toBe(currentOption);
//                     }

//                     // Validate count
//                     if (filteredRecords.length !== expectedCount) {
//                         console.log(`Count mismatch → Expected: ${expectedCount}, Actual: ${filteredRecords.length}`);
//                     }

//                     expect(filteredRecords.length).toBe(expectedCount);

//                     index++;
//                 }

//             });


//         })

//         test.describe('Trail Tab', () => {


//             test('TC_Verify_ProductType_Dropdown_Filter_Trail_Tab', async ({ }) => {

//                 const nthFilter = 0;

//                 const { page, filter, pagination, functions, tab } = await defaultBrowser();

//                 await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//                 await page.locator('.body-section').first().waitFor({ state: 'visible' });
//                 await page.waitForTimeout(2000);
//                 await tab.TrialTab.click()
//                 await page.waitForTimeout(2000);

//                 await filter.setCustomRange('10/10/2025 - 6/7/2026');
//                 await page.waitForTimeout(2000);

//                 const ColumnNo = 8;

//                 let allRecords: string[] = [];
//                 await functions.dataContainsInColumn(ColumnNo, allRecords);

//                 await pagination.FirstPageBtn.click();
//                 await page.waitForTimeout(2000);

//                 // Fetch dropdown values
//                 await filter.filterBtn.click();
//                 await page.waitForTimeout(2000);

//                 await filter.OpenDropdown.nth(nthFilter).click();
//                 await page.waitForTimeout(2000);

//                 const optionsText = await filter.dialogBox.nth(1).innerText();
//                 const options = optionsText.split('\n').map(x => x.trim());

//                 filter.closeMoreFilterDialog.click();

//                 let index = 1;

//                 // Validate each dropdown option
//                 while (options.length > index) {

//                     await pagination.FirstPageBtn.click();
//                     await page.waitForTimeout(2000);

//                     // Calculate expected count
//                     let expectedCount = allRecords.filter(x => x === options[index]).length;

//                     // Apply filter
//                     await filter.filterBtn.click();
//                     await page.waitForTimeout(2000);

//                     await filter.FilterPlaceholders.nth(nthFilter).hover()
//                     const ClearFilter = filter.clearFilter.nth(nthFilter);
//                     if (await ClearFilter.isVisible()) {
//                         await ClearFilter.click();
//                     }

//                     await filter.OpenDropdown.nth(nthFilter).click();
//                     await page.waitForTimeout(2000);

//                     await filter.dialogBox.nth(1)
//                         .getByText(options[index], { exact: true })
//                         .click();

//                     filter.closeMoreFilterDialog.click();
//                     await page.waitForTimeout(2000);

//                     // Get filtered data
//                     let filteredRecords: string[] = [];
//                     await functions.dataContainsInColumn(ColumnNo, filteredRecords);

//                     // Validate each row
//                     for (const value of filteredRecords) {

//                         if (value !== options[index]) {
//                             console.log(`Value mismatch: Expected "${options[index]}" but found "${value}"`);
//                         }

//                         expect(value).toBe(options[index]);
//                     }

//                     // Validate count
//                     if (filteredRecords.length !== expectedCount) {
//                         console.log(`Count mismatch: Expected ${expectedCount}, Actual ${filteredRecords.length}`);
//                     }

//                     expect(filteredRecords.length).toBe(expectedCount);

//                     index++;
//                 }

//             });


//             test('TC_Verify_Provisional_Dropdown_Filter_Trail_Tab', async ({ }) => {

//                 const nthFilter = 1;

//                 const { page, filter, pagination, functions, browser, tab } = await defaultBrowser();

//                 await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//                 await page.locator('.body-section').first().waitFor({ state: 'visible' });
//                 await page.waitForTimeout(2000);
//                 await tab.TrialTab.click()
//                 await page.waitForTimeout(2000);

//                 await filter.setCustomRange('10/10/2025 - 6/7/2026');
//                 await page.waitForTimeout(2000);

//                 const ColumnNo = 9;

//                 let allRecords: string[] = [];

//                 // Get complete dataset before filtering
//                 await functions.dataContainsInColumn(ColumnNo, allRecords);

//                 await pagination.FirstPageBtn.click();
//                 await page.waitForTimeout(2000);

//                 // Fetch dropdown filter options
//                 await filter.filterBtn.click();
//                 await page.waitForTimeout(2000);

//                 await filter.OpenDropdown.nth(nthFilter).click();
//                 await page.waitForTimeout(2000);

//                 const optionsText = await filter.dialogBox.nth(1).innerText();
//                 const options = optionsText.split('\n').map(x => x.trim());

//                 filter.closeMoreFilterDialog.click();

//                 let index = 1;

//                 // Iterate through each filter option
//                 while (options.length > index) {

//                     await pagination.FirstPageBtn.click();
//                     await page.waitForTimeout(2000);

//                     // Calculate expected count from full dataset
//                     const expectedCount = allRecords.filter(x => x === options[index]).length;

//                     // Open filter and clear previous selection
//                     await filter.filterBtn.click();
//                     await page.waitForTimeout(2000);

//                     await filter.FilterPlaceholders.nth(nthFilter).hover()
//                     const ClearFilter = filter.clearFilter.nth(nthFilter);
//                     if (await ClearFilter.isVisible()) {
//                         await ClearFilter.click();
//                     }

//                     // Apply new filter
//                     await filter.OpenDropdown.nth(nthFilter).click();
//                     await page.waitForTimeout(2000);

//                     await filter.dialogBox.nth(1)
//                         .getByText(options[index], { exact: true })
//                         .click();

//                     filter.closeMoreFilterDialog.click();
//                     await page.waitForTimeout(2000);

//                     // Fetch filtered dataset
//                     let filteredRecords: string[] = [];
//                     await functions.dataContainsInColumn(ColumnNo, filteredRecords);

//                     // Validate each record matches selected filter
//                     for (const value of filteredRecords) {

//                         if (value !== options[index]) {
//                             console.log(`Value mismatch → Expected: "${options[index]}", Actual: "${value}"`);
//                         }

//                         expect(value).toBe(options[index]);
//                     }

//                     // Validate count accuracy
//                     if (filteredRecords.length !== expectedCount) {
//                         console.log(`Count mismatch → Expected: ${expectedCount}, Actual: ${filteredRecords.length}`);
//                     }

//                     expect(filteredRecords.length).toBe(expectedCount);

//                     index++;
//                 }

//                 // Clean up
//                 await page.close();
//                 await browser.close();

//             });


//             test('TC_Verify_Plan_Dropdown_Filter_Trail_Tab', async ({ }) => {

//                 const nthFilter = 2;

//                 const { page, filter, pagination, functions, tab } = await defaultBrowser();
//                 test.setTimeout(5000000);

//                 await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//                 await page.locator('.body-section').first().waitFor({ state: 'visible' });
//                 await page.waitForTimeout(2000);
//                 await tab.TrialTab.click()
//                 await page.waitForTimeout(2000);

//                 await filter.setCustomRange('1/10/2026 - 6/8/2026');
//                 await page.waitForTimeout(2000);

//                 const ColumnNo = 5;

//                 let allRecords: string[] = [];

//                 // Fetch full dataset
//                 await functions.dataContainsInColumn(ColumnNo, allRecords);

//                 // Clean data (remove text inside brackets)
//                 const cleanedRecords = allRecords.map(x => x.split('(')[0].trim());

//                 // Fetch dropdown options
//                 await filter.filterBtn.click();
//                 await page.waitForTimeout(2000);

//                 await filter.OpenDropdown.nth(nthFilter).click();
//                 await page.waitForTimeout(2000);

//                 const optionsText = await filter.dialogBox.nth(1).innerText();
//                 const options = optionsText.split('\n').map(x => x.trim());

//                 filter.closeMoreFilterDialog.click();

//                 let index = 1;

//                 // Iterate through each filter option
//                 while (options.length > index) {

//                     const currentOption = options[index];

//                     // Skip unwanted options
//                     if (currentOption === 'Active' || currentOption === 'Archived') {
//                         index++;
//                         continue;
//                     }

//                     await pagination.FirstPageBtn.click();
//                     await page.waitForTimeout(2000);

//                     // Calculate expected count
//                     const expectedCount = cleanedRecords.filter(x => x === currentOption).length;

//                     // Apply filter
//                     await filter.filterBtn.click();
//                     await page.waitForTimeout(2000);

//                     await filter.FilterPlaceholders.nth(nthFilter).hover()
//                     const ClearFilter = filter.clearFilter.nth(nthFilter);
//                     if (await ClearFilter.isVisible()) {
//                         await ClearFilter.click();
//                     }

//                     await filter.OpenDropdown.nth(nthFilter).click();
//                     await page.waitForTimeout(2000);

//                     await filter.dialogBox.nth(1)
//                         .getByText(currentOption, { exact: true })
//                         .click();

//                     filter.closeMoreFilterDialog.click();
//                     await page.waitForTimeout(2000);

//                     // Get filtered data
//                     let filteredRecords: string[] = [];
//                     await functions.dataContainsInColumn(ColumnNo, filteredRecords);

//                     // Clean filtered data
//                     const cleanedFiltered = filteredRecords.map(x => x.split('(')[0].trim());

//                     // Validate values
//                     for (const value of cleanedFiltered) {

//                         if (value !== currentOption) {
//                             console.log(`Value mismatch → Expected: "${currentOption}", Actual: "${value}"`);
//                         }

//                         expect(value).toBe(currentOption);
//                     }

//                     // Validate count
//                     if (cleanedFiltered.length !== expectedCount) {
//                         console.log(`Count mismatch → Expected: ${expectedCount}, Actual: ${cleanedFiltered.length}`);
//                     }

//                     expect(cleanedFiltered.length).toBe(expectedCount);

//                     index++;
//                 }

//             });


//             test('TC_Verify_PaymentInterval_Dropdown_Filter_Trail_Tab', async ({ }) => {

//                 const nthFilter = 3;

//                 const { page, filter, pagination, functions, tab } = await defaultBrowser();

//                 await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//                 await page.locator('.body-section').first().waitFor({ state: 'visible' });
//                 await page.waitForTimeout(2000);
//                 await tab.TrialTab.click()
//                 await page.waitForTimeout(2000);

//                 const ColumnNo = 5;

//                 let allRecords: string[] = [];

//                 // Get full dataset
//                 await functions.dataContainsInColumn(ColumnNo, allRecords);

//                 // Extract Payment Interval (text inside brackets)
//                 const extractedRecords = allRecords.map(x =>
//                     x.split('(')[1]?.replace(')', '').trim()
//                 );

//                 await pagination.FirstPageBtn.click();
//                 await page.waitForTimeout(2000);

//                 // Fetch dropdown options
//                 await filter.filterBtn.click();
//                 await page.waitForTimeout(2000);

//                 await filter.OpenDropdown.nth(nthFilter).click();
//                 await page.waitForTimeout(2000);

//                 const optionsText = await filter.dialogBox.nth(1).innerText();
//                 const options = optionsText.split('\n').map(x => x.trim());

//                 filter.closeMoreFilterDialog.click();

//                 let index = 1;

//                 // Iterate through each filter option
//                 while (options.length > index) {

//                     const currentOption = options[index];

//                     await pagination.FirstPageBtn.click();
//                     await page.waitForTimeout(2000);

//                     // Calculate expected count
//                     const expectedCount = extractedRecords.filter(x => x === currentOption).length;

//                     // Apply filter
//                     await filter.filterBtn.click();
//                     await page.waitForTimeout(2000);

//                     await filter.FilterPlaceholders.nth(nthFilter).hover()
//                     const ClearFilter = filter.clearFilter.nth(nthFilter);
//                     if (await ClearFilter.isVisible()) {
//                         await ClearFilter.click();
//                     }

//                     await filter.OpenDropdown.nth(nthFilter).click();
//                     await page.waitForTimeout(2000);

//                     await filter.dialogBox.nth(1)
//                         .getByText(currentOption, { exact: true })
//                         .click();

//                     filter.closeMoreFilterDialog.click();
//                     await page.waitForTimeout(2000);

//                     // Fetch filtered data
//                     let filteredRecords: string[] = [];
//                     await functions.dataContainsInColumn(ColumnNo, filteredRecords);

//                     // Validate values (extract again before compare)
//                     for (const value of filteredRecords) {

//                         const extractedValue = value.split('(')[1]?.replace(')', '').trim();

//                         if (extractedValue !== currentOption) {
//                             console.log(`Value mismatch → Expected: "${currentOption}", Actual: "${extractedValue}"`);
//                         }

//                         expect(extractedValue).toBe(currentOption);
//                     }

//                     // Validate count
//                     if (filteredRecords.length !== expectedCount) {
//                         console.log(`Count mismatch → Expected: ${expectedCount}, Actual: ${filteredRecords.length}`);
//                     }

//                     expect(filteredRecords.length).toBe(expectedCount);

//                     index++;
//                 }

//             });


//             test('TC_Verify_TenantStatus_Dropdown_Filter_Trail_Tab', async ({ }) => {

//                 const nthFilter = 4;

//                 const { page, filter, pagination, functions, tab } = await defaultBrowser();

//                 await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//                 await page.locator('.body-section').first().waitFor({ state: 'visible' });
//                 await page.waitForTimeout(2000);
//                 await tab.TrialTab.click()
//                 await page.waitForTimeout(2000);

//                 const ColumnNo = 4;

//                 let allRecords: string[] = [];

//                 // Get full dataset
//                 await functions.dataContainsInColumn(ColumnNo, allRecords);

//                 await pagination.FirstPageBtn.click();
//                 await page.waitForTimeout(2000);

//                 // Fetch dropdown options
//                 await filter.filterBtn.click();
//                 await page.waitForTimeout(2000);

//                 await filter.OpenDropdown.nth(nthFilter).click();
//                 await page.waitForTimeout(2000);

//                 const optionsText = await filter.dialogBox.nth(1).innerText();
//                 const options = optionsText.split('\n').map(x => x.trim());

//                 filter.closeMoreFilterDialog.click();

//                 let index = 1;

//                 // Iterate each dropdown option
//                 while (options.length > index) {

//                     const currentOption = options[index];

//                     await pagination.FirstPageBtn.click();
//                     await page.waitForTimeout(2000);

//                     // Calculate expected count
//                     const expectedCount = allRecords.filter(x => x === currentOption).length;

//                     // Apply filter
//                     await filter.filterBtn.click();
//                     await page.waitForTimeout(2000);

//                     await filter.FilterPlaceholders.nth(nthFilter).hover()
//                     const ClearFilter = filter.clearFilter.nth(nthFilter);
//                     if (await ClearFilter.isVisible()) {
//                         await ClearFilter.click();
//                     }

//                     await filter.OpenDropdown.nth(nthFilter).click();
//                     await page.waitForTimeout(2000);

//                     await filter.dialogBox.nth(1)
//                         .getByText(currentOption, { exact: true })
//                         .click();

//                     filter.closeMoreFilterDialog.click();
//                     await page.waitForTimeout(2000);

//                     // Get filtered records
//                     let filteredRecords: string[] = [];
//                     await functions.dataContainsInColumn(ColumnNo, filteredRecords);

//                     // Validate values
//                     for (const value of filteredRecords) {

//                         if (value !== currentOption) {
//                             console.log(`Value mismatch → Expected: "${currentOption}", Actual: "${value}"`);
//                         }

//                         expect(value).toBe(currentOption);
//                     }

//                     // Validate count
//                     if (filteredRecords.length !== expectedCount) {
//                         console.log(`Count mismatch → Expected: ${expectedCount}, Actual: ${filteredRecords.length}`);
//                     }

//                     expect(filteredRecords.length).toBe(expectedCount);

//                     index++;
//                 }

//             });


//             test('TC_Verify_ServiceType_Dropdown_Filter_Trail_Tab', async ({ }) => {

//                 const nthFilter = 5;

//                 const { page, filter, pagination, functions, tab } = await defaultBrowser();

//                 await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//                 await page.locator('.body-section').first().waitFor({ state: 'visible' });
//                 await page.waitForTimeout(2000);
//                 await tab.TrialTab.click()
//                 await page.waitForTimeout(2000);

//                 const ColumnNo = 10;

//                 let allRecords: string[] = [];

//                 // Get full dataset
//                 await functions.dataContainsInColumn(ColumnNo, allRecords);

//                 await pagination.FirstPageBtn.click();
//                 await page.waitForTimeout(2000);

//                 // Fetch dropdown options
//                 await filter.filterBtn.click();
//                 await page.waitForTimeout(2000);

//                 await filter.OpenDropdown.nth(nthFilter).click();
//                 await page.waitForTimeout(2000);

//                 const optionsText = await filter.dialogBox.nth(1).innerText();
//                 const options = optionsText.split('\n').map(x => x.trim());

//                 filter.closeMoreFilterDialog.click();

//                 let index = 1;

//                 // Iterate each dropdown option
//                 while (options.length > index) {

//                     const currentOption = options[index];

//                     await pagination.FirstPageBtn.click();
//                     await page.waitForTimeout(2000);

//                     // Calculate expected count
//                     const expectedCount = allRecords.filter(x => x === currentOption).length;

//                     // Apply filter
//                     await filter.filterBtn.click();
//                     await page.waitForTimeout(2000);

//                     await filter.FilterPlaceholders.nth(nthFilter).hover()
//                     const ClearFilter = filter.clearFilter.nth(nthFilter);
//                     if (await ClearFilter.isVisible()) {
//                         await ClearFilter.click();
//                     }

//                     await filter.OpenDropdown.nth(nthFilter).click();
//                     await page.waitForTimeout(2000);

//                     await filter.dialogBox.nth(1)
//                         .getByText(currentOption, { exact: true })
//                         .click();

//                     filter.closeMoreFilterDialog.click();
//                     await page.waitForTimeout(2000);

//                     // Fetch filtered data
//                     let filteredRecords: string[] = [];
//                     await functions.dataContainsInColumn(ColumnNo, filteredRecords);

//                     // Validate values
//                     for (const value of filteredRecords) {

//                         if (value !== currentOption) {
//                             console.log(`Value mismatch → Expected: "${currentOption}", Actual: "${value}"`);
//                         }

//                         expect(value).toBe(currentOption);
//                     }

//                     // Validate count
//                     if (filteredRecords.length !== expectedCount) {
//                         console.log(`Count mismatch → Expected: ${expectedCount}, Actual: ${filteredRecords.length}`);
//                     }

//                     expect(filteredRecords.length).toBe(expectedCount);

//                     index++;
//                 }

//             });


//         })

//         test.describe('Active Tab', () => {


//             test('TC_Verify_ProductType_Dropdown_Filter_Active_Tab', async ({ }) => {

//                 const nthFilter = 0;

//                 const { page, filter, pagination, functions, tab } = await defaultBrowser();

//                 await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//                 await page.locator('.body-section').first().waitFor({ state: 'visible' });
//                 await page.waitForTimeout(2000);
//                 await tab.ActiveTab.click()
//                 await page.waitForTimeout(2000);

//                 await filter.setCustomRange('10/10/2025 - 6/7/2026');
//                 await page.waitForTimeout(2000);

//                 const ColumnNo = 8;

//                 let allRecords: string[] = [];
//                 await functions.dataContainsInColumn(ColumnNo, allRecords);

//                 await pagination.FirstPageBtn.click();
//                 await page.waitForTimeout(2000);

//                 // Fetch dropdown values
//                 await filter.filterBtn.click();
//                 await page.waitForTimeout(2000);

//                 await filter.OpenDropdown.nth(nthFilter).click();
//                 await page.waitForTimeout(2000);

//                 const optionsText = await filter.dialogBox.nth(1).innerText();
//                 const options = optionsText.split('\n').map(x => x.trim());

//                 filter.closeMoreFilterDialog.click();

//                 let index = 1;

//                 // Validate each dropdown option
//                 while (options.length > index) {

//                     await pagination.FirstPageBtn.click();
//                     await page.waitForTimeout(2000);

//                     // Calculate expected count
//                     let expectedCount = allRecords.filter(x => x === options[index]).length;

//                     // Apply filter
//                     await filter.filterBtn.click();
//                     await page.waitForTimeout(2000);

//                     await filter.FilterPlaceholders.nth(nthFilter).hover()
//                     const ClearFilter = filter.clearFilter.nth(nthFilter);
//                     if (await ClearFilter.isVisible()) {
//                         await ClearFilter.click();
//                     }

//                     await filter.OpenDropdown.nth(nthFilter).click();
//                     await page.waitForTimeout(2000);

//                     await filter.dialogBox.nth(1)
//                         .getByText(options[index], { exact: true })
//                         .click();

//                     filter.closeMoreFilterDialog.click();
//                     await page.waitForTimeout(2000);

//                     // Get filtered data
//                     let filteredRecords: string[] = [];
//                     await functions.dataContainsInColumn(ColumnNo, filteredRecords);

//                     // Validate each row
//                     for (const value of filteredRecords) {

//                         if (value !== options[index]) {
//                             console.log(`Value mismatch: Expected "${options[index]}" but found "${value}"`);
//                         }

//                         expect(value).toBe(options[index]);
//                     }

//                     // Validate count
//                     if (filteredRecords.length !== expectedCount) {
//                         console.log(`Count mismatch: Expected ${expectedCount}, Actual ${filteredRecords.length}`);
//                     }

//                     expect(filteredRecords.length).toBe(expectedCount);

//                     index++;
//                 }

//             });


//             test('TC_Verify_Provisional_Dropdown_Filter_Active_Tab', async ({ }) => {

//                 const nthFilter = 1;

//                 const { page, filter, pagination, functions, browser, tab } = await defaultBrowser();

//                 await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//                 await page.locator('.body-section').first().waitFor({ state: 'visible' });
//                 await page.waitForTimeout(2000);
//                 await tab.ActiveTab.click()
//                 await page.waitForTimeout(2000);

//                 await filter.setCustomRange('10/10/2025 - 6/7/2026');
//                 await page.waitForTimeout(2000);

//                 const ColumnNo = 9;

//                 let allRecords: string[] = [];

//                 // Get complete dataset before filtering
//                 await functions.dataContainsInColumn(ColumnNo, allRecords);

//                 await pagination.FirstPageBtn.click();
//                 await page.waitForTimeout(2000);

//                 // Fetch dropdown filter options
//                 await filter.filterBtn.click();
//                 await page.waitForTimeout(2000);

//                 await filter.OpenDropdown.nth(nthFilter).click();
//                 await page.waitForTimeout(2000);

//                 const optionsText = await filter.dialogBox.nth(1).innerText();
//                 const options = optionsText.split('\n').map(x => x.trim());

//                 filter.closeMoreFilterDialog.click();

//                 let index = 1;

//                 // Iterate through each filter option
//                 while (options.length > index) {

//                     await pagination.FirstPageBtn.click();
//                     await page.waitForTimeout(2000);

//                     // Calculate expected count from full dataset
//                     const expectedCount = allRecords.filter(x => x === options[index]).length;

//                     // Open filter and clear previous selection
//                     await filter.filterBtn.click();
//                     await page.waitForTimeout(2000);

//                     await filter.FilterPlaceholders.nth(nthFilter).hover()
//                     const ClearFilter = filter.clearFilter.nth(nthFilter);
//                     if (await ClearFilter.isVisible()) {
//                         await ClearFilter.click();
//                     }

//                     // Apply new filter
//                     await filter.OpenDropdown.nth(nthFilter).click();
//                     await page.waitForTimeout(2000);

//                     await filter.dialogBox.nth(1)
//                         .getByText(options[index], { exact: true })
//                         .click();

//                     filter.closeMoreFilterDialog.click();
//                     await page.waitForTimeout(2000);

//                     // Fetch filtered dataset
//                     let filteredRecords: string[] = [];
//                     await functions.dataContainsInColumn(ColumnNo, filteredRecords);

//                     // Validate each record matches selected filter
//                     for (const value of filteredRecords) {

//                         if (value !== options[index]) {
//                             console.log(`Value mismatch → Expected: "${options[index]}", Actual: "${value}"`);
//                         }

//                         expect(value).toBe(options[index]);
//                     }

//                     // Validate count accuracy
//                     if (filteredRecords.length !== expectedCount) {
//                         console.log(`Count mismatch → Expected: ${expectedCount}, Actual: ${filteredRecords.length}`);
//                     }

//                     expect(filteredRecords.length).toBe(expectedCount);

//                     index++;
//                 }

//                 // Clean up
//                 await page.close();
//                 await browser.close();

//             });


//             test('TC_Verify_Plan_Dropdown_Filter_Active_Tab', async ({ }) => {

//                 const nthFilter = 2;

//                 const { page, filter, pagination, functions, tab } = await defaultBrowser();
//                 test.setTimeout(5000000);

//                 await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//                 await page.locator('.body-section').first().waitFor({ state: 'visible' });
//                 await page.waitForTimeout(2000);
//                 await tab.ActiveTab.click()
//                 await page.waitForTimeout(2000);

//                 await filter.setCustomRange('1/10/2026 - 6/8/2026');
//                 await page.waitForTimeout(2000);

//                 const ColumnNo = 5;

//                 let allRecords: string[] = [];

//                 // Fetch full dataset
//                 await functions.dataContainsInColumn(ColumnNo, allRecords);

//                 // Clean data (remove text inside brackets)
//                 const cleanedRecords = allRecords.map(x => x.split('(')[0].trim());

//                 // Fetch dropdown options
//                 await filter.filterBtn.click();
//                 await page.waitForTimeout(2000);

//                 await filter.OpenDropdown.nth(nthFilter).click();
//                 await page.waitForTimeout(2000);

//                 const optionsText = await filter.dialogBox.nth(1).innerText();
//                 const options = optionsText.split('\n').map(x => x.trim());

//                 filter.closeMoreFilterDialog.click();

//                 let index = 1;

//                 // Iterate through each filter option
//                 while (options.length > index) {

//                     const currentOption = options[index];

//                     // Skip unwanted options
//                     if (currentOption === 'Active' || currentOption === 'Archived') {
//                         index++;
//                         continue;
//                     }

//                     await pagination.FirstPageBtn.click();
//                     await page.waitForTimeout(2000);

//                     // Calculate expected count
//                     const expectedCount = cleanedRecords.filter(x => x === currentOption).length;

//                     // Apply filter
//                     await filter.filterBtn.click();
//                     await page.waitForTimeout(2000);

//                     await filter.FilterPlaceholders.nth(nthFilter).hover()
//                     const ClearFilter = filter.clearFilter.nth(nthFilter);
//                     if (await ClearFilter.isVisible()) {
//                         await ClearFilter.click();
//                     }

//                     await filter.OpenDropdown.nth(nthFilter).click();
//                     await page.waitForTimeout(2000);

//                     await filter.dialogBox.nth(1)
//                         .getByText(currentOption, { exact: true })
//                         .click();

//                     filter.closeMoreFilterDialog.click();
//                     await page.waitForTimeout(2000);

//                     // Get filtered data
//                     let filteredRecords: string[] = [];
//                     await functions.dataContainsInColumn(ColumnNo, filteredRecords);

//                     // Clean filtered data
//                     const cleanedFiltered = filteredRecords.map(x => x.split('(')[0].trim());

//                     // Validate values
//                     for (const value of cleanedFiltered) {

//                         if (value !== currentOption) {
//                             console.log(`Value mismatch → Expected: "${currentOption}", Actual: "${value}"`);
//                         }

//                         expect(value).toBe(currentOption);
//                     }

//                     // Validate count
//                     if (cleanedFiltered.length !== expectedCount) {
//                         console.log(`Count mismatch → Expected: ${expectedCount}, Actual: ${cleanedFiltered.length}`);
//                     }

//                     expect(cleanedFiltered.length).toBe(expectedCount);

//                     index++;
//                 }

//             });


//             test('TC_Verify_PaymentInterval_Dropdown_Filter_Active_Tab', async ({ }) => {

//                 const nthFilter = 3;

//                 const { page, filter, pagination, functions, tab } = await defaultBrowser();

//                 await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//                 await page.locator('.body-section').first().waitFor({ state: 'visible' });
//                 await page.waitForTimeout(2000);
//                 await tab.ActiveTab.click()
//                 await page.waitForTimeout(2000);

//                 const ColumnNo = 5;

//                 let allRecords: string[] = [];

//                 // Get full dataset
//                 await functions.dataContainsInColumn(ColumnNo, allRecords);

//                 // Extract Payment Interval (text inside brackets)
//                 const extractedRecords = allRecords.map(x =>
//                     x.split('(')[1]?.replace(')', '').trim()
//                 );

//                 await pagination.FirstPageBtn.click();
//                 await page.waitForTimeout(2000);

//                 // Fetch dropdown options
//                 await filter.filterBtn.click();
//                 await page.waitForTimeout(2000);

//                 await filter.OpenDropdown.nth(nthFilter).click();
//                 await page.waitForTimeout(2000);

//                 const optionsText = await filter.dialogBox.nth(1).innerText();
//                 const options = optionsText.split('\n').map(x => x.trim());

//                 filter.closeMoreFilterDialog.click();

//                 let index = 1;

//                 // Iterate through each filter option
//                 while (options.length > index) {

//                     const currentOption = options[index];

//                     await pagination.FirstPageBtn.click();
//                     await page.waitForTimeout(2000);

//                     // Calculate expected count
//                     const expectedCount = extractedRecords.filter(x => x === currentOption).length;

//                     // Apply filter
//                     await filter.filterBtn.click();
//                     await page.waitForTimeout(2000);

//                     await filter.FilterPlaceholders.nth(nthFilter).hover()
//                     const ClearFilter = filter.clearFilter.nth(nthFilter);
//                     if (await ClearFilter.isVisible()) {
//                         await ClearFilter.click();
//                     }

//                     await filter.OpenDropdown.nth(nthFilter).click();
//                     await page.waitForTimeout(2000);

//                     await filter.dialogBox.nth(1)
//                         .getByText(currentOption, { exact: true })
//                         .click();

//                     filter.closeMoreFilterDialog.click();
//                     await page.waitForTimeout(2000);

//                     // Fetch filtered data
//                     let filteredRecords: string[] = [];
//                     await functions.dataContainsInColumn(ColumnNo, filteredRecords);

//                     // Validate values (extract again before compare)
//                     for (const value of filteredRecords) {

//                         const extractedValue = value.split('(')[1]?.replace(')', '').trim();

//                         if (extractedValue !== currentOption) {
//                             console.log(`Value mismatch → Expected: "${currentOption}", Actual: "${extractedValue}"`);
//                         }

//                         expect(extractedValue).toBe(currentOption);
//                     }

//                     // Validate count
//                     if (filteredRecords.length !== expectedCount) {
//                         console.log(`Count mismatch → Expected: ${expectedCount}, Actual: ${filteredRecords.length}`);
//                     }

//                     expect(filteredRecords.length).toBe(expectedCount);

//                     index++;
//                 }

//             });


//             test('TC_Verify_TenantStatus_Dropdown_Filter_Active_Tab', async ({ }) => {

//                 const nthFilter = 4;

//                 const { page, filter, pagination, functions, tab } = await defaultBrowser();

//                 await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//                 await page.locator('.body-section').first().waitFor({ state: 'visible' });
//                 await page.waitForTimeout(2000);
//                 await tab.ActiveTab.click()
//                 await page.waitForTimeout(2000);

//                 const ColumnNo = 4;

//                 let allRecords: string[] = [];

//                 // Get full dataset
//                 await functions.dataContainsInColumn(ColumnNo, allRecords);

//                 await pagination.FirstPageBtn.click();
//                 await page.waitForTimeout(2000);

//                 // Fetch dropdown options
//                 await filter.filterBtn.click();
//                 await page.waitForTimeout(2000);

//                 await filter.OpenDropdown.nth(nthFilter).click();
//                 await page.waitForTimeout(2000);

//                 const optionsText = await filter.dialogBox.nth(1).innerText();
//                 const options = optionsText.split('\n').map(x => x.trim());

//                 filter.closeMoreFilterDialog.click();

//                 let index = 1;

//                 // Iterate each dropdown option
//                 while (options.length > index) {

//                     const currentOption = options[index];

//                     await pagination.FirstPageBtn.click();
//                     await page.waitForTimeout(2000);

//                     // Calculate expected count
//                     const expectedCount = allRecords.filter(x => x === currentOption).length;

//                     // Apply filter
//                     await filter.filterBtn.click();
//                     await page.waitForTimeout(2000);

//                     await filter.FilterPlaceholders.nth(nthFilter).hover()
//                     const ClearFilter = filter.clearFilter.nth(nthFilter);
//                     if (await ClearFilter.isVisible()) {
//                         await ClearFilter.click();
//                     }

//                     await filter.OpenDropdown.nth(nthFilter).click();
//                     await page.waitForTimeout(2000);

//                     await filter.dialogBox.nth(1)
//                         .getByText(currentOption, { exact: true })
//                         .click();

//                     filter.closeMoreFilterDialog.click();
//                     await page.waitForTimeout(2000);

//                     // Get filtered records
//                     let filteredRecords: string[] = [];
//                     await functions.dataContainsInColumn(ColumnNo, filteredRecords);

//                     // Validate values
//                     for (const value of filteredRecords) {

//                         if (value !== currentOption) {
//                             console.log(`Value mismatch → Expected: "${currentOption}", Actual: "${value}"`);
//                         }

//                         expect(value).toBe(currentOption);
//                     }

//                     // Validate count
//                     if (filteredRecords.length !== expectedCount) {
//                         console.log(`Count mismatch → Expected: ${expectedCount}, Actual: ${filteredRecords.length}`);
//                     }

//                     expect(filteredRecords.length).toBe(expectedCount);

//                     index++;
//                 }

//             });


//             test('TC_Verify_ServiceType_Dropdown_Filter_Active_Tab', async ({ }) => {

//                 const nthFilter = 5;

//                 const { page, filter, pagination, functions, tab } = await defaultBrowser();

//                 await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//                 await page.locator('.body-section').first().waitFor({ state: 'visible' });
//                 await page.waitForTimeout(2000);
//                 await tab.ActiveTab.click()
//                 await page.waitForTimeout(2000);

//                 const ColumnNo = 10;

//                 let allRecords: string[] = [];

//                 // Get full dataset
//                 await functions.dataContainsInColumn(ColumnNo, allRecords);

//                 await pagination.FirstPageBtn.click();
//                 await page.waitForTimeout(2000);

//                 // Fetch dropdown options
//                 await filter.filterBtn.click();
//                 await page.waitForTimeout(2000);

//                 await filter.OpenDropdown.nth(nthFilter).click();
//                 await page.waitForTimeout(2000);

//                 const optionsText = await filter.dialogBox.nth(1).innerText();
//                 const options = optionsText.split('\n').map(x => x.trim());

//                 filter.closeMoreFilterDialog.click();

//                 let index = 1;

//                 // Iterate each dropdown option
//                 while (options.length > index) {

//                     const currentOption = options[index];

//                     await pagination.FirstPageBtn.click();
//                     await page.waitForTimeout(2000);

//                     // Calculate expected count
//                     const expectedCount = allRecords.filter(x => x === currentOption).length;

//                     // Apply filter
//                     await filter.filterBtn.click();
//                     await page.waitForTimeout(2000);

//                     await filter.FilterPlaceholders.nth(nthFilter).hover()
//                     const ClearFilter = filter.clearFilter.nth(nthFilter);
//                     if (await ClearFilter.isVisible()) {
//                         await ClearFilter.click();
//                     }

//                     await filter.OpenDropdown.nth(nthFilter).click();
//                     await page.waitForTimeout(2000);

//                     await filter.dialogBox.nth(1)
//                         .getByText(currentOption, { exact: true })
//                         .click();

//                     filter.closeMoreFilterDialog.click();
//                     await page.waitForTimeout(2000);

//                     // Fetch filtered data
//                     let filteredRecords: string[] = [];
//                     await functions.dataContainsInColumn(ColumnNo, filteredRecords);

//                     // Validate values
//                     for (const value of filteredRecords) {

//                         if (value !== currentOption) {
//                             console.log(`Value mismatch → Expected: "${currentOption}", Actual: "${value}"`);
//                         }

//                         expect(value).toBe(currentOption);
//                     }

//                     // Validate count
//                     if (filteredRecords.length !== expectedCount) {
//                         console.log(`Count mismatch → Expected: ${expectedCount}, Actual: ${filteredRecords.length}`);
//                     }

//                     expect(filteredRecords.length).toBe(expectedCount);

//                     index++;
//                 }

//             });


//         })

//         test.describe('Suspended Tab', () => {

//             test('TC_Verify_ProductType_Dropdown_Filter_Suspended_Tab', async ({ }) => {

//                 const nthFilter = 0;

//                 const { page, filter, pagination, functions, tab } = await defaultBrowser();

//                 await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//                 await page.locator('.body-section').first().waitFor({ state: 'visible' });
//                 await page.waitForTimeout(2000);
//                 await tab.SuspendedTab.click()
//                 await page.waitForTimeout(2000);

//                 await filter.setCustomRange('10/10/2025 - 6/7/2026');
//                 await page.waitForTimeout(2000);

//                 const ColumnNo = 8;

//                 let allRecords: string[] = [];
//                 await functions.dataContainsInColumn(ColumnNo, allRecords);

//                 await pagination.FirstPageBtn.click();
//                 await page.waitForTimeout(2000);

//                 // Fetch dropdown values
//                 await filter.filterBtn.click();
//                 await page.waitForTimeout(2000);

//                 await filter.OpenDropdown.nth(nthFilter).click();
//                 await page.waitForTimeout(2000);

//                 const optionsText = await filter.dialogBox.nth(1).innerText();
//                 const options = optionsText.split('\n').map(x => x.trim());

//                 filter.closeMoreFilterDialog.click();

//                 let index = 1;

//                 // Validate each dropdown option
//                 while (options.length > index) {

//                     await pagination.FirstPageBtn.click();
//                     await page.waitForTimeout(2000);

//                     // Calculate expected count
//                     let expectedCount = allRecords.filter(x => x === options[index]).length;

//                     // Apply filter
//                     await filter.filterBtn.click();
//                     await page.waitForTimeout(2000);

//                     await filter.FilterPlaceholders.nth(nthFilter).hover()
//                     const ClearFilter = filter.clearFilter.nth(nthFilter);
//                     if (await ClearFilter.isVisible()) {
//                         await ClearFilter.click();
//                     }

//                     await filter.OpenDropdown.nth(nthFilter).click();
//                     await page.waitForTimeout(2000);

//                     await filter.dialogBox.nth(1)
//                         .getByText(options[index], { exact: true })
//                         .click();

//                     filter.closeMoreFilterDialog.click();
//                     await page.waitForTimeout(2000);

//                     // Get filtered data
//                     let filteredRecords: string[] = [];
//                     await functions.dataContainsInColumn(ColumnNo, filteredRecords);

//                     // Validate each row
//                     for (const value of filteredRecords) {

//                         if (value !== options[index]) {
//                             console.log(`Value mismatch: Expected "${options[index]}" but found "${value}"`);
//                         }

//                         expect(value).toBe(options[index]);
//                     }

//                     // Validate count
//                     if (filteredRecords.length !== expectedCount) {
//                         console.log(`Count mismatch: Expected ${expectedCount}, Actual ${filteredRecords.length}`);
//                     }

//                     expect(filteredRecords.length).toBe(expectedCount);

//                     index++;
//                 }

//             });


//             test('TC_Verify_Provisional_Dropdown_Filter_Suspended_Tab', async ({ }) => {

//                 const nthFilter = 1;

//                 const { page, filter, pagination, functions, browser, tab } = await defaultBrowser();

//                 await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//                 await page.locator('.body-section').first().waitFor({ state: 'visible' });
//                 await page.waitForTimeout(2000);
//                 await tab.SuspendedTab.click()
//                 await page.waitForTimeout(2000);

//                 await filter.setCustomRange('10/10/2025 - 6/7/2026');
//                 await page.waitForTimeout(2000);

//                 const ColumnNo = 9;

//                 let allRecords: string[] = [];

//                 // Get complete dataset before filtering
//                 await functions.dataContainsInColumn(ColumnNo, allRecords);

//                 await pagination.FirstPageBtn.click();
//                 await page.waitForTimeout(2000);

//                 // Fetch dropdown filter options
//                 await filter.filterBtn.click();
//                 await page.waitForTimeout(2000);

//                 await filter.OpenDropdown.nth(nthFilter).click();
//                 await page.waitForTimeout(2000);

//                 const optionsText = await filter.dialogBox.nth(1).innerText();
//                 const options = optionsText.split('\n').map(x => x.trim());

//                 filter.closeMoreFilterDialog.click();

//                 let index = 1;

//                 // Iterate through each filter option
//                 while (options.length > index) {

//                     await pagination.FirstPageBtn.click();
//                     await page.waitForTimeout(2000);

//                     // Calculate expected count from full dataset
//                     const expectedCount = allRecords.filter(x => x === options[index]).length;

//                     // Open filter and clear previous selection
//                     await filter.filterBtn.click();
//                     await page.waitForTimeout(2000);

//                     await filter.FilterPlaceholders.nth(nthFilter).hover()
//                     const ClearFilter = filter.clearFilter.nth(nthFilter);
//                     if (await ClearFilter.isVisible()) {
//                         await ClearFilter.click();
//                     }

//                     // Apply new filter
//                     await filter.OpenDropdown.nth(nthFilter).click();
//                     await page.waitForTimeout(2000);

//                     await filter.dialogBox.nth(1)
//                         .getByText(options[index], { exact: true })
//                         .click();

//                     filter.closeMoreFilterDialog.click();
//                     await page.waitForTimeout(2000);

//                     // Fetch filtered dataset
//                     let filteredRecords: string[] = [];
//                     await functions.dataContainsInColumn(ColumnNo, filteredRecords);

//                     // Validate each record matches selected filter
//                     for (const value of filteredRecords) {

//                         if (value !== options[index]) {
//                             console.log(`Value mismatch → Expected: "${options[index]}", Actual: "${value}"`);
//                         }

//                         expect(value).toBe(options[index]);
//                     }

//                     // Validate count accuracy
//                     if (filteredRecords.length !== expectedCount) {
//                         console.log(`Count mismatch → Expected: ${expectedCount}, Actual: ${filteredRecords.length}`);
//                     }

//                     expect(filteredRecords.length).toBe(expectedCount);

//                     index++;
//                 }

//                 // Clean up
//                 await page.close();
//                 await browser.close();

//             });


//             test('TC_Verify_Plan_Dropdown_Filter_Suspended_Tab', async ({ }) => {

//                 const nthFilter = 2;

//                 const { page, filter, pagination, functions, tab } = await defaultBrowser();
//                 test.setTimeout(5000000);

//                 await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//                 await page.locator('.body-section').first().waitFor({ state: 'visible' });
//                 await page.waitForTimeout(2000);
//                 await tab.SuspendedTab.click()
//                 await page.waitForTimeout(2000);

//                 await filter.setCustomRange('1/10/2026 - 6/8/2026');
//                 await page.waitForTimeout(2000);

//                 const ColumnNo = 5;

//                 let allRecords: string[] = [];

//                 // Fetch full dataset
//                 await functions.dataContainsInColumn(ColumnNo, allRecords);

//                 // Clean data (remove text inside brackets)
//                 const cleanedRecords = allRecords.map(x => x.split('(')[0].trim());

//                 // Fetch dropdown options
//                 await filter.filterBtn.click();
//                 await page.waitForTimeout(2000);

//                 await filter.OpenDropdown.nth(nthFilter).click();
//                 await page.waitForTimeout(2000);

//                 const optionsText = await filter.dialogBox.nth(1).innerText();
//                 const options = optionsText.split('\n').map(x => x.trim());

//                 filter.closeMoreFilterDialog.click();

//                 let index = 1;

//                 // Iterate through each filter option
//                 while (options.length > index) {

//                     const currentOption = options[index];

//                     // Skip unwanted options
//                     if (currentOption === 'Active' || currentOption === 'Archived') {
//                         index++;
//                         continue;
//                     }

//                     await pagination.FirstPageBtn.click();
//                     await page.waitForTimeout(2000);

//                     // Calculate expected count
//                     const expectedCount = cleanedRecords.filter(x => x === currentOption).length;

//                     // Apply filter
//                     await filter.filterBtn.click();
//                     await page.waitForTimeout(2000);

//                     await filter.FilterPlaceholders.nth(nthFilter).hover()
//                     const ClearFilter = filter.clearFilter.nth(nthFilter);
//                     if (await ClearFilter.isVisible()) {
//                         await ClearFilter.click();
//                     }

//                     await filter.OpenDropdown.nth(nthFilter).click();
//                     await page.waitForTimeout(2000);

//                     await filter.dialogBox.nth(1)
//                         .getByText(currentOption, { exact: true })
//                         .click();

//                     filter.closeMoreFilterDialog.click();
//                     await page.waitForTimeout(2000);

//                     // Get filtered data
//                     let filteredRecords: string[] = [];
//                     await functions.dataContainsInColumn(ColumnNo, filteredRecords);

//                     // Clean filtered data
//                     const cleanedFiltered = filteredRecords.map(x => x.split('(')[0].trim());

//                     // Validate values
//                     for (const value of cleanedFiltered) {

//                         if (value !== currentOption) {
//                             console.log(`Value mismatch → Expected: "${currentOption}", Actual: "${value}"`);
//                         }

//                         expect(value).toBe(currentOption);
//                     }

//                     // Validate count
//                     if (cleanedFiltered.length !== expectedCount) {
//                         console.log(`Count mismatch → Expected: ${expectedCount}, Actual: ${cleanedFiltered.length}`);
//                     }

//                     expect(cleanedFiltered.length).toBe(expectedCount);

//                     index++;
//                 }

//             });


//             test('TC_Verify_PaymentInterval_Dropdown_Filter_Suspended_Tab', async ({ }) => {

//                 const nthFilter = 3;

//                 const { page, filter, pagination, functions, tab } = await defaultBrowser();

//                 await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//                 await page.locator('.body-section').first().waitFor({ state: 'visible' });
//                 await page.waitForTimeout(2000);
//                 await tab.SuspendedTab.click()
//                 await page.waitForTimeout(2000);

//                 const ColumnNo = 5;

//                 let allRecords: string[] = [];

//                 // Get full dataset
//                 await functions.dataContainsInColumn(ColumnNo, allRecords);

//                 // Extract Payment Interval (text inside brackets)
//                 const extractedRecords = allRecords.map(x =>
//                     x.split('(')[1]?.replace(')', '').trim()
//                 );

//                 await pagination.FirstPageBtn.click();
//                 await page.waitForTimeout(2000);

//                 // Fetch dropdown options
//                 await filter.filterBtn.click();
//                 await page.waitForTimeout(2000);

//                 await filter.OpenDropdown.nth(nthFilter).click();
//                 await page.waitForTimeout(2000);

//                 const optionsText = await filter.dialogBox.nth(1).innerText();
//                 const options = optionsText.split('\n').map(x => x.trim());

//                 filter.closeMoreFilterDialog.click();

//                 let index = 1;

//                 // Iterate through each filter option
//                 while (options.length > index) {

//                     const currentOption = options[index];

//                     await pagination.FirstPageBtn.click();
//                     await page.waitForTimeout(2000);

//                     // Calculate expected count
//                     const expectedCount = extractedRecords.filter(x => x === currentOption).length;

//                     // Apply filter
//                     await filter.filterBtn.click();
//                     await page.waitForTimeout(2000);

//                     await filter.FilterPlaceholders.nth(nthFilter).hover()
//                     const ClearFilter = filter.clearFilter.nth(nthFilter);
//                     if (await ClearFilter.isVisible()) {
//                         await ClearFilter.click();
//                     }

//                     await filter.OpenDropdown.nth(nthFilter).click();
//                     await page.waitForTimeout(2000);

//                     await filter.dialogBox.nth(1)
//                         .getByText(currentOption, { exact: true })
//                         .click();

//                     filter.closeMoreFilterDialog.click();
//                     await page.waitForTimeout(2000);

//                     // Fetch filtered data
//                     let filteredRecords: string[] = [];
//                     await functions.dataContainsInColumn(ColumnNo, filteredRecords);

//                     // Validate values (extract again before compare)
//                     for (const value of filteredRecords) {

//                         const extractedValue = value.split('(')[1]?.replace(')', '').trim();

//                         if (extractedValue !== currentOption) {
//                             console.log(`Value mismatch → Expected: "${currentOption}", Actual: "${extractedValue}"`);
//                         }

//                         expect(extractedValue).toBe(currentOption);
//                     }

//                     // Validate count
//                     if (filteredRecords.length !== expectedCount) {
//                         console.log(`Count mismatch → Expected: ${expectedCount}, Actual: ${filteredRecords.length}`);
//                     }

//                     expect(filteredRecords.length).toBe(expectedCount);

//                     index++;
//                 }

//             });


//             test('TC_Verify_TenantStatus_Dropdown_Filter_Suspended_Tab', async ({ }) => {

//                 const nthFilter = 4;

//                 const { page, filter, pagination, functions, tab } = await defaultBrowser();

//                 await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//                 await page.locator('.body-section').first().waitFor({ state: 'visible' });
//                 await page.waitForTimeout(2000);
//                 await tab.SuspendedTab.click()
//                 await page.waitForTimeout(2000);

//                 const ColumnNo = 4;

//                 let allRecords: string[] = [];

//                 // Get full dataset
//                 await functions.dataContainsInColumn(ColumnNo, allRecords);

//                 await pagination.FirstPageBtn.click();
//                 await page.waitForTimeout(2000);

//                 // Fetch dropdown options
//                 await filter.filterBtn.click();
//                 await page.waitForTimeout(2000);

//                 await filter.OpenDropdown.nth(nthFilter).click();
//                 await page.waitForTimeout(2000);

//                 const optionsText = await filter.dialogBox.nth(1).innerText();
//                 const options = optionsText.split('\n').map(x => x.trim());

//                 filter.closeMoreFilterDialog.click();

//                 let index = 1;

//                 // Iterate each dropdown option
//                 while (options.length > index) {

//                     const currentOption = options[index];

//                     await pagination.FirstPageBtn.click();
//                     await page.waitForTimeout(2000);

//                     // Calculate expected count
//                     const expectedCount = allRecords.filter(x => x === currentOption).length;

//                     // Apply filter
//                     await filter.filterBtn.click();
//                     await page.waitForTimeout(2000);

//                     await filter.FilterPlaceholders.nth(nthFilter).hover()
//                     const ClearFilter = filter.clearFilter.nth(nthFilter);
//                     if (await ClearFilter.isVisible()) {
//                         await ClearFilter.click();
//                     }

//                     await filter.OpenDropdown.nth(nthFilter).click();
//                     await page.waitForTimeout(2000);

//                     await filter.dialogBox.nth(1)
//                         .getByText(currentOption, { exact: true })
//                         .click();

//                     filter.closeMoreFilterDialog.click();
//                     await page.waitForTimeout(2000);

//                     // Get filtered records
//                     let filteredRecords: string[] = [];
//                     await functions.dataContainsInColumn(ColumnNo, filteredRecords);

//                     // Validate values
//                     for (const value of filteredRecords) {

//                         if (value !== currentOption) {
//                             console.log(`Value mismatch → Expected: "${currentOption}", Actual: "${value}"`);
//                         }

//                         expect(value).toBe(currentOption);
//                     }

//                     // Validate count
//                     if (filteredRecords.length !== expectedCount) {
//                         console.log(`Count mismatch → Expected: ${expectedCount}, Actual: ${filteredRecords.length}`);
//                     }

//                     expect(filteredRecords.length).toBe(expectedCount);

//                     index++;
//                 }

//             });


//             test('TC_Verify_ServiceType_Dropdown_Filter_Suspended_Tab', async ({ }) => {

//                 const nthFilter = 5;

//                 const { page, filter, pagination, functions, tab } = await defaultBrowser();

//                 await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//                 await page.locator('.body-section').first().waitFor({ state: 'visible' });
//                 await page.waitForTimeout(2000);
//                 await tab.SuspendedTab.click()
//                 await page.waitForTimeout(2000);

//                 const ColumnNo = 10;

//                 let allRecords: string[] = [];

//                 // Get full dataset
//                 await functions.dataContainsInColumn(ColumnNo, allRecords);

//                 await pagination.FirstPageBtn.click();
//                 await page.waitForTimeout(2000);

//                 // Fetch dropdown options
//                 await filter.filterBtn.click();
//                 await page.waitForTimeout(2000);

//                 await filter.OpenDropdown.nth(nthFilter).click();
//                 await page.waitForTimeout(2000);

//                 const optionsText = await filter.dialogBox.nth(1).innerText();
//                 const options = optionsText.split('\n').map(x => x.trim());

//                 filter.closeMoreFilterDialog.click();

//                 let index = 1;

//                 // Iterate each dropdown option
//                 while (options.length > index) {

//                     const currentOption = options[index];

//                     await pagination.FirstPageBtn.click();
//                     await page.waitForTimeout(2000);

//                     // Calculate expected count
//                     const expectedCount = allRecords.filter(x => x === currentOption).length;

//                     // Apply filter
//                     await filter.filterBtn.click();
//                     await page.waitForTimeout(2000);

//                     await filter.FilterPlaceholders.nth(nthFilter).hover()
//                     const ClearFilter = filter.clearFilter.nth(nthFilter);
//                     if (await ClearFilter.isVisible()) {
//                         await ClearFilter.click();
//                     }

//                     await filter.OpenDropdown.nth(nthFilter).click();
//                     await page.waitForTimeout(2000);

//                     await filter.dialogBox.nth(1)
//                         .getByText(currentOption, { exact: true })
//                         .click();

//                     filter.closeMoreFilterDialog.click();
//                     await page.waitForTimeout(2000);

//                     // Fetch filtered data
//                     let filteredRecords: string[] = [];
//                     await functions.dataContainsInColumn(ColumnNo, filteredRecords);

//                     // Validate values
//                     for (const value of filteredRecords) {

//                         if (value !== currentOption) {
//                             console.log(`Value mismatch → Expected: "${currentOption}", Actual: "${value}"`);
//                         }

//                         expect(value).toBe(currentOption);
//                     }

//                     // Validate count
//                     if (filteredRecords.length !== expectedCount) {
//                         console.log(`Count mismatch → Expected: ${expectedCount}, Actual: ${filteredRecords.length}`);
//                     }

//                     expect(filteredRecords.length).toBe(expectedCount);

//                     index++;
//                 }

//             });


//         })

//         test.describe('Deleted Tab', () => {


//             test('TC_Verify_ProductType_Dropdown_Filter_Deleted_Tab', async ({ }) => {

//                 const nthFilter = 0;

//                 const { page, filter, pagination, functions, tab } = await defaultBrowser();

//                 await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//                 await page.locator('.body-section').first().waitFor({ state: 'visible' });
//                 await page.waitForTimeout(2000);
//                 await tab.DeletedTab.click()
//                 await page.waitForTimeout(2000);

//                 await filter.setCustomRange('10/10/2025 - 6/7/2026');
//                 await page.waitForTimeout(2000);

//                 const ColumnNo = 8;

//                 let allRecords: string[] = [];
//                 await functions.dataContainsInColumn(ColumnNo, allRecords);

//                 await pagination.FirstPageBtn.click();
//                 await page.waitForTimeout(2000);

//                 // Fetch dropdown values
//                 await filter.filterBtn.click();
//                 await page.waitForTimeout(2000);

//                 await filter.OpenDropdown.nth(nthFilter).click();
//                 await page.waitForTimeout(2000);

//                 const optionsText = await filter.dialogBox.nth(1).innerText();
//                 const options = optionsText.split('\n').map(x => x.trim());

//                 filter.closeMoreFilterDialog.click();

//                 let index = 1;

//                 // Validate each dropdown option
//                 while (options.length > index) {

//                     await pagination.FirstPageBtn.click();
//                     await page.waitForTimeout(2000);

//                     // Calculate expected count
//                     let expectedCount = allRecords.filter(x => x === options[index]).length;

//                     // Apply filter
//                     await filter.filterBtn.click();
//                     await page.waitForTimeout(2000);

//                     await filter.FilterPlaceholders.nth(nthFilter).hover()
//                     const ClearFilter = filter.clearFilter.nth(nthFilter);
//                     if (await ClearFilter.isVisible()) {
//                         await ClearFilter.click();
//                     }

//                     await filter.OpenDropdown.nth(nthFilter).click();
//                     await page.waitForTimeout(2000);

//                     await filter.dialogBox.nth(1)
//                         .getByText(options[index], { exact: true })
//                         .click();

//                     filter.closeMoreFilterDialog.click();
//                     await page.waitForTimeout(2000);

//                     // Get filtered data
//                     let filteredRecords: string[] = [];
//                     await functions.dataContainsInColumn(ColumnNo, filteredRecords);

//                     // Validate each row
//                     for (const value of filteredRecords) {

//                         if (value !== options[index]) {
//                             console.log(`Value mismatch: Expected "${options[index]}" but found "${value}"`);
//                         }

//                         expect(value).toBe(options[index]);
//                     }

//                     // Validate count
//                     if (filteredRecords.length !== expectedCount) {
//                         console.log(`Count mismatch: Expected ${expectedCount}, Actual ${filteredRecords.length}`);
//                     }

//                     expect(filteredRecords.length).toBe(expectedCount);

//                     index++;
//                 }

//             });


//             test('TC_Verify_Provisional_Dropdown_Filter_Deleted_Tab', async ({ }) => {

//                 const nthFilter = 1;

//                 const { page, filter, pagination, functions, browser, tab } = await defaultBrowser();

//                 await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//                 await page.locator('.body-section').first().waitFor({ state: 'visible' });
//                 await page.waitForTimeout(2000);
//                 await tab.DeletedTab.click()
//                 await page.waitForTimeout(2000);

//                 await filter.setCustomRange('10/10/2025 - 6/7/2026');
//                 await page.waitForTimeout(2000);

//                 const ColumnNo = 9;

//                 let allRecords: string[] = [];

//                 // Get complete dataset before filtering
//                 await functions.dataContainsInColumn(ColumnNo, allRecords);

//                 await pagination.FirstPageBtn.click();
//                 await page.waitForTimeout(2000);

//                 // Fetch dropdown filter options
//                 await filter.filterBtn.click();
//                 await page.waitForTimeout(2000);

//                 await filter.OpenDropdown.nth(nthFilter).click();
//                 await page.waitForTimeout(2000);

//                 const optionsText = await filter.dialogBox.nth(1).innerText();
//                 const options = optionsText.split('\n').map(x => x.trim());

//                 filter.closeMoreFilterDialog.click();

//                 let index = 1;

//                 // Iterate through each filter option
//                 while (options.length > index) {

//                     await pagination.FirstPageBtn.click();
//                     await page.waitForTimeout(2000);

//                     // Calculate expected count from full dataset
//                     const expectedCount = allRecords.filter(x => x === options[index]).length;

//                     // Open filter and clear previous selection
//                     await filter.filterBtn.click();
//                     await page.waitForTimeout(2000);

//                     await filter.FilterPlaceholders.nth(nthFilter).hover()
//                     const ClearFilter = filter.clearFilter.nth(nthFilter);
//                     if (await ClearFilter.isVisible()) {
//                         await ClearFilter.click();
//                     }

//                     // Apply new filter
//                     await filter.OpenDropdown.nth(nthFilter).click();
//                     await page.waitForTimeout(2000);

//                     await filter.dialogBox.nth(1)
//                         .getByText(options[index], { exact: true })
//                         .click();

//                     filter.closeMoreFilterDialog.click();
//                     await page.waitForTimeout(2000);

//                     // Fetch filtered dataset
//                     let filteredRecords: string[] = [];
//                     await functions.dataContainsInColumn(ColumnNo, filteredRecords);

//                     // Validate each record matches selected filter
//                     for (const value of filteredRecords) {

//                         if (value !== options[index]) {
//                             console.log(`Value mismatch → Expected: "${options[index]}", Actual: "${value}"`);
//                         }

//                         expect(value).toBe(options[index]);
//                     }

//                     // Validate count accuracy
//                     if (filteredRecords.length !== expectedCount) {
//                         console.log(`Count mismatch → Expected: ${expectedCount}, Actual: ${filteredRecords.length}`);
//                     }

//                     expect(filteredRecords.length).toBe(expectedCount);

//                     index++;
//                 }

//                 // Clean up
//                 await page.close();
//                 await browser.close();

//             });


//             test('TC_Verify_Plan_Dropdown_Filter_Deleted_Tab', async ({ }) => {

//                 const nthFilter = 2;

//                 const { page, filter, pagination, functions, tab } = await defaultBrowser();
//                 test.setTimeout(5000000);

//                 await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//                 await page.locator('.body-section').first().waitFor({ state: 'visible' });
//                 await page.waitForTimeout(2000);
//                 await tab.DeletedTab.click()
//                 await page.waitForTimeout(2000);

//                 await filter.setCustomRange('1/10/2026 - 6/8/2026');
//                 await page.waitForTimeout(2000);

//                 const ColumnNo = 5;

//                 let allRecords: string[] = [];

//                 // Fetch full dataset
//                 await functions.dataContainsInColumn(ColumnNo, allRecords);

//                 // Clean data (remove text inside brackets)
//                 const cleanedRecords = allRecords.map(x => x.split('(')[0].trim());

//                 // Fetch dropdown options
//                 await filter.filterBtn.click();
//                 await page.waitForTimeout(2000);

//                 await filter.OpenDropdown.nth(nthFilter).click();
//                 await page.waitForTimeout(2000);

//                 const optionsText = await filter.dialogBox.nth(1).innerText();
//                 const options = optionsText.split('\n').map(x => x.trim());

//                 filter.closeMoreFilterDialog.click();

//                 let index = 1;

//                 // Iterate through each filter option
//                 while (options.length > index) {

//                     const currentOption = options[index];

//                     // Skip unwanted options
//                     if (currentOption === 'Active' || currentOption === 'Archived') {
//                         index++;
//                         continue;
//                     }

//                     await pagination.FirstPageBtn.click();
//                     await page.waitForTimeout(2000);

//                     // Calculate expected count
//                     const expectedCount = cleanedRecords.filter(x => x === currentOption).length;

//                     // Apply filter
//                     await filter.filterBtn.click();
//                     await page.waitForTimeout(2000);

//                     await filter.FilterPlaceholders.nth(nthFilter).hover()
//                     const ClearFilter = filter.clearFilter.nth(nthFilter);
//                     if (await ClearFilter.isVisible()) {
//                         await ClearFilter.click();
//                     }

//                     await filter.OpenDropdown.nth(nthFilter).click();
//                     await page.waitForTimeout(2000);

//                     await filter.dialogBox.nth(1)
//                         .getByText(currentOption, { exact: true })
//                         .click();

//                     filter.closeMoreFilterDialog.click();
//                     await page.waitForTimeout(2000);

//                     // Get filtered data
//                     let filteredRecords: string[] = [];
//                     await functions.dataContainsInColumn(ColumnNo, filteredRecords);

//                     // Clean filtered data
//                     const cleanedFiltered = filteredRecords.map(x => x.split('(')[0].trim());

//                     // Validate values
//                     for (const value of cleanedFiltered) {

//                         if (value !== currentOption) {
//                             console.log(`Value mismatch → Expected: "${currentOption}", Actual: "${value}"`);
//                         }

//                         expect(value).toBe(currentOption);
//                     }

//                     // Validate count
//                     if (cleanedFiltered.length !== expectedCount) {
//                         console.log(`Count mismatch → Expected: ${expectedCount}, Actual: ${cleanedFiltered.length}`);
//                     }

//                     expect(cleanedFiltered.length).toBe(expectedCount);

//                     index++;
//                 }

//             });


//             test('TC_Verify_PaymentInterval_Dropdown_Filter_Deleted_Tab', async ({ }) => {

//                 const nthFilter = 3;

//                 const { page, filter, pagination, functions, tab } = await defaultBrowser();

//                 await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//                 await page.locator('.body-section').first().waitFor({ state: 'visible' });
//                 await page.waitForTimeout(2000);
//                 await tab.DeletedTab.click()
//                 await page.waitForTimeout(2000);

//                 const ColumnNo = 5;

//                 let allRecords: string[] = [];

//                 // Get full dataset
//                 await functions.dataContainsInColumn(ColumnNo, allRecords);

//                 // Extract Payment Interval (text inside brackets)
//                 const extractedRecords = allRecords.map(x =>
//                     x.split('(')[1]?.replace(')', '').trim()
//                 );

//                 await pagination.FirstPageBtn.click();
//                 await page.waitForTimeout(2000);

//                 // Fetch dropdown options
//                 await filter.filterBtn.click();
//                 await page.waitForTimeout(2000);

//                 await filter.OpenDropdown.nth(nthFilter).click();
//                 await page.waitForTimeout(2000);

//                 const optionsText = await filter.dialogBox.nth(1).innerText();
//                 const options = optionsText.split('\n').map(x => x.trim());

//                 filter.closeMoreFilterDialog.click();

//                 let index = 1;

//                 // Iterate through each filter option
//                 while (options.length > index) {

//                     const currentOption = options[index];

//                     await pagination.FirstPageBtn.click();
//                     await page.waitForTimeout(2000);

//                     // Calculate expected count
//                     const expectedCount = extractedRecords.filter(x => x === currentOption).length;

//                     // Apply filter
//                     await filter.filterBtn.click();
//                     await page.waitForTimeout(2000);

//                     await filter.FilterPlaceholders.nth(nthFilter).hover()
//                     const ClearFilter = filter.clearFilter.nth(nthFilter);
//                     if (await ClearFilter.isVisible()) {
//                         await ClearFilter.click();
//                     }

//                     await filter.OpenDropdown.nth(nthFilter).click();
//                     await page.waitForTimeout(2000);

//                     await filter.dialogBox.nth(1)
//                         .getByText(currentOption, { exact: true })
//                         .click();

//                     filter.closeMoreFilterDialog.click();
//                     await page.waitForTimeout(2000);

//                     // Fetch filtered data
//                     let filteredRecords: string[] = [];
//                     await functions.dataContainsInColumn(ColumnNo, filteredRecords);

//                     // Validate values (extract again before compare)
//                     for (const value of filteredRecords) {

//                         const extractedValue = value.split('(')[1]?.replace(')', '').trim();

//                         if (extractedValue !== currentOption) {
//                             console.log(`Value mismatch → Expected: "${currentOption}", Actual: "${extractedValue}"`);
//                         }

//                         expect(extractedValue).toBe(currentOption);
//                     }

//                     // Validate count
//                     if (filteredRecords.length !== expectedCount) {
//                         console.log(`Count mismatch → Expected: ${expectedCount}, Actual: ${filteredRecords.length}`);
//                     }

//                     expect(filteredRecords.length).toBe(expectedCount);

//                     index++;
//                 }

//             });


//             test('TC_Verify_TenantStatus_Dropdown_Filter_Deleted_Tab', async ({ }) => {

//                 const nthFilter = 4;

//                 const { page, filter, pagination, functions, tab } = await defaultBrowser();

//                 await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//                 await page.locator('.body-section').first().waitFor({ state: 'visible' });
//                 await page.waitForTimeout(2000);
//                 await tab.DeletedTab.click()
//                 await page.waitForTimeout(2000);

//                 const ColumnNo = 4;

//                 let allRecords: string[] = [];

//                 // Get full dataset
//                 await functions.dataContainsInColumn(ColumnNo, allRecords);

//                 await pagination.FirstPageBtn.click();
//                 await page.waitForTimeout(2000);

//                 // Fetch dropdown options
//                 await filter.filterBtn.click();
//                 await page.waitForTimeout(2000);

//                 await filter.OpenDropdown.nth(nthFilter).click();
//                 await page.waitForTimeout(2000);

//                 const optionsText = await filter.dialogBox.nth(1).innerText();
//                 const options = optionsText.split('\n').map(x => x.trim());

//                 filter.closeMoreFilterDialog.click();

//                 let index = 1;

//                 // Iterate each dropdown option
//                 while (options.length > index) {

//                     const currentOption = options[index];

//                     await pagination.FirstPageBtn.click();
//                     await page.waitForTimeout(2000);

//                     // Calculate expected count
//                     const expectedCount = allRecords.filter(x => x === currentOption).length;

//                     // Apply filter
//                     await filter.filterBtn.click();
//                     await page.waitForTimeout(2000);

//                     await filter.FilterPlaceholders.nth(nthFilter).hover()
//                     const ClearFilter = filter.clearFilter.nth(nthFilter);
//                     if (await ClearFilter.isVisible()) {
//                         await ClearFilter.click();
//                     }

//                     await filter.OpenDropdown.nth(nthFilter).click();
//                     await page.waitForTimeout(2000);

//                     await filter.dialogBox.nth(1)
//                         .getByText(currentOption, { exact: true })
//                         .click();

//                     filter.closeMoreFilterDialog.click();
//                     await page.waitForTimeout(2000);

//                     // Get filtered records
//                     let filteredRecords: string[] = [];
//                     await functions.dataContainsInColumn(ColumnNo, filteredRecords);

//                     // Validate values
//                     for (const value of filteredRecords) {

//                         if (value !== currentOption) {
//                             console.log(`Value mismatch → Expected: "${currentOption}", Actual: "${value}"`);
//                         }

//                         expect(value).toBe(currentOption);
//                     }

//                     // Validate count
//                     if (filteredRecords.length !== expectedCount) {
//                         console.log(`Count mismatch → Expected: ${expectedCount}, Actual: ${filteredRecords.length}`);
//                     }

//                     expect(filteredRecords.length).toBe(expectedCount);

//                     index++;
//                 }

//             });


//             test('TC_Verify_ServiceType_Dropdown_Filter_Deleted_Tab', async ({ }) => {

//                 const nthFilter = 5;

//                 const { page, filter, pagination, functions, tab } = await defaultBrowser();

//                 await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//                 await page.locator('.body-section').first().waitFor({ state: 'visible' });
//                 await page.waitForTimeout(2000);
//                 await tab.DeletedTab.click()
//                 await page.waitForTimeout(2000);

//                 const ColumnNo = 10;

//                 let allRecords: string[] = [];

//                 // Get full dataset
//                 await functions.dataContainsInColumn(ColumnNo, allRecords);

//                 await pagination.FirstPageBtn.click();
//                 await page.waitForTimeout(2000);

//                 // Fetch dropdown options
//                 await filter.filterBtn.click();
//                 await page.waitForTimeout(2000);

//                 await filter.OpenDropdown.nth(nthFilter).click();
//                 await page.waitForTimeout(2000);

//                 const optionsText = await filter.dialogBox.nth(1).innerText();
//                 const options = optionsText.split('\n').map(x => x.trim());

//                 filter.closeMoreFilterDialog.click();

//                 let index = 1;

//                 // Iterate each dropdown option
//                 while (options.length > index) {

//                     const currentOption = options[index];

//                     await pagination.FirstPageBtn.click();
//                     await page.waitForTimeout(2000);

//                     // Calculate expected count
//                     const expectedCount = allRecords.filter(x => x === currentOption).length;

//                     // Apply filter
//                     await filter.filterBtn.click();
//                     await page.waitForTimeout(2000);

//                     await filter.FilterPlaceholders.nth(nthFilter).hover()
//                     const ClearFilter = filter.clearFilter.nth(nthFilter);
//                     if (await ClearFilter.isVisible()) {
//                         await ClearFilter.click();
//                     }

//                     await filter.OpenDropdown.nth(nthFilter).click();
//                     await page.waitForTimeout(2000);

//                     await filter.dialogBox.nth(1)
//                         .getByText(currentOption, { exact: true })
//                         .click();

//                     filter.closeMoreFilterDialog.click();
//                     await page.waitForTimeout(2000);

//                     // Fetch filtered data
//                     let filteredRecords: string[] = [];
//                     await functions.dataContainsInColumn(ColumnNo, filteredRecords);

//                     // Validate values
//                     for (const value of filteredRecords) {

//                         if (value !== currentOption) {
//                             console.log(`Value mismatch → Expected: "${currentOption}", Actual: "${value}"`);
//                         }

//                         expect(value).toBe(currentOption);
//                     }

//                     // Validate count
//                     if (filteredRecords.length !== expectedCount) {
//                         console.log(`Count mismatch → Expected: ${expectedCount}, Actual: ${filteredRecords.length}`);
//                     }

//                     expect(filteredRecords.length).toBe(expectedCount);

//                     index++;
//                 }

//             });


//         })

//     })

//     test.describe('SearchBar filter', () => {


//         test('TC_Verify_Search_Bar_Filter_All_Columns', async ({ }) => {

//             const { page, pagination, table, filter } = await defaultBrowser();

//             test.setTimeout(4500000);

//             await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//             await page.locator('.body-section').first().waitFor({ state: 'visible' });
//             await page.waitForTimeout(3000);

//             await filter.SetOneYearRange();
//             await page.waitForTimeout(2000);

//             // Capture keywords from table
//             const keywords: string[] = await table.columnCells.allInnerTexts();
//             const columnNames: string[] = await table.columnHeader.allInnerTexts();

//             let failedColumns = 0;

//             for (let i = 0; i < keywords.length; i++) {

//                 let keyword = keywords[i];

//                 // Handle special column formats
//                 if (i === 0) {
//                     keyword = keywords[i].split('(')[1]?.replace(')', '').trim();
//                 }

//                 if (i === 4) {
//                     keyword = keywords[i].split('(')[0].trim();
//                 }

//                 if (i === 5) {
//                     keyword = keywords[i].split('$')[1]?.trim();
//                 }

//                 // Apply search
//                 await page.getByPlaceholder('Search').nth(1).fill(keyword);
//                 await page.keyboard.press('Enter');
//                 await page.waitForTimeout(5000);

//                 const isNoRecord = await page.getByText('No records to display').isVisible();

//                 // Validate: search should return results
//                 if (isNoRecord) {
//                     console.log(`Search failed for column: ${columnNames[i]}`);
//                     failedColumns++;
//                 }

//                 expect(isNoRecord).toBe(false);

//                 let totalRecords = Number(await page.locator('#record-total').first().innerText());

//                 // Validate all pages
//                 while (totalRecords > 0) {

//                     const rows = await page.locator('//*[@id="gridcollection_content_table"]/tbody/tr').all();

//                     for (const row of rows) {

//                         const cells = await row.allTextContents();

//                         const present = cells.some(cell => cell.includes(keyword));

//                         // Each row must contain keyword
//                         if (!present) {
//                             console.log(`Keyword "${keyword}" missing in filtered row`);
//                         }

//                         expect(present).toBe(true);
//                     }

//                     await pagination.goToNextPageBtn.click();
//                     await page.waitForTimeout(2000);

//                     totalRecords -= 50;
//                 }

//                 // Reset
//                 await pagination.FirstPageBtn.click();
//                 await page.waitForTimeout(2000);
//             }

//             if (failedColumns === 0) {
//                 console.log('Search filter works across all columns');
//             }

//         });


//         test('TC_Verify_Search_Bar_Partial_And_CaseInsensitive', async ({ }) => {

//             const { page, pagination, table, filter } = await defaultBrowser();

//             test.setTimeout(45000000);

//             await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//             await page.locator('.body-section').first().waitFor({ state: 'visible' });
//             await page.waitForTimeout(3000);

//             await filter.SetOneYearRange();
//             await page.waitForTimeout(2000);

//             const keywords = ['Active', 'aCtIvE', 'a'];

//             for (const keyword of keywords) {

//                 let beforeCount = 0;
//                 let afterCount = 0;

//                 let totalRecords = Number(await page.locator('#record-total').first().innerText());

//                 // Count records BEFORE search
//                 while (totalRecords > 0) {

//                     const rows = await page.locator('//*[@id="gridcollection_content_table"]/tbody/tr').all();

//                     for (const row of rows) {

//                         const cells = await row.allTextContents();

//                         if (cells.some(c => c.includes(keyword))) {
//                             beforeCount++;
//                         }
//                     }

//                     await pagination.goToNextPageBtn.click();
//                     await page.waitForTimeout(2000);

//                     totalRecords -= 50;
//                 }

//                 await pagination.FirstPageBtn.click();
//                 await page.waitForTimeout(2000);

//                 // Apply search
//                 await page.getByPlaceholder('Search').nth(1).fill(keyword);
//                 await page.keyboard.press('Enter');
//                 await page.waitForTimeout(5000);

//                 totalRecords = Number(await page.locator('#record-total').first().innerText());

//                 // Count records AFTER search
//                 while (totalRecords > 0) {

//                     const rows = await page.locator('//*[@id="gridcollection_content_table"]/tbody/tr').all();

//                     for (const row of rows) {

//                         const cells = await row.allTextContents();

//                         const present = cells.some(c => c.includes(keyword));

//                         // Validate filtered rows
//                         if (!present) {
//                             console.log(`Keyword "${keyword}" missing after filter`);
//                         }

//                         expect(present).toBe(true);

//                         if (present) {
//                             afterCount++;
//                         }
//                     }

//                     await pagination.goToNextPageBtn.click();
//                     await page.waitForTimeout(2000);

//                     totalRecords -= 50;
//                 }

//                 // Final count validation
//                 if (beforeCount !== afterCount) {
//                     console.log(`Count mismatch for keyword "${keyword}"`);
//                     console.log(`Before: ${beforeCount}, After: ${afterCount}`);
//                 }

//                 expect(afterCount).toBe(beforeCount);

//                 // Reset search
//                 await page.getByPlaceholder('Search').nth(1).clear();
//                 await page.keyboard.press('Enter');
//                 await page.waitForTimeout(2000);

//                 await pagination.FirstPageBtn.click();
//                 await page.waitForTimeout(2000);
//             }

//         });


//     })

//     test.describe('Paginations', () => {

//         test('TC_Verify_Bottom_Pagination_Next_Previous_And_Count', async ({ }) => {

//             const { page, table, filter, pagination } = await defaultBrowser();

//             await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//             await page.locator('.body-section').first().waitFor({ state: 'visible' });
//             await page.waitForTimeout(3000);

//             await filter.setCustomRange('1/1/2026 - 3/13/2026');
//             await page.waitForTimeout(2000);

//             let expectedCurrentPage = 1;
//             let expectedStart = 1;
//             let totalRecords = 0;

//             // Forward navigation (Next button)
//             while (true) {

//                 const rowsCount = await table.rowCells1.count();
//                 totalRecords += rowsCount;

//                 const actualStart = Number(await pagination.startFrom.innerText());
//                 const actualEnd = Number(await pagination.endAt.innerText());
//                 const actualPage = Number(await pagination.currentPage.innerText());

//                 const expectedEnd = expectedStart + rowsCount - 1;

//                 // Validate start/end/page
//                 if (actualStart !== expectedStart) {
//                     console.log(`Start mismatch → Expected: ${expectedStart}, Actual: ${actualStart}`);
//                 }
//                 expect(actualStart).toBe(expectedStart);

//                 if (actualEnd !== expectedEnd) {
//                     console.log(`End mismatch → Expected: ${expectedEnd}, Actual: ${actualEnd}`);
//                 }
//                 expect(actualEnd).toBe(expectedEnd);

//                 if (actualPage !== expectedCurrentPage) {
//                     console.log(`Page mismatch → Expected: ${expectedCurrentPage}, Actual: ${actualPage}`);
//                 }
//                 expect(actualPage).toBe(expectedCurrentPage);

//                 // Stop if last page
//                 if (await pagination.IsNextPageDisabled.isVisible()) break;

//                 await pagination.goToNextPageBtn.click();
//                 await page.waitForTimeout(2000);

//                 expectedCurrentPage++;
//                 expectedStart += rowsCount;
//             }

//             // Capture final total count from UI
//             const actualTotal = Number(await pagination.totalNoOfItem.innerText());

//             if (actualTotal !== totalRecords) {
//                 console.log(`Total count mismatch → Expected: ${totalRecords}, Actual: ${actualTotal}`);
//             }

//             expect(actualTotal).toBe(totalRecords);

//             // Backward navigation (Previous button)
//             while (expectedCurrentPage > 1) {

//                 const rowsCount = await table.rowCells1.count();

//                 await pagination.goToPreviousPageBtn.click();
//                 await page.waitForTimeout(2000);

//                 expectedCurrentPage--;
//                 expectedStart -= rowsCount;

//                 const actualStart = Number(await pagination.startFrom.innerText());
//                 const actualPage = Number(await pagination.currentPage.innerText());

//                 // Validate backward navigation
//                 if (actualStart !== expectedStart) {
//                     console.log(`Prev Start mismatch → Expected: ${expectedStart}, Actual: ${actualStart}`);
//                 }
//                 expect(actualStart).toBe(expectedStart);

//                 if (actualPage !== expectedCurrentPage) {
//                     console.log(`Prev Page mismatch → Expected: ${expectedCurrentPage}, Actual: ${actualPage}`);
//                 }
//                 expect(actualPage).toBe(expectedCurrentPage);
//             }

//         });

//         test('TC_Verify_Top_Pagination_Next_Previous_Buttons_And_Count', async ({ }) => {

//             const { page, browser, table, filter, pagination } = await defaultBrowser();

//             await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//             await page.locator('.body-section').nth(0).waitFor({ state: 'visible' });
//             await page.waitForTimeout(3000);

//             await filter.setCustomRange('1/1/2026 - 3/13/2026');

//             let actualStartFrom = Number(await pagination.startFrom.innerText());
//             let actualEndAt = Number(await pagination.endAt.innerText());
//             let actualTotalNoOfItem = Number(await pagination.totalNoOfItem.innerText());
//             let actualCurrentPage = Number(await pagination.currentPage.innerText());

//             let expectedStartFrom = 1;
//             let expectedEndAt = 50;
//             let expectedTotalNoOfItem = 0;
//             let expectedCurrentPage = 1;
//             let expectedtotalNoOfItem = 1;

//             // Loop through all pages (forward pagination)
//             while (true) {

//                 // Count all rows → expected total calculation
//                 expectedTotalNoOfItem += await table.rowCells1.count();

//                 actualStartFrom = Number(await pagination.startFrom.innerText());
//                 actualEndAt = Number(await pagination.endAt.innerText());
//                 actualTotalNoOfItem = Number(await pagination.totalNoOfItem.innerText());
//                 actualCurrentPage = Number(await pagination.currentPage.innerText());

//                 // Validate UI values vs expected values
//                 expect(actualStartFrom).toBe(expectedStartFrom);
//                 expect(actualEndAt).toBe(expectedEndAt);
//                 expect(actualCurrentPage).toBe(expectedCurrentPage);

//                 // If total items < 51 → only one page → exit loop
//                 if (Number(await pagination.totalNoOfItem.innerText()) < 51) {
//                     break;
//                 }

//                 await pagination.NextPageBtn.click();
//                 await page.waitForTimeout(3000);

//                 // Update expected values after moving to next page
//                 expectedCurrentPage++;
//                 expectedtotalNoOfItem++;
//                 expectedEndAt += await table.rowCells1.count();
//                 expectedStartFrom += 50;

//                 let IsNextPageDisabled: boolean = await pagination.IsNextPageDisabled.isVisible();

//                 // If last page → validate and exit loop
//                 if (IsNextPageDisabled === true) {
//                     actualStartFrom = Number(await pagination.startFrom.innerText());
//                     actualEndAt = Number(await pagination.endAt.innerText());
//                     expectedTotalNoOfItem += await table.rowCells1.count();

//                     expect(actualEndAt).toBe(expectedEndAt);

//                     break;
//                 }
//             }

//             // Validate total number of pages calculation
//             let actualtotalNoOfItem = Math.round(expectedStartFrom / 50) + 1;

//             expect(actualtotalNoOfItem).toBe(expectedtotalNoOfItem);

//             // Validate total records count
//             expect(actualTotalNoOfItem).toBe(expectedTotalNoOfItem);


//             // Loop backward using Previous button
//             while (true) {

//                 actualStartFrom = Number(await pagination.startFrom.innerText());
//                 actualEndAt = Number(await pagination.endAt.innerText());
//                 actualTotalNoOfItem = Number(await pagination.totalNoOfItem.innerText());
//                 actualCurrentPage = Number(await pagination.currentPage.innerText());

//                 // Validate current pagination values again
//                 expect(actualStartFrom).toBe(expectedStartFrom);
//                 expect(actualEndAt).toBe(expectedEndAt);
//                 expect(actualCurrentPage).toBe(expectedCurrentPage);

//                 // Reduce expected end count when moving backward
//                 expectedEndAt -= await table.rowCells1.count();

//                 await pagination.PreviousPageBtn.click();
//                 await page.waitForTimeout(3000);

//                 // Update expected values after previous click
//                 expectedCurrentPage--;
//                 expectedtotalNoOfItem--;
//                 expectedStartFrom -= 50;

//                 let IsNextPageDisabled: boolean = await pagination.IsFirstPageDisabled.isVisible();

//                 // If reached first page → validate and exit
//                 if (IsNextPageDisabled === true) {

//                     actualEndAt = Number(await pagination.endAt.innerText());
//                     expectedTotalNoOfItem -= await table.rowCells1.count();

//                     expect(actualEndAt).toBe(expectedEndAt);

//                     break;
//                 }
//             }

//             console.log('Top pagination is funtioning properly');

//         });

//         test('TC_Verify_Top_X_Bottom_Pagination_and_Specficpage', async ({ }) => {

//             const { page, browser, filter, pagination } = await defaultBrowser();

//             await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//             await page.locator('.body-section').nth(0).waitFor({ state: 'visible' });
//             await page.waitForTimeout(3000);

//             await filter.setCustomRange('1/1/2026 - 3/13/2026');

//             const specficPage = '3';

//             // Check if specific page number exists
//             if (await page.locator('.e-numericcontainer').getByText(specficPage).isVisible()) {

//                 // Click specific page number
//                 await page.locator('.e-numericcontainer').getByText(specficPage).click();
//                 await page.waitForTimeout(2000);

//                 // Validate page selection
//                 expect(Number(await pagination.currentPage.innerText())).toBe(Number(specficPage));

//                 // Click next (top pagination)
//                 await pagination.goToNextPageBtn.click();
//                 await page.waitForTimeout(2000);

//                 expect(Number(await pagination.currentPage.innerText())).toBe(Number(specficPage) + 1);

//                 // Click previous (top pagination)
//                 await pagination.goToPreviousPageBtn.click();
//                 await page.waitForTimeout(2000);

//                 expect(Number(await pagination.currentPage.innerText())).toBe(Number(specficPage));

//                 // Bottom pagination next
//                 await pagination.NextPageBtn.click();
//                 await page.waitForTimeout(2000);

//                 expect(Number(await pagination.currentPage.innerText())).toBe(Number(specficPage) + 1);

//                 // Bottom pagination previous
//                 await pagination.NextPageBtn.click();
//                 await page.waitForTimeout(2000);

//                 expect(Number(await pagination.currentPage.innerText())).toBe(Number(specficPage));
//             }

//             console.log('Top X bottom pagination is funtioning properly');

//         });

//     })

//     test.describe('others', () => {

//         test('TC_Verify_All_console_issues', async ({ }) => {

//             const { page, browser } = await defaultBrowser()

//             const consoleIssues: { type: string; text: string }[] = [];
//             const exceptionsIssues: { type: string; text: string }[] = [];
//             const failedRequestIssues: { type: string; text: string }[] = [];

//             // Capture browser console logs
//             page.on('console', msg => { consoleIssues.push({ type: msg.type(), text: msg.text() }) });

//             // Capture JS errors (uncaught exceptions)
//             page.on('pageerror', error => { exceptionsIssues.push({ type: 'pageerror', text: error.message }); });

//             // Capture API/network failures
//             page.on('requestfailed', request => {
//                 failedRequestIssues.push({ type: 'requestfailed', text: `${request.url()} - ${request.failure()?.errorText}` });
//             });

//             await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//             await page.locator('.body-section').nth(0).waitFor({ state: 'visible' });

//             await page.waitForTimeout(2000);

//             console.log('consoleIssues:', consoleIssues);
//             console.log('exceptionsIssues:', exceptionsIssues);
//             console.log('failedRequestIssues:', failedRequestIssues);

//             // Validate no errors present
//             expect(consoleIssues.length).toBe(0);
//             expect(exceptionsIssues.length).toBe(0);
//             expect(failedRequestIssues.length).toBe(0);

//         });

//         test('TC_Verify_Duplicate_Data_Exist', async ({ }) => {

//             const { browser, page, table, filter, pagination } = await defaultBrowser();

//             await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//             await page.locator('.body-section').nth(0).waitFor({ state: 'visible' });
//             await page.waitForTimeout(2000);

//             await filter.SetOneYearRange();
//             await page.waitForTimeout(2000);

//             let unqieData: Set<string> = new Set(); // removes duplicates automatically
//             let noOfData = await table.rowCells12.count();
//             let total = 0;

//             // Loop through all pages
//             while (true) {

//                 noOfData = await table.rowCells12.count();
//                 total += noOfData;

//                 // Loop each row → collect data
//                 for (let i = 0; i < noOfData; i++) {
//                     unqieData.add(`${await table.rowCells12.nth(i).innerText()}`);
//                 }

//                 await pagination.NextPageBtn.click();
//                 await page.waitForTimeout(2000);

//                 // Check if last page
//                 let IsNextPageDisabled: boolean = await pagination.IsNextPageDisabled.isVisible();

//                 if (IsNextPageDisabled === true) {

//                     noOfData = await table.rowCells12.count();
//                     total += noOfData;

//                     for (let i = 0; i < noOfData; i++) {
//                         unqieData.add(`${await table.rowCells12.nth(i).innerText()}`);
//                     }

//                     break; // exit loop
//                 }
//             }

//             console.log(`Total: ${total} / Unique: ${unqieData.size}`);

//             // Validation → no duplicates
//             expect(total).toBe(unqieData.size);

//         });

//         test('TC_Verify_Export_Excel_Sheet', async ({ }) => {

//             const { browser, page, moreLocators, filter, table } = await defaultBrowser();

//             await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//             await page.locator('.body-section').nth(0).waitFor({ state: 'visible' });
//             await page.waitForTimeout(2000);

//             await filter.SetLastMonthRange();
//             await page.waitForTimeout(2000);

//             const Excel = await Promise.all([
//                 page.waitForEvent('download'),
//                 moreLocators.excelExportBtn.click()
//             ]);

//             await page.waitForTimeout(2000);

//             const fileName = Excel[0].suggestedFilename();
//             await Excel[0].saveAs(fileName);

//             await page.waitForTimeout(2000);

//             const BoldBi_TenantsExcel = path.join(__dirname, '../All - BoldBI Tenants.xlsx');
//             const workBook = XLSX.readFile(BoldBi_TenantsExcel);
//             const worksheet = workBook.Sheets['Sheet1'];

//             type Item = Record<string, string>;
//             const xlsxToJSON: Item[] = XLSX.utils.sheet_to_json(worksheet);

//             await page.waitForTimeout(2000);

//             let columnName: string = '';
//             let rowCells: string[] = [];
//             let columnCount = await table.columnHeader.count();

//             await page.waitForTimeout(2000);

//             for (let i = 0; i < columnCount; i++) {

//                 if (i === 6) {
//                     i++;
//                 }

//                 columnName = await table.columnHeader.nth(i).innerText();

//                 rowCells = await page.locator(`//*[@id="gridcollection_content_table"]/tbody/tr/td[${i + 1}]`).allTextContents();

//                 let array1: string[] = xlsxToJSON.map(o => o[`${columnName}`]);

//                 await page.waitForTimeout(1500);

//                 for (let j = 0; j < rowCells.length; j++) {

//                     if (i === 5) {
//                         array1[j] = `$${array1[j]}.00`;
//                     }

//                     expect(array1[j].replace(/\s+\(/g, '('))
//                         .toBe(rowCells[j].replace(/\s+\(/g, '('));
//                 }
//             }

//         });

//         test('TC_Verify_Reset_Filters_botton', async ({ }) => {

//             const { browser, page, table, filter, pagination } = await defaultBrowser();

//             await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//             await page.locator('.body-section').nth(0).waitFor({ state: 'visible' });
//             await page.waitForTimeout(2000);

//             await filter.SetOneYearRange();

//             await filter.filterBtn.click();
//             expect(await page.locator('//*[@id="morefilters-dialog_dialog-content"]/div[2]/div[2]/div/div/span[4]').nth(0).isVisible());
//             await page.waitForTimeout(2000);

//             await filter.closeMoreFilterDialog.click();
//             await page.waitForTimeout(2000);

//             await filter.filterBtn.click();
//             await page.waitForTimeout(2000);


//             // Product Type
//             await filter.OpenDropdown.nth(0).click();
//             await page.waitForTimeout(1000);
//             await page.keyboard.press('ArrowDown');
//             await page.keyboard.press('Space');
//             await filter.OpenDropdown.nth(0).click();
//             await expect(filter.FilterPlaceholders.nth(0)).not.toHaveText('');
//             await page.waitForTimeout(2000);

//             // Provision Type
//             await filter.OpenDropdown.nth(1).click();
//             await page.waitForTimeout(1000);
//             await page.keyboard.press('ArrowDown');
//             await page.keyboard.press('Space');
//             await filter.OpenDropdown.nth(1).click();
//             await expect(filter.FilterPlaceholders.nth(1)).not.toHaveText('');
//             await page.waitForTimeout(2000);

//             // Plan
//             await filter.OpenDropdown.nth(2).click();
//             await page.waitForTimeout(1000);
//             await page.keyboard.press('ArrowDown');
//             await page.keyboard.press('Space');
//             await filter.OpenDropdown.nth(2).click();
//             await expect(filter.FilterPlaceholders.nth(2)).not.toHaveText('');
//             await page.waitForTimeout(2000);

//             // Payment Interval
//             await filter.OpenDropdown.nth(3).click();
//             await page.waitForTimeout(1000);
//             await page.keyboard.press('ArrowDown');
//             await page.keyboard.press('Space');
//             await filter.OpenDropdown.nth(3).click();
//             await expect(filter.FilterPlaceholders.nth(3)).not.toHaveText('');
//             await page.waitForTimeout(2000);

//             // Tenant Status
//             await filter.OpenDropdown.nth(4).click();
//             await page.waitForTimeout(1000);
//             await page.keyboard.press('ArrowDown');
//             await page.keyboard.press('Space');
//             await filter.OpenDropdown.nth(4).click();
//             await expect(filter.FilterPlaceholders.nth(4)).not.toHaveText('');
//             await page.waitForTimeout(2000);

//             // Service Type
//             await filter.OpenDropdown.nth(5).click();
//             await page.waitForTimeout(1000);
//             await page.keyboard.press('ArrowDown');
//             await page.keyboard.press('Space');
//             await filter.OpenDropdown.nth(5).click();
//             await expect(filter.FilterPlaceholders.nth(5)).not.toHaveText('');
//             await page.waitForTimeout(2000);

//             // Click Reset
//             await page.locator('//*[@id="morefilters-dialog"]/div[2]').nth(0).click();
//             await page.waitForTimeout(2000);

//             await page.locator('//*[@id="morefilters-dialog"]/div[2]').nth(0).click();
//             await page.waitForTimeout(2000);

//             // Logging 
//             if (await filter.FilterPlaceholders.nth(0).innerText() != '') {
//                 console.log('Product Type filter is not reseted');
//             }

//             if (await filter.FilterPlaceholders.nth(1).innerText() != '') {
//                 console.log('Provisional Type filter is not reseted');
//             }

//             if (await filter.FilterPlaceholders.nth(2).innerText() != '') {
//                 console.log('Plan filter is not reseted');
//             }

//             if (await filter.FilterPlaceholders.nth(3).innerText() != '') {
//                 console.log('Payment Interval filter is not reseted');
//             }

//             if (await filter.FilterPlaceholders.nth(4).innerText() != '') {
//                 console.log('Tenant Status filter is not reseted');
//             }

//             if (await filter.FilterPlaceholders.nth(5).innerText() != '') {
//                 console.log('service Type filter is not reseted');
//             }

//             // Final Assertions
//             await expect(filter.FilterPlaceholders.nth(0)).toHaveText('');
//             await expect(filter.FilterPlaceholders.nth(1)).toHaveText('');
//             await expect(filter.FilterPlaceholders.nth(2)).toHaveText('');
//             await expect(filter.FilterPlaceholders.nth(3)).toHaveText('');
//             await expect(filter.FilterPlaceholders.nth(4)).toHaveText('');
//             await expect(filter.FilterPlaceholders.nth(5)).toHaveText('');

//             await filter.closeMoreFilterDialog.click();
//             await page.waitForTimeout(2000);

//         });

//         test('TC_Verify_Create_Ticket_btn', async ({ }) => {

//             const { browser, page, table, filter, pagination } = await defaultBrowser();

//             await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//             await page.locator('.body-section').nth(0).waitFor({ state: 'visible' });
//             await page.waitForTimeout(2000);
//             const href = await page.locator('#create-ticket-all-btn').nth(0).getAttribute('href');
//             expect(href).toContain('https://dev-internalsupport.bolddesk.com/create')
//         })

//         test('TC_Verify_Exceptionless_btn', async ({ }) => {

//             const { browser, page, table, filter, pagination } = await defaultBrowser();
//             await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//             await page.locator('.body-section').nth(0).waitFor({ state: 'visible' });
//             await page.waitForTimeout(2000);
//             const href = await page.locator('#exceptionless-all-btn').nth(0).getAttribute('href');
//             await page.waitForTimeout(2000);
//             expect(href).toContain('https://syncfusion.sharepoint.com/sites/Web-DT')

//         })

//         test('TC_Verify_Help_icon', async ({ }) => {

//             const { browser, page, table, filter, pagination } = await defaultBrowser();

//             await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//             await page.locator('.body-section').nth(0).waitFor({ state: 'visible' });
//             await page.waitForTimeout(2000);
//             const href = await page.locator('.nav-item help-doc').nth(0).getAttribute('href');
//             await page.waitForTimeout(2000);
//             expect(href).toContain('https://syncfusion.sharepoint.com/sites/Web-DT')

//         })

//         test('TC_Verify_Search_Bar', async ({ }) => {

//             const { browser, page, table, filter, pagination } = await defaultBrowser();

//             await page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'load' });
//             await page.locator('.body-section').nth(0).waitFor({ state: 'visible' });
//             await page.waitForTimeout(2000);
//             await page.locator('#create-ticket-all-btn').nth(0).click();
//             await page.waitForTimeout(2000);
//             expect(page.url()).toContain('https://dev-internalsupport.bolddesk.com/create')

//         })


//     })

// })



