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





test('TC_Verify_StatusTile_InfoButtons_AllTab', async ({ }) => {

    const totalButtons = await setup.thisPageTab.infoIcon.count();

    // Validate each info button dynamically
    for (let i = 0; i < totalButtons - 1; i++) {

        await setup.functions.clickAndWait(setup.thisPageTab.infoIcon.nth(i));
        await setup.page.waitForTimeout(500);

        const isVisible: boolean = await setup.thisPageTab.infoDialog.first().isVisible();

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
    await setup.functions.dataContainsInColumn(6, allData);

    // Categorize data
    const ActivationPendingData = allData.filter(x =>
        x === 'Activation Pending'
    );

    const ActiveTrialData = allData.filter(x =>
        x === 'Active Trial' 
    );

    const PaidActiveData = allData.filter(x =>
        x === 'Active' 
    );

    const FreeActiveData = allData.filter(x =>
        x === 'Free - Active'
    );

    const TrialExpiredData = allData.filter(x =>
        x.includes('Trial Expired')
    );

    const CancelledData = allData.filter(x =>
        x === 'Cancelled' 
    );

    const PaymentPendingData = allData.filter(x =>
        x === 'Payment Failed' || x === 'Payment Pending'
    );



    // Get UI tile counts
    const uiAll = await setup.thisPageTab.TotalTileCount.nth(0).innerText();
    const uiActivationPending= await setup.thisPageTab.ActivationPendingTileCount.nth(0).innerText();
    const uiActiveTrial = await setup.thisPageTab.ActiveTrialTileCount.nth(0).innerText();
    const uiPaidActive= await setup.thisPageTab.PaidActiveTileCount.nth(0).innerText();
    const uiFreeActive = await setup.thisPageTab.FreeActiveTileCount.nth(0).innerText();
    const uiTrialExpired = await setup.thisPageTab.TrialExpiredTileCount.nth(0).innerText();
    const uiCancelled = await setup.thisPageTab.CancelledTileCount.nth(0).innerText();
    const uiPaymentPending = await setup.thisPageTab.PaymentPendingTileCount.nth(0).innerText();


    // Convert to string for comparison
    const actualAll = String(allData.length);
    const actualActivationPending = String(ActivationPendingData.length);
    const actualActiveTrial = String(ActiveTrialData.length);
    const actualPaidActive = String(PaidActiveData.length);
    const actualFreeActive = String(FreeActiveData.length);
    const actualTrialExpired = String(TrialExpiredData.length);
    const actualCancelled = String(CancelledData.length);
    const actualPaymentPending = String(PaymentPendingData.length);

    // Validate each tile count
    if (uiAll !== actualAll) {
    console.log(`All count mismatch → UI: ${uiAll}, Actual: ${actualAll}`);
}

expect(uiAll).toBe(actualAll);

if (uiActivationPending !== actualActivationPending) {
    console.log(`Activation Pending count mismatch → UI: ${uiActivationPending}, Actual: ${actualActivationPending}`);
}
expect(uiActivationPending).toBe(actualActivationPending);

if (uiActiveTrial !== actualActiveTrial) {
    console.log(`Active Trial count mismatch → UI: ${uiActiveTrial}, Actual: ${actualActiveTrial}`);
}
expect(uiActiveTrial).toBe(actualActiveTrial);

if (uiPaidActive !== actualPaidActive) {
    console.log(`Paid Active count mismatch → UI: ${uiPaidActive}, Actual: ${actualPaidActive}`);
}
expect(uiPaidActive).toBe(actualPaidActive);

if (uiFreeActive !== actualFreeActive) {
    console.log(`Free Active count mismatch → UI: ${uiFreeActive}, Actual: ${actualFreeActive}`);
}
expect(uiFreeActive).toBe(actualFreeActive);

if (uiTrialExpired !== actualTrialExpired) {
    console.log(`Trial Expired count mismatch → UI: ${uiTrialExpired}, Actual: ${actualTrialExpired}`);
}
expect(uiTrialExpired).toBe(actualTrialExpired);

if (uiCancelled !== actualCancelled) {
    console.log(`Cancelled count mismatch → UI: ${uiCancelled}, Actual: ${actualCancelled}`);
}
expect(uiCancelled).toBe(actualCancelled);

if (uiPaymentPending !== actualPaymentPending) {
    console.log(`Payment Pending count mismatch → UI: ${uiPaymentPending}, Actual: ${actualPaymentPending}`);
}
expect(uiPaymentPending).toBe(actualPaymentPending);

});


test('TC_Verify_StatusTiles_Count_ActivationPendingTab', async ({ }) => {

    // Get trial count from All tab
    const allTabTrialCount = await setup.thisPageTab.ActivationPendingTileCount.nth(0).innerText();

    // Navigate to Trial tab
    await setup.functions.clickAndWait(setup.thisPageTab.ActivationPendingTab);
    await setup.functions.waitForProcessing()

    const tabTotal = await setup.thisPageTab.TotalTileCount.nth(0).innerText();

    // Validate tab count vs tile count
    if (allTabTrialCount !== tabTotal) {
        console.log(`Trial count mismatch → AllTab: ${allTabTrialCount}, TrialTab: ${tabTotal}`);
    }

    expect(allTabTrialCount).toBe(tabTotal);

    let allData: string[] = [];

    // Collect all rows
    await setup.functions.dataContainsInColumn(4, allData);


    // UI values
    const uiTotal = await setup.thisPageTab.TotalTileCount.nth(0).innerText();

    // Actual values
    const actualTotal = String(allData.length);

    // Assertions
    if (uiTotal !== actualTotal) {
        console.log(`Total mismatch → UI: ${uiTotal}, Actual: ${actualTotal}`);
    }
    expect(uiTotal).toMatch(actualTotal);

   

});


test('TC_Verify_StatusTiles_Count_ActiveTrailTab', async ({ }) => {

    // Get trial count from All tab
    const allTabTrialCount = await setup.thisPageTab.ActiveTrialTileCount.nth(0).innerText();

    // Navigate to Trial tab
    await setup.functions.clickAndWait(setup.thisPageTab.ActiveTrialTab);
    await setup.functions.waitForProcessing()

    const tabTotal = await setup.thisPageTab.TotalTileCount.nth(0).innerText();

    // Validate tab count vs tile count
    if (allTabTrialCount !== tabTotal) {
        console.log(`Trial count mismatch → AllTab: ${allTabTrialCount}, TrialTab: ${tabTotal}`);
    }

    expect(allTabTrialCount).toBe(tabTotal);

    let allData: string[] = [];

    // Collect all rows
    await setup.functions.dataContainsInColumn(4, allData);


    // UI values
    const uiTotal = await setup.thisPageTab.TotalTileCount.nth(0).innerText();

    // Actual values
    const actualTotal = String(allData.length);

    // Assertions
    if (uiTotal !== actualTotal) {
        console.log(`Total mismatch → UI: ${uiTotal}, Actual: ${actualTotal}`);
    }
    expect(uiTotal).toMatch(actualTotal);


});


test('TC_Verify_StatusTiles_Count_ActiveTab', async ({ }) => {

    // Get Active count from All tab
    const allTabActiveCount: Number = Number(await setup.thisPageTab.PaidActiveTileCount.innerText()) + Number(await setup.thisPageTab.FreeActiveTileCount.innerText());

    // Navigate to Active tab
    await setup.functions.clickAndWait(setup.thisPageTab.ActiveTab);
    await setup.functions.waitForProcessing();

    const tabTotal: Number = Number(await setup.thisPageTab.TotalTileCount.nth(0).innerText());

    // Validate Active tile count vs Active tab total
    if (allTabActiveCount !== tabTotal) {
        console.log(
            `Active count mismatch → AllTab: ${allTabActiveCount}, ActiveTab: ${tabTotal}`
        );
    }

    expect(allTabActiveCount).toBe(tabTotal);

    let allData: string[] = [];

    // Collect all rows from Status column
    await setup.functions.dataContainsInColumn(6, allData);

    // Categorize data
    const PaidActiveData = allData.filter(
        x => x === 'Active'
    );

    const FreeActiveData = allData.filter(
        x => x === 'Free - Active'
    );

    // UI Values
    const uiTotal = await setup.thisPageTab.TotalTileCount.nth(0).innerText();
    const uiPaidActive = await setup.thisPageTab.PaidActiveTileCount.nth(0).innerText();
    const uiFreeActive = await setup.thisPageTab.FreeActiveTileCount.nth(0).innerText();

    // Actual Values
    const actualTotal = String(allData.length);
    const actualPaidActive = String(PaidActiveData.length);
    const actualFreeActive = String(FreeActiveData.length);

    // Validate Total
    if (uiTotal !== actualTotal) {
        console.log(
            `Total mismatch → UI: ${uiTotal}, Actual: ${actualTotal}`
        );
    }
    expect(uiTotal).toBe(actualTotal);

    // Validate Paid Active
    if (uiPaidActive !== actualPaidActive) {
        console.log(
            `Paid Active mismatch → UI: ${uiPaidActive}, Actual: ${actualPaidActive}`
        );
    }
    expect(uiPaidActive).toBe(actualPaidActive);

    // Validate Free Active
    if (uiFreeActive !== actualFreeActive) {
        console.log(
            `Free Active mismatch → UI: ${uiFreeActive}, Actual: ${actualFreeActive}`
        );
    }
    expect(uiFreeActive).toBe(actualFreeActive);

});


test('TC_Verify_StatusTiles_Count_CancelledTab', async ({ }) => {

   
    // Get trial count from All tab
    const allTabCancelledCount = await setup.thisPageTab.CancelledTileCount.nth(0).innerText();

    // Navigate to Trial tab
    await setup.functions.clickAndWait(setup.thisPageTab.CancelledTab);
    await setup.functions.waitForProcessing()

    const tabTotal = await setup.thisPageTab.TotalTileCount.nth(0).innerText();

    // Validate tab count vs tile count
    if (allTabCancelledCount !== tabTotal) {
        console.log(`Trial count mismatch → AllTab: ${allTabCancelledCount}, TrialTab: ${tabTotal}`);
    }

    expect(allTabCancelledCount).toBe(tabTotal);

    let allData: string[] = [];

    // Collect all rows
    await setup.functions.dataContainsInColumn(4, allData);


    // UI values
    const uiTotal = await setup.thisPageTab.TotalTileCount.nth(0).innerText();

    // Actual values
    const actualTotal = String(allData.length);

    // Assertions
    if (uiTotal !== actualTotal) {
        console.log(`Total mismatch → UI: ${uiTotal}, Actual: ${actualTotal}`);
    }
    expect(uiTotal).toMatch(actualTotal);


});



test('TC_Verify_StatusTiles_Count_PaymentPendingTab', async ({ }) => {

    // Get Payment Pending count from All tab
    const allTabPaymentPendingCount = await setup.thisPageTab.PaymentPendingTileCount.nth(0).innerText();

    // Navigate to Payment Pending tab
    await setup.functions.clickAndWait(setup.thisPageTab.PaymentPendingFailedTab);
    await setup.functions.waitForProcessing();

    const tabTotal = await setup.thisPageTab.TotalTileCount.nth(0).innerText();

    // Validate tile count vs tab count
    if (allTabPaymentPendingCount !== tabTotal) {
        console.log(
            `Payment Pending count mismatch → AllTab: ${allTabPaymentPendingCount}, Tab: ${tabTotal}`
        );
    }

    expect(allTabPaymentPendingCount).toBe(tabTotal);

    let allData: string[] = [];

    // Collect all rows
    await setup.functions.dataContainsInColumn(6, allData);

    // Categorize data
    const PaymentPendingData = allData.filter(
        x => x === 'Payment Pending'
    );

    const PaymentFailedData = allData.filter(
        x => x === 'Payment Failed'
    );

    // UI Values
    const uiTotal =
        await setup.thisPageTab.TotalTileCount.nth(0).innerText();

    const uiPaymentPending =
        await setup.thisPageTab.PaymentPendingTileCount.nth(0).innerText();

    const uiPaymentFailed =
        await setup.thisPageTab.PaymentFailedTileCount.nth(0).innerText();

    // Actual Values
    const actualTotal = String(allData.length);
    const actualPaymentPending = String(PaymentPendingData.length);
    const actualPaymentFailed = String(PaymentFailedData.length);

    // Validate Total
    if (uiTotal !== actualTotal) {
        console.log(
            `Total mismatch → UI: ${uiTotal}, Actual: ${actualTotal}`
        );
    }
    expect(uiTotal).toBe(actualTotal);

    // Validate Payment Pending
    if (uiPaymentPending !== actualPaymentPending) {
        console.log(
            `Payment Pending mismatch → UI: ${uiPaymentPending}, Actual: ${actualPaymentPending}`
        );
    }
    expect(uiPaymentPending).toBe(actualPaymentPending);

    // Validate Payment Failed
    if (uiPaymentFailed !== actualPaymentFailed) {
        console.log(
            `Payment Failed mismatch → UI: ${uiPaymentFailed}, Actual: ${actualPaymentFailed}`
        );
    }
    expect(uiPaymentFailed).toBe(actualPaymentFailed);

});


