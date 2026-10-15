import console from 'console';
import { test, expect } from '@playwright/test';
import { defaultBrowser} from '../helpers/GlobalSetup';
import { site} from '../Utils/weblink';


let setup: Awaited<ReturnType<typeof defaultBrowser>>;

test.beforeAll(async () => {

    setup = await defaultBrowser();
    await setup.page.goto(site.Dev_BoldReports_TenantList);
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





test('TC_Verify_StatusTile_InfoButtons_AllTab', async ({ }) => {


    const totalButtons = await setup.thisPageTab.tileInfobtn.count();

    // Validate each info button dynamically
    for (let i = 0; i < totalButtons; i++) {

        await setup.functions.clickAndWait(setup.thisPageTab.tileInfobtn.nth(i));
        await setup.page.waitForTimeout(500);

        const isVisible = await setup.thisPageTab.infoDialog.first().isVisible();

        // Ensure dialog opens
        if (!isVisible) {
            console.log(`Info dialog not opened for index ${i}`);
        }

        expect(isVisible).toBe(true);

        const expectedText = await setup.thisPageTab.tileInfobtn.nth(i).getAttribute('data-content');
        const actualText = await setup.thisPageTab.infoDialog.first().innerText();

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
    await setup.functions.dataContainsInColumn(4, allData);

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
    const uiAll = await setup.thisPageTab.TotalTile.nth(1).innerText();
    const uiTrial = await setup.thisPageTab.TrialTile.nth(1).innerText();
    const uiActive = await setup.thisPageTab.ActiveTile.nth(1).innerText();
    const uiSuspended = await setup.thisPageTab.SuspendedTile.nth(1).innerText();
    const uiDeleted = await setup.thisPageTab.DeletedTile.nth(1).innerText();
    const uiOthers = await setup.thisPageTab.OthersTile.nth(1).innerText();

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
    const allTabTrialCount = await setup.thisPageTab.TrialTile.nth(1).innerText();

    // Navigate to Trial tab
    await setup.functions.clickAndWait(setup.thisPageTab.TrialTab);
    await setup.functions.waitForProcessing()

    const tabTotal = await setup.thisPageTab.TotalTile.nth(1).innerText();

    // Validate tab count vs tile count
    if (allTabTrialCount !== tabTotal) {
        console.log(`Trial count mismatch → AllTab: ${allTabTrialCount}, TrialTab: ${tabTotal}`);
    }

    expect(allTabTrialCount).toBe(tabTotal);

    let allData: string[] = [];

    // Collect all rows
    await setup.functions.dataContainsInColumn(4, allData);


    // Categorize
    const trialData = allData.filter(x => x === 'Trial');
    const trialNotStarted = allData.filter(x => x === 'Trial-Not Started');

    // UI values
    const uiTotal = await setup.thisPageTab.TotalTile.nth(1).innerText();
    const uiTrial = await setup.thisPageTab.TrialTile.nth(1).innerText();
    const uiTrialNS = await setup.thisPageTab.TrialNotStartedTile.nth(1).innerText();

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
    const allTabActiveCount = await setup.thisPageTab.ActiveTile.nth(1).innerText();

    // Navigate to Active tab
    await setup.functions.clickAndWait(setup.thisPageTab.ActiveTab);
    await setup.functions.waitForProcessing()

    const tabTotal = await setup.thisPageTab.TotalTile.nth(1).innerText();

    // Validate tab vs tile
    if (allTabActiveCount !== tabTotal) {
        console.log(`Active count mismatch → AllTab: ${allTabActiveCount}, ActiveTab: ${tabTotal}`);
    }

    expect(allTabActiveCount).toBe(tabTotal);

    let allData: string[] = [];

    // Collect all rows
    await setup.functions.dataContainsInColumn(4, allData);


    // Categorize active types
    const active = allData.filter(x => x === 'Active');
    const activeDT = allData.filter(x => x === 'Active – DT Payment');
    const activeSyncfusion = allData.filter(x => x === 'Active - Syncfusion Benefits');
    const activePaymentReq = allData.filter(x => x === 'Active - Payment Required');

    // UI values
    const uiTotal = await setup.thisPageTab.TotalTile.nth(1).innerText();
    const uiActive = await setup.thisPageTab.ActiveTile.nth(1).innerText();
    const uiDT = await setup.thisPageTab.ActiveDTPaymentTile.nth(1).innerText();
    const uiSync = await setup.thisPageTab.ActiveSyncfusionBenifitsTile.nth(1).innerText();
    const uiPayReq = await setup.thisPageTab.ActivePaymentRequiredTile.nth(1).innerText();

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
    const allTabSuspended = await setup.thisPageTab.SuspendedTile.nth(1).innerText();

    await setup.functions.clickAndWait(setup.thisPageTab.SuspendedTab);
    await setup.functions.waitForProcessing()

    const tabTotal = await setup.thisPageTab.TotalTile.nth(1).innerText();

    // Validate tile vs tab
    if (allTabSuspended !== tabTotal) {
        console.log(`Suspended mismatch → AllTab: ${allTabSuspended}, SuspendedTab: ${tabTotal}`);
    }

    expect(allTabSuspended).toBe(tabTotal);

    let allData: string[] = [];

    // Collect all rows across pages
    await setup.functions.dataContainsInColumn(4, allData);


    // Categorize
    const suspended = allData.filter(x => x === 'Suspended');
    const markedSuspension = allData.filter(x => x === 'Marked For Suspension');

    // UI values
    const uiTotal = await setup.thisPageTab.TotalTile.nth(1).innerText();
    const uiSuspended = await setup.thisPageTab.SuspendedTile.nth(1).innerText();
    const uiMarked = await setup.thisPageTab.MarkedForSuspensionTile.nth(1).innerText();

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
    const allTabDeleted = await setup.thisPageTab.DeletedTile.nth(1).innerText();

    await setup.functions.clickAndWait(setup.thisPageTab.DeletedTab);
    await setup.functions.waitForProcessing()

    const tabTotal = await setup.thisPageTab.TotalTile.nth(1).innerText();

    // Validate tile vs tab
    if (allTabDeleted !== tabTotal) {
        console.log(`Deleted mismatch → AllTab: ${allTabDeleted}, DeletedTab: ${tabTotal}`);
    }

    expect(allTabDeleted).toBe(tabTotal);

    let allData: string[] = [];

    // Collect all rows
    await setup.functions.dataContainsInColumn(4, allData);

    // Categorize
    const deleted = allData.filter(x => x === 'Deleted');
    const markedDeletion = allData.filter(x => x === 'Marked For Deletion');

    // UI values
    const uiTotal = await setup.thisPageTab.TotalTile.nth(1).innerText();
    const uiDeleted = await setup.thisPageTab.DeletedTile.nth(1).innerText();
    const uiMarked = await setup.thisPageTab.MarkedForDeletionTile.nth(1).innerText();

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


