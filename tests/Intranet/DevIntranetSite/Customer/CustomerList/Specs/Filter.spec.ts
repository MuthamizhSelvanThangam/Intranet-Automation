import { test, expect, BrowserContext, Page } from '@playwright/test';
import { siteDateFormat, defaultBrowser } from '../helpers/GlobalSetup'
import { GridLocators } from '../../../../../../Common/CommonLocators/gridLocators';
import { CommonFunctions } from '../../../../../../Common/CommonFunctions/commonFunctions';
import { CommonPaginationFunctions } from '../../../../../../Common/CommonFunctions/paginationFunctions';
import { ThisPageFilter } from '../helpers/Filter';
import { Tab } from '../helpers/Tab';
import { Functions } from '../Utils/functions';
import { site} from '../Utils/weblink'
import { error } from 'node:console';

let browser: BrowserContext;
let page: Page;
let table: GridLocators;
let thisPageFilter: ThisPageFilter;
let tab: Tab;
let moreLocators: CommonFunctions;
let functions: Functions;
let commonPaginationFunctions: CommonPaginationFunctions;

test.beforeAll(async () => {

    ({ browser,page,table,thisPageFilter,tab,moreLocators,functions,commonPaginationFunctions} = await defaultBrowser());
    await page.goto(site.Dev_CustomerList_TenantList);
    await page.locator('.body-section').first().waitFor({ state: 'visible' });
    await page.waitForLoadState('networkidle').catch(() => { });
    await page.waitForTimeout(5000);
});



test.afterEach(async () => {


    const isAllTab = await page.locator('.e-active').getByText('All').isVisible();

        if (!isAllTab) {
            await functions.clickAndWait(tab.AllTab);
            await functions.waitForProcessing();
        }

    const isFirstPage = await page.locator('.e-currentitem').first().getByText('1').isVisible();

        if (!isFirstPage) {
            await functions.navigateToFirstPage();
        }

});


test.afterAll(async () => {
    await page.close();
    await browser.close();
});





test('TC_Verify_CustomerID_Filter', async () => {


    const CustomerIDvalidArray = ['2217283', '2217282'];
    const customerIDInvalidArray = ['0987654345678'];
    const CustomerIDfield = thisPageFilter.CustomerIdFieldInput.nth(0);
    const Loadbtn = thisPageFilter.CustomerIdLoadbtn.nth(0);
    const Clearbtn = thisPageFilter.CustomerIdClearbtn.nth(0);

    // Valid Customer IDs
    for (const customerId of CustomerIDvalidArray) {

        await CustomerIDfield.fill(customerId);
        await functions.clickAndWait(Loadbtn);
        await functions.waitForProcessing();

        const filterRecordArray: string[] = [];

        await functions.dataContainsInColumn(1,filterRecordArray);

        if (filterRecordArray.length === 0) {
            console.log(`No records found for valid Customer ID: ${customerId}`);
        }
        else{
            for (const record of filterRecordArray) {
            expect(record).toContain(customerId);
        }
        }

       await functions.clickAndWait(Clearbtn);
        await functions.waitForProcessing();
    }

    // Invalid Customer IDs
    for (const customerId of customerIDInvalidArray) {

        await CustomerIDfield.fill(customerId);
        await functions.clickAndWait(Loadbtn);
        await functions.waitForProcessing();


        const filterRecordArray = await table.isNoRecord.isVisible()


        if (filterRecordArray != true) {

            console.log(
                `Records found for invalid Customer ID: ${customerId}`
            );
        }

        await functions.clickAndWait(Clearbtn);
        await functions.waitForProcessing();
    }

});








test('TC_Verify_CustomerEmailID_Filter', async () => {


    const CustomerEmailvalidArray = ['ak47thamayoe@gmail.com', 'r.olesya@gmail.com'];
    const customerEmailInvalidArray = ['unexistemail'];
    const CustomerEmailfield = thisPageFilter.CustomerEmailFieldInput.nth(0);
    const Loadbtn = thisPageFilter.CustomerEmailLoadbtn.nth(0);
    const Clearbtn = thisPageFilter.CustomerEmailClearbtn.nth(0);

    // Valid Customer IDs
    for (const customerEmail of CustomerEmailvalidArray) {

        await CustomerEmailfield.fill(customerEmail);
        await functions.clickAndWait(Loadbtn);
        await functions.waitForProcessing();

        const filterRecordArray: string[] = [];

        await functions.dataContainsInColumn(2,filterRecordArray);

        if (filterRecordArray.length === 0) {
            console.log(`No records found for valid Customer ID: ${customerEmail}`);
        }
        else{
            for (const record of filterRecordArray) {
            expect(record).toContain(customerEmail);
        }
        }

       await functions.clickAndWait(Clearbtn);
        await functions.waitForProcessing();
    }

    // Invalid Customer IDs
    for (const customerEmail of customerEmailInvalidArray) {

        await CustomerEmailfield.fill(customerEmail);
        await functions.clickAndWait(Loadbtn);
        await functions.waitForProcessing();


        const filterRecordArray = await table.isNoRecord.isVisible()


        if (filterRecordArray != true) {

            console.log(
                `Records found for invalid Customer ID: ${customerEmail}`
            );
        }

        await functions.clickAndWait(Clearbtn);
        await functions.waitForProcessing();
    }

});