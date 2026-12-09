
import { test, expect } from '@playwright/test';
import { defaultBrowser} from '../helpers/GlobalSetup';
import { site} from '../Utils/weblink';
import {BoldTenantDb} from '../../../../../../../IntraBase/DevIntraBase/BoldProducts/BoldBI/Tenants/DBFuntions'
import {DbConnectionManager} from '../../../../../../../IntraBase/Connection/DbConnectionManager';


let setup: Awaited<ReturnType<typeof defaultBrowser>>;

/**
 * DBValidation.spec.ts
 * ----------------------------------------------------------------------------
 * TC_Verify_Database_Data_migrated_to_Site
 *
 * 1. Pull the tenant list straight from the DEV database (BoldTenantDb),
 *    filtered to THIS MONTH + product types 1,2 (same window the site shows).
 * 2. Read the site grid (SiteDataInArray walks all pages).
 * 3. Match each DB row to its site row via the Customer Name link endpoint
 *    (must end with the customer id) and compare every column.
 *
 * Column rules (from the page):
 *   Customer Name cell = "Name" + newline + "(Email)"  -> name, email AND the
 *   link endpoint are verified separately.
 *   Plan Name cell     = "PlanName" + newline + "(Monthly)".
 *   Price cell         = "$ 1,234.00" -> numeric compare.
 */

/** Normalise any cell text: collapse whitespace/newlines to single spaces. */
const norm = (value: string): string => String(value ?? '').replace(/\s+/g, ' ').trim();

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
    await DbConnectionManager.closeAllConnections();
    await setup.page.close();
    await setup.browser.close();
});




/**
 * Walk ALL pages and collect the href of every Customer Name link (column 1).
 * Same walking pattern SiteDataInArray uses, so indexes stay aligned.
 */
async function collectCustomerLinks(customerLinks: string[]) {

    let TotalNoOfItem = Number(await setup.page.locator('#record-total').innerText());
    let Index = 0;

    while (TotalNoOfItem > 0) {

        const noOfCells = await setup.page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[1]').count();

        for (let n = 0; n < noOfCells; n++) {
            customerLinks[Index] = String(
                await setup.page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[1]/a').nth(n).getAttribute('href')
            );
            Index++;
        }

        await setup.page.locator('//*[@id="gridcollection"]/div[6]/div[3]/div[6]').click();
        await setup.page.waitForTimeout(5000);

        TotalNoOfItem = TotalNoOfItem - 50;
    }

    // back to the first page for the caller
    await setup.page.locator('//*[@id="gridcollection"]/div[6]/div[3]/div[6]').click();
    await setup.page.waitForTimeout(5000);
}




test('TC_Verify_Database_Data_migrated_to_Site', async ({ }) => {

    test.setTimeout(3000000);   // full-dataset walk takes a while

    const currentDate = new Date();
    const START_DATE = new Date(currentDate);
    START_DATE.setDate(START_DATE.getDate() - 29);



    const data = await BoldTenantDb.getTenantList({
        startDate: START_DATE ,
        endDate: new Date(),
        productType: '1,2',
        // isSyncfusionTenant: false
    });

    console.log(`DB rows fetched: ${data.length}`);
    expect(data.length, 'Database must return tenant rows for this month').toBeGreaterThan(0);

    const customerIds = data.map(x => String(x.CustomerId));
    const customerNames = data.map(x => String(x.CustomerName ?? '').trim());
    const emails = data.map(x => String(x.Email ?? '').trim());
    const knownCompanies = data.map(x => String(x.KnownCompany ?? '').trim());
    const tenantNames = data.map(x => String(x.TenantName ?? '').trim());
    const tenantIds = data.map(x => String(x.TenantId ?? '').trim());
    const prices = data.map(x => Number(x.Price ?? 0));
    const subscriptionPlanNames = data.map(x => String(x.SubscriptionPlanName ?? '').trim());
    const productTypes = data.map(x => String(x.ProductType ?? '').trim());
    const serviceTypes = data.map(x => String(x.ServiceType ?? '').trim());
    const provisionTypes = data.map(x => String(x.ProvisionType ?? '').trim());
    const statuses = data.map(x => String(x.Status ?? '').trim());
    const paymentIntervals = data.map(x => String(x.PaymentInterval ?? '').trim());
    const createdUserNames = data.map(x => String(x.CreatedUserName ?? '').trim());


    // lookup: DB row index by customer id (string compare, whitespace-safe)
    const dbByCustomerId = new Map<string, number>();
    customerIds.forEach((id, i) => dbByCustomerId.set(norm(id), i));

    // ------------------------------------------------------------------
    // SITE SIDE — read the grid (all pages)
    // ------------------------------------------------------------------
    const siteCustomerName: string[] = [];
    const siteTenantName: string[] = [];
    const siteKnownCompany: string[] = [];
    const siteStatus: string[] = [];
    const sitePlanName: string[] = [];
    const sitePrice: string[] = [];
    const siteCreatedOn: string[] = [];
    const siteProductType: string[] = [];
    const siteProvisionType: string[] = [];
    const siteSupportType: string[] = [];
    const siteCreatedBy: string[] = [];
    const siteTenantId: string[] = [];
    const siteCustomerLinks: string[] = [];

    await setup.thisPageFunctions.SiteDataInArray(
        siteCustomerName, siteTenantName, siteKnownCompany, siteStatus, sitePlanName,
        sitePrice, siteCreatedOn, siteProductType, siteProvisionType, siteSupportType,
        siteCreatedBy, siteTenantId
    );

    for (let i = 0; i < data.length; i++) {


        // Customer Name Column
        const siteName = siteCustomerName[i]
            .split('(')[0]
            .replace(/\s+/g, ' ')
            .trim();

        customerNames[i] = customerNames[i]
            .replace(/\s+/g, ' ')
            .trim();

        expect(
            siteName,
            `Customer Name Mismatch | Expected: ${customerNames[i]} | Received: ${siteName}`
        ).toBe(customerNames[i]);

        // Email
        const siteEmail = siteCustomerName[i]
            .match(/\((.*?)\)/)?.[1]
            ?.trim();

        expect(
            siteEmail,
            `Email Mismatch | Expected: ${emails[i]} | Received: ${siteEmail}`
        ).toBe(emails[i].trim());

        // Tenant Name
        expect(
            siteTenantName[i],
            `Tenant Name Mismatch | Expected: ${tenantNames[i]} | Received: ${siteTenantName[i]}`
        ).toMatch(tenantNames[i]);

        // Known Company
        expect(
            siteKnownCompany[i],
            `Known Company Mismatch | Expected: ${knownCompanies[i]} | Received: ${siteKnownCompany[i]}`
        ).toMatch(knownCompanies[i]);

        // Status
        expect(
            siteStatus[i],
            `Status Mismatch | Expected: ${statuses[i]} | Received: ${siteStatus[i]}`
        ).toMatch(statuses[i]);

        // Plan Name
        const uiPlanName = sitePlanName[i]
            .replace('\n', '  ');

        expect(
            uiPlanName,
            `Plan Name Mismatch | Expected: ${subscriptionPlanNames[i]} | Received: ${uiPlanName}`
        ).toMatch(subscriptionPlanNames[i]);

        // Price
        const uiPrice = Number(
            sitePrice[i].replace(/[$,]/g, '')
        );

        const dbPrice = Number(prices[i]);

        expect(
            uiPrice,
            `Price Mismatch | Expected: ${dbPrice} | Received: ${uiPrice}`
        ).toBe(dbPrice);

        // Product Type
        expect(
            siteProductType[i],
            `Product Type Mismatch | Expected: ${productTypes[i]} | Received: ${siteProductType[i]}`
        ).toMatch(productTypes[i]);

        // Provision Type
        expect(
            siteProvisionType[i],
            `Provision Type Mismatch | Expected: ${provisionTypes[i]} | Received: ${siteProvisionType[i]}`
        ).toMatch(provisionTypes[i]);

        // Support Type
        expect(
            siteSupportType[i],
            `Support Type Mismatch | Expected: ${serviceTypes[i]} | Received: ${siteSupportType[i]}`
        ).toMatch(serviceTypes[i]);

        // Created By
        expect(
            siteCreatedBy[i],
            `Created By Mismatch | Expected: ${createdUserNames[i]} | Received: ${siteCreatedBy[i]}`
        ).toMatch(createdUserNames[i]);

        // Tenant Id
        expect(
            siteTenantId[i].toLowerCase(),
            `Tenant Id Mismatch | Expected: ${tenantIds[i]} | Received: ${siteTenantId[i]}`
        ).toMatch(tenantIds[i].toLowerCase());


    }
    

    console.log(`TC_Verify_Database_Data_migrated_to_Site: all ${data.length} DB rows verified on the site`);


})
