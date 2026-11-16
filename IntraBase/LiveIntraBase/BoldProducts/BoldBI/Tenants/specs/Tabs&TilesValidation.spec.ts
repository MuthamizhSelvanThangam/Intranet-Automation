import { test, expect } from '@playwright/test';
import { site } from "../Utils/weblink"
import { DBDateFormat, defaultBrowser, siteDateFormat } from '../helpers/GlobalSetup'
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
    await page.locator('.body-section').first().waitFor({state: 'visible'});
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


test('TC_Verify_StatusTile_InfoButtons_AllTab', async ({ }) => {


    const totalButtons = await tab.tileInfobtn.count();

    // Validate each info button dynamically
    for (let i = 0; i < totalButtons; i++) {

        await functions.clickAndWait(tab.tileInfobtn.nth(i));
        await page.waitForTimeout(500);

        const isVisible = await tab.infoDialog.first().isVisible();

        // Ensure dialog opens
        if (!isVisible) {
            console.log(`Info dialog not opened for index ${i}`);
        }

        expect(isVisible).toBe(true);

        const expectedText = await tab.tileInfobtn.nth(i).getAttribute('data-content');
        const actualText = await tab.infoDialog.first().innerText();

        // Validate dialog content
        if (actualText !== expectedText) {
            console.log(`Info text mismatch at index ${i}`);
            console.log(`Expected: ${expectedText}`);
            console.log(`Actual: ${actualText}`);
        }

        expect(actualText).toStrictEqual(expectedText);
    }

});


test('TC_Verify_StatusTiles_Count_AllTab', async ({ }) => {


    let allData: string[] = [];

    // Collect all status values across pagination
    while (true) {

        const rows = await table.rowCells4.allInnerTexts();
        allData.push(...rows);

        if (await pagination.IsNextPageDisabled.isVisible()) break;

        await functions.clickAndWait(pagination.NextPageBtn);
        await functions.waitForProcessing()
    }

    // Categorize data
    const trialData = allData.filter(x =>
        x === 'Trial' || x === 'Trial-Not Started'
    );

    const activeData = allData.filter(x =>
        x.includes('Active')
    );

    const suspendedData = allData.filter(x =>
        x === 'Suspended' || x === 'Marked For Suspension'
    );

    const deletedData = allData.filter(x =>
        x === 'Deleted' || x === 'Marked For Deletion'
    );

    const otherCount = allData.length -
        (trialData.length + activeData.length + suspendedData.length + deletedData.length);

    // Get UI tile counts
    const uiAll = await tab.TotalTile.nth(1).innerText();
    const uiTrial = await tab.TrialTile.nth(1).innerText();
    const uiActive = await tab.ActiveTile.nth(1).innerText();
    const uiSuspended = await tab.SuspendedTile.nth(1).innerText();
    const uiDeleted = await tab.DeletedTile.nth(1).innerText();
    const uiOthers = await tab.OthersTile.nth(1).innerText();

    // Convert to string for comparison
    const actualAll = String(allData.length);
    const actualTrial = String(trialData.length);
    const actualActive = String(activeData.length);
    const actualSuspended = String(suspendedData.length);
    const actualDeleted = String(deletedData.length);
    const actualOthers = String(otherCount);

    // Validate each tile count
    if (uiAll !== actualAll) {
        console.log(`All count mismatch → UI: ${uiAll}, Actual: ${actualAll}`);
    }
    expect(uiAll).toMatch(actualAll);

    if (uiTrial !== actualTrial) {
        console.log(`Trial count mismatch → UI: ${uiTrial}, Actual: ${actualTrial}`);
    }
    expect(uiTrial).toMatch(actualTrial);

    if (uiActive !== actualActive) {
        console.log(`Active count mismatch → UI: ${uiActive}, Actual: ${actualActive}`);
    }
    expect(uiActive).toMatch(actualActive);

    if (uiSuspended !== actualSuspended) {
        console.log(`Suspended count mismatch → UI: ${uiSuspended}, Actual: ${actualSuspended}`);
    }
    expect(uiSuspended).toMatch(actualSuspended);

    if (uiDeleted !== actualDeleted) {
        console.log(`Deleted count mismatch → UI: ${uiDeleted}, Actual: ${actualDeleted}`);
    }
    expect(uiDeleted).toMatch(actualDeleted);

    if (uiOthers !== actualOthers) {
        console.log(`Others count mismatch → UI: ${uiOthers}, Actual: ${actualOthers}`);
    }
    expect(uiOthers).toMatch(actualOthers);

});


test('TC_Verify_StatusTiles_Count_TrialTab', async ({ }) => {

    // Get trial count from All tab
    const allTabTrialCount = await tab.TrialTile.nth(1).innerText();

    // Navigate to Trial tab
    await functions.clickAndWait(tab.TrialTab);
    await functions.waitForProcessing()

    const tabTotal = await tab.TotalTile.nth(1).innerText();

    // Validate tab count vs tile count
    if (allTabTrialCount !== tabTotal) {
        console.log(`Trial count mismatch → AllTab: ${allTabTrialCount}, TrialTab: ${tabTotal}`);
    }

    expect(allTabTrialCount).toBe(tabTotal);

    let allData: string[] = [];

    // Collect all rows
    while (true) {

        const rows = await table.rowCells4.allInnerTexts();
        allData.push(...rows);

        if (await pagination.IsNextPageDisabled.isVisible()) break;

        await functions.clickAndWait(pagination.NextPageBtn);
        await functions.waitForProcessing()
    }

    // Categorize
    const trialData = allData.filter(x => x === 'Trial');
    const trialNotStarted = allData.filter(x => x === 'Trial-Not Started');

    // UI values
    const uiTotal = await tab.TotalTile.nth(1).innerText();
    const uiTrial = await tab.TrialTile.nth(1).innerText();
    const uiTrialNS = await tab.TrialNotStartedTile.nth(1).innerText();

    // Actual values
    const actualTotal = String(allData.length);
    const actualTrial = String(trialData.length);
    const actualTrialNS = String(trialNotStarted.length);

    // Assertions
    if (uiTotal !== actualTotal) {
        console.log(`Total mismatch → UI: ${uiTotal}, Actual: ${actualTotal}`);
    }
    expect(uiTotal).toMatch(actualTotal);

    if (uiTrial !== actualTrial) {
        console.log(`Trial mismatch → UI: ${uiTrial}, Actual: ${actualTrial}`);
    }
    expect(uiTrial).toMatch(actualTrial);

    if (uiTrialNS !== actualTrialNS) {
        console.log(`Trial-NotStarted mismatch → UI: ${uiTrialNS}, Actual: ${actualTrialNS}`);
    }
    expect(uiTrialNS).toMatch(actualTrialNS);

});


test('TC_Verify_StatusTiles_Count_ActiveTab', async ({ }) => {


    // Get Active count from All tab
    const allTabActiveCount = await tab.ActiveTile.nth(1).innerText();

    // Navigate to Active tab
    await functions.clickAndWait(tab.ActiveTab);
    await functions.waitForProcessing()

    const tabTotal = await tab.TotalTile.nth(1).innerText();

    // Validate tab vs tile
    if (allTabActiveCount !== tabTotal) {
        console.log(`Active count mismatch → AllTab: ${allTabActiveCount}, ActiveTab: ${tabTotal}`);
    }

    expect(allTabActiveCount).toBe(tabTotal);

    let allData: string[] = [];

    // Collect all rows
    while (true) {

        const rows = await table.rowCells4.allInnerTexts();
        allData.push(...rows);

        if (await pagination.IsNextPageDisabled.isVisible()) break;

        await functions.clickAndWait(pagination.NextPageBtn);
        await functions.waitForProcessing()
    }

    // Categorize active types
    const active = allData.filter(x => x === 'Active');
    const activeDT = allData.filter(x => x === 'Active – DT Payment');
    const activeSyncfusion = allData.filter(x => x === 'Active - Syncfusion Benefits');
    const activePaymentReq = allData.filter(x => x === 'Active - Payment Required');

    // UI values
    const uiTotal = await tab.TotalTile.nth(1).innerText();
    const uiActive = await tab.ActiveTile.nth(1).innerText();
    const uiDT = await tab.ActiveDTPaymentTile.nth(1).innerText();
    const uiSync = await tab.ActiveSyncfusionBenifitsTile.nth(1).innerText();
    const uiPayReq = await tab.ActivePaymentRequiredTile.nth(1).innerText();

    // Actual values
    const actualTotal = String(allData.length);
    const actualActive = String(active.length);
    const actualDT = String(activeDT.length);
    const actualSync = String(activeSyncfusion.length);
    const actualPayReq = String(activePaymentReq.length);

    // Assertions
    if (uiTotal !== actualTotal) {
        console.log(`Total mismatch → UI: ${uiTotal}, Actual: ${actualTotal}`);
    }
    expect(uiTotal).toMatch(actualTotal);

    if (uiActive !== actualActive) {
        console.log(`Active mismatch → UI: ${uiActive}, Actual: ${actualActive}`);
    }
    expect(uiActive).toMatch(actualActive);

    if (uiDT !== actualDT) {
        console.log(`Active-DT mismatch → UI: ${uiDT}, Actual: ${actualDT}`);
    }
    expect(uiDT).toMatch(actualDT);

    if (uiSync !== actualSync) {
        console.log(`Active-Syncfusion mismatch → UI: ${uiSync}, Actual: ${actualSync}`);
    }
    expect(uiSync).toMatch(actualSync);

    if (uiPayReq !== actualPayReq) {
        console.log(`Active-PaymentRequired mismatch → UI: ${uiPayReq}, Actual: ${actualPayReq}`);
    }
    expect(uiPayReq).toMatch(actualPayReq);

});


test('TC_Verify_StatusTiles_Count_SuspendedTab', async ({ }) => {


    // Get Suspended count from All tab
    const allTabSuspended = await tab.SuspendedTile.nth(1).innerText();

    await functions.clickAndWait(tab.SuspendedTab);
    await functions.waitForProcessing()

    const tabTotal = await tab.TotalTile.nth(1).innerText();

    // Validate tile vs tab
    if (allTabSuspended !== tabTotal) {
        console.log(`Suspended mismatch → AllTab: ${allTabSuspended}, SuspendedTab: ${tabTotal}`);
    }

    expect(allTabSuspended).toBe(tabTotal);

    let allData: string[] = [];

    // Collect all rows across pages
    while (true) {
        const rows = await table.rowCells4.allInnerTexts();
        allData.push(...rows);

        if (await pagination.IsNextPageDisabled.isVisible()) break;

        await functions.clickAndWait(pagination.NextPageBtn);
        await functions.waitForProcessing()
    }

    // Categorize
    const suspended = allData.filter(x => x === 'Suspended');
    const markedSuspension = allData.filter(x => x === 'Marked For Suspension');

    // UI values
    const uiTotal = await tab.TotalTile.nth(1).innerText();
    const uiSuspended = await tab.SuspendedTile.nth(1).innerText();
    const uiMarked = await tab.MarkedForSuspensionTile.nth(1).innerText();

    // Actual values
    const actualTotal = String(allData.length);
    const actualSuspended = String(suspended.length);
    const actualMarked = String(markedSuspension.length);

    // Assertions
    if (uiTotal !== actualTotal) {
        console.log(`Total mismatch → UI: ${uiTotal}, Actual: ${actualTotal}`);
    }
    expect(uiTotal).toMatch(actualTotal);

    if (uiSuspended !== actualSuspended) {
        console.log(`Suspended count mismatch → UI: ${uiSuspended}, Actual: ${actualSuspended}`);
    }
    expect(uiSuspended).toMatch(actualSuspended);

    if (uiMarked !== actualMarked) {
        console.log(`MarkedForSuspension mismatch → UI: ${uiMarked}, Actual: ${actualMarked}`);
    }
    expect(uiMarked).toMatch(actualMarked);

});


test('TC_Verify_StatusTiles_Count_DeletedTab', async ({ }) => {



    // Get Deleted count from All tab
    const allTabDeleted = await tab.DeletedTile.nth(1).innerText();

    await functions.clickAndWait(tab.DeletedTab);
    await functions.waitForProcessing()

    const tabTotal = await tab.TotalTile.nth(1).innerText();

    // Validate tile vs tab
    if (allTabDeleted !== tabTotal) {
        console.log(`Deleted mismatch → AllTab: ${allTabDeleted}, DeletedTab: ${tabTotal}`);
    }

    expect(allTabDeleted).toBe(tabTotal);

    let allData: string[] = [];

    // Collect all rows
    while (true) {
        const rows = await table.rowCells4.allInnerTexts();
        allData.push(...rows);

        if (await pagination.IsNextPageDisabled.isVisible()) break;

        await functions.clickAndWait(pagination.NextPageBtn);
        await functions.waitForProcessing()
    }

    // Categorize
    const deleted = allData.filter(x => x === 'Deleted');
    const markedDeletion = allData.filter(x => x === 'Marked For Deletion');

    // UI values
    const uiTotal = await tab.TotalTile.nth(1).innerText();
    const uiDeleted = await tab.DeletedTile.nth(1).innerText();
    const uiMarked = await tab.MarkedForDeletionTile.nth(1).innerText();

    // Actual values
    const actualTotal = String(allData.length);
    const actualDeleted = String(deleted.length);
    const actualMarked = String(markedDeletion.length);

    // Assertions
    if (uiTotal !== actualTotal) {
        console.log(`Total mismatch → UI: ${uiTotal}, Actual: ${actualTotal}`);
    }
    expect(uiTotal).toMatch(actualTotal);

    if (uiDeleted !== actualDeleted) {
        console.log(`Deleted count mismatch → UI: ${uiDeleted}, Actual: ${actualDeleted}`);
    }
    expect(uiDeleted).toMatch(actualDeleted);

    if (uiMarked !== actualMarked) {
        console.log(`MarkedForDeletion mismatch → UI: ${uiMarked}, Actual: ${actualMarked}`);
    }
    expect(uiMarked).toMatch(actualMarked);

});


