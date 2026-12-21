import { test, expect } from '@playwright/test';
import { defaultBrowser } from '../helpers/GlobalSetup';
import { site } from '../Utils/weblink';
import { OrdersListDb, OrdersListFilter } from '../../../../../../IntraBase/DevIntraBase/Orders/Orders/DBFunctions';
import { DbConnectionManager } from '../../../../../../IntraBase/Connection/DbConnectionManager';


let setup: Awaited<ReturnType<typeof defaultBrowser>>;

// /**
//  * OrderSummaryValidation.spec.ts
//  * ----------------------------------------------------------------------------
//  * "View Orders Summary" -> "Orders Revenue Summary" dialog validation.
//  *
//  * Dialog anatomy (screenshots):
//  *   Title: Orders Revenue Summary (+ refresh icon, X close)
//  *   View toggles: Monthly | Quarterly | Yearly  (Monthly default)
//  *   Exclude Tax: toggle (ON default, red)
//  *   Revenue Range: date range (Monthly: "January 2022 - December 2024",
//  *                  Quarterly/Yearly: "2019 - 2022") + calendar icon
//  *   Purchase Type: dropdown (e.g. "Primary")
//  *   Quarterly view adds:  Quarter  dropdown (Select All, Q1..Q4)
//  *   Yearly view adds:     Month    dropdown (Select All, January..December)
//  *   Cards: Total Amount | Net Amount | Received Payment | Negative Amount |
//  *          Cancelled Amount | Returned Amount | Failure Amount
//  *   Product tabs: All | Syncfusion | Bold BI | Bold Reports | Bold Sign |
//  *                 Bold Desk | Code Studio
//  *   Excel Export + summary table (headers depend on the view:
//  *     Monthly -> Month | Quarterly -> Quarter | Yearly -> Year)
//  *
//  * NOTE: locators marked "TODO verify" in helpers/Other.ts must be aligned
//  * with the live DOM before the first run.
//  */

function verifyAmount(
    actual: number,
    expected: number,
    fieldName: string
): void {

    const actualValue = Number(actual.toFixed(2));
    const expectedValue = Number(expected.toFixed(2));

    if (actualValue !== expectedValue) {
        console.log(
            `❌ ${fieldName} Mismatch | Expected: ${expectedValue} | Actual: ${actualValue}`
        );
    } else {
        console.log(
            `✅ ${fieldName} Matched | Value: ${actualValue}`
        );
    }

    expect(actualValue).toBe(expectedValue);
}



test.beforeAll(async () => {
    setup = await defaultBrowser();
    await setup.page.goto(site.Dev_Orders);
    await setup.page.locator('.body-section').first().waitFor({ state: 'visible' });
    await setup.page.waitForLoadState('networkidle').catch(() => { });
    await setup.page.waitForTimeout(5000);
});

test.afterEach(async () => {
    const isFirstPage = await setup.page.locator('.e-currentitem').first().getByText('1').isVisible().catch(() => false);
    if (!isFirstPage) {
        await setup.paginationFunctions.navigateToFirstPage();
    }
});

test.afterAll(async () => {
    // await DbConnectionManager.closeAllConnections();
    await setup.page.close();
    await setup.browser.close();
});


// test('TC_Verify_OrdersSummary_dsfdsfdsfdfs', async ({ }) => {



//     test.setTimeout(3000000);   // full-dataset walk takes a while


//     const END_DATE = new Date();

//     const START_DATE = new Date(END_DATE.getFullYear(), END_DATE.getMonth(), 1);

//     const data = await OrdersListDb.getOrdersList({
//         startDate: START_DATE,
//         endDate: END_DATE,
//         includeTestOrders: 'No',
//         isExcludeTax: true,
//         includeCancelledReturnedOrders: 'No',
//     });

//     await setup.thisPageFilter.setCustomRange(`${await setup.functions.siteDateFormat(START_DATE)} - ${await setup.functions.siteDateFormat(END_DATE)}`);
//     await setup.page.waitForTimeout(8000);  // wait for the grid to refresh after filter change




//     const orderAmounts = data.map(x => Number(x.OrderAmount ?? 0));
//     const amountsWithoutTax = data.map(x => Number(x.AmountWithoutTax ?? 0));
//     const paidAmounts = data.map(x => Number(x.PaidAmount ?? 0));
//     const cancelledReturnedAmounts = data.map(x => Number(x.CancelledReturnedAmount ?? 0));

//     const totalorderAmounts = orderAmounts.reduce((sum, value) => sum + value, 0);
//     const totalamountsWithoutTax = amountsWithoutTax.reduce((sum, value) => sum + value, 0);
//     const totalpaidAmounts = paidAmounts.reduce((sum, value) => sum + value, 0);
//     const totalcancelledReturnedAmounts = cancelledReturnedAmounts.reduce((sum, value) => sum + value, 0);


//     let CardTotalPositiveAmount = await setup.thisPageLocators.CardTotalPositiveAmount.innerText()    // dialog cards (7)
//     const CardTotalPositiveAmountNo = parseFloat(CardTotalPositiveAmount.replace('$', '').trim());

//     // console.log(CardTotalPositiveAmount)

//     let CardNNetAmount_Revenue = await setup.thisPageLocators.CardNNetAmount_Revenue.innerText()
//     const CardNNetAmount_RevenueNo = parseFloat(CardNNetAmount_Revenue.replace('$', '').trim());

//     let CardPaymentReceived = await setup.thisPageLocators.CardPaymentReceived.innerText()
//     const CardPaymentReceivedNo = parseFloat(CardPaymentReceived.replace('$', '').trim());

//     let CardNegativeAmount = await setup.thisPageLocators.CardNegativeAmount.innerText()
//     const CardNegativeAmountNo = parseFloat(CardNegativeAmount.replace('$', '').trim());

//     let CardCancelledAmount = await setup.thisPageLocators.CardCancelledAmount.innerText()
//     const CardCancelledAmountNo = parseFloat(CardCancelledAmount.replace('$', '').trim());

//     let CardReturnedAmount = await setup.thisPageLocators.CardReturnedAmount.innerText()
//     const CardReturnedAmountNo = parseFloat(CardReturnedAmount.replace('$', '').trim());

//     let CardFailureAmount = await setup.thisPageLocators.CardFailureAmount.innerText()
//     const CardFailureAmountNo = parseFloat(CardFailureAmount.replace('$', '').trim());


//     // const totalRecords = data.length;

//     await setup.thisPageFunctions.openOrdersSummaryDialog();
//     await setup.page.waitForTimeout(8000);  // wait for the grid to refresh after filter change


//     let summaryCardTotalPositiveAmount = await setup.thisPageLocators.SummaryCardTotalPositiveAmount.innerText()
//     const summaryCardTotalPositiveAmountNo = parseFloat(summaryCardTotalPositiveAmount.replace('$', '').trim());

//     console.log(summaryCardTotalPositiveAmountNo)
    

//     let summaryCardNNetAmount_Revenue = await setup.thisPageLocators.SummaryCardNNetAmount_Revenue.innerText()
//     const summaryCardNNetAmount_RevenueNo = parseFloat(summaryCardNNetAmount_Revenue.replace('$', '').trim());

//     let summaryCardPaymentReceived = await setup.thisPageLocators.SummaryCardPaymentReceived.innerText()
//     const summaryCardPaymentReceivedNo = parseFloat(summaryCardPaymentReceived.replace('$', '').trim());

//     let summaryCardNegativeAmount = await setup.thisPageLocators.SummaryCardNegativeAmount.innerText()
//     const summaryCardNegativeAmountNo = parseFloat(summaryCardNegativeAmount.replace('$', '').trim());

//     let summaryCardCancelledAmount = await setup.thisPageLocators.SummaryCardCancelledAmount.innerText()
//     const summaryCardCancelledAmountNo = parseFloat(summaryCardCancelledAmount.replace('$', '').trim());

//     let summaryCardReturnedAmount = await setup.thisPageLocators.SummaryCardReturnedAmount.innerText()
//     const summaryCardReturnedAmountNo = parseFloat(summaryCardReturnedAmount.replace('$', '').trim());

//     let summaryCardFailureAmount = await setup.thisPageLocators.SummaryCardFailureAmount.innerText()
//     const summaryCardFailureAmountNo = parseFloat(summaryCardFailureAmount.replace('$', '').trim());

//     let CRF_Amount = summaryCardCancelledAmountNo + summaryCardReturnedAmountNo + summaryCardFailureAmountNo;



//     let gridData = setup.page.locator('//*[@id="revenue-grid_content_table"]/tbody/tr/td');


//     const summaryGridTotalOrdersNo = await gridData.nth(1).innerText();

//     const summaryGridTotalAmount = await gridData.nth(2).innerText();
//     const summaryGridTotalAmountNo = parseFloat(summaryGridTotalAmount.replace('$', '').trim());

//     const summaryGridNetAmount = await gridData.nth(3).innerText();
//     const summaryGridNetAmountNo = parseFloat(summaryGridNetAmount.replace('$', '').trim());

//     const summaryGridNegativeAmount = await gridData.nth(4).innerText();
//     const summaryGridNegativeAmountNo = parseFloat(summaryGridNegativeAmount.replace('$', '').trim());

//     const summaryGrid_CRF_Amount = await gridData.nth(5).innerText();
//     const summaryGrid_CRF_AmountNo = parseFloat(summaryGrid_CRF_Amount.replace('$', '').trim());




//     // DB ↔ Order       

//     verifyAmount(CardTotalPositiveAmountNo, totalorderAmounts, 'DB ↔ Order Tile Total Amount');
//     verifyAmount(CardNNetAmount_RevenueNo, totalamountsWithoutTax, 'DB ↔ Order Tile Net Amount');
//     verifyAmount(CardPaymentReceivedNo, totalpaidAmounts, 'DB ↔ Order Tile Payment Received');
//     verifyAmount(CardCancelledAmountNo + CardReturnedAmountNo, totalcancelledReturnedAmounts, 'DB ↔ Order Tile Cancelled + Returned Amount');


//     // Order Tile ↔ Summary Tile

//     verifyAmount(summaryCardTotalPositiveAmountNo, CardTotalPositiveAmountNo, 'Order Tile ↔ Summary Tile Total Amount');
//     verifyAmount(summaryCardNNetAmount_RevenueNo, CardNNetAmount_RevenueNo, 'Order Tile ↔ Summary Tile Net Amount');
//     verifyAmount(summaryCardPaymentReceivedNo, CardPaymentReceivedNo, 'Order Tile ↔ Summary Tile Payment Received');
//     verifyAmount(summaryCardNegativeAmountNo, CardNegativeAmountNo, 'Order Tile ↔ Summary Tile Negative Amount');
//     verifyAmount(summaryCardCancelledAmountNo, CardCancelledAmountNo, 'Order Tile ↔ Summary Tile Cancelled Amount');
//     verifyAmount(summaryCardReturnedAmountNo, CardReturnedAmountNo, 'Order Tile ↔ Summary Tile Returned Amount');
//     verifyAmount(summaryCardFailureAmountNo, CardFailureAmountNo, 'Order Tile ↔ Summary Tile Failure Amount');

//     // Summary Tile ↔ Summary Grid

//     verifyAmount(summaryGridTotalAmountNo, summaryCardTotalPositiveAmountNo, 'Summary Tile ↔ Grid Total Amount');
//     verifyAmount(summaryGridNetAmountNo, summaryCardNNetAmount_RevenueNo, 'Summary Tile ↔ Grid Net Amount');
//     verifyAmount(summaryGridNegativeAmountNo, summaryCardNegativeAmountNo, 'Summary Tile ↔ Grid Negative Amount');
//     verifyAmount(summaryGrid_CRF_AmountNo, CRF_Amount, 'Summary Tile ↔ Grid CRF Amount');

//     // DB ↔ Summary Tile

//     verifyAmount(summaryCardTotalPositiveAmountNo, totalorderAmounts, 'DB ↔ Summary Tile Total Amount');
//     verifyAmount(summaryCardNNetAmount_RevenueNo, totalamountsWithoutTax, 'DB ↔ Summary Tile Net Amount');
//     verifyAmount(summaryCardPaymentReceivedNo, totalpaidAmounts, 'DB ↔ Summary Tile Payment Received');





// })

















test('TC_Verify_OrdersSummary', async ({ }) => {

    test.setTimeout(3000000);

    const parseCurrency = (value: string): number => Number(value.replace(/[$,\s]/g, ''));

    const verifyAmount = (actual: number, expected: number, fieldName: string): void => {
        const actualValue = Number(actual.toFixed(2));
        const expectedValue = Number(expected.toFixed(2));

        if (actualValue !== expectedValue) {
            console.log(`❌ ${fieldName} Mismatch | Expected: ${expectedValue} | Actual: ${actualValue}`);
        } else {
            console.log(`✅ ${fieldName} Matched | Value: ${actualValue}`);
        }

        expect(actualValue).toBe(expectedValue);
    };

    const endDate = new Date();
    const startDate = new Date(endDate.getFullYear(), endDate.getMonth(), 1);

    const filter: OrdersListFilter = {
        startDate: startDate,
        endDate: endDate,
        paymentInterval: '',
        productType: '',
        licenseType: '',
        orderStatus: '',
        orderType: '',
        zeroDollarOrderType: '',
        shownOnlyFortuneCompany: 'No',
        includeTestOrders: 'No',
        negativeAdjustmentOrder: 'No',
        purchaseType: '',
        isExcludeTax: true,
        includePastUsageOrders: 'No',
        includeCancelledReturnedOrders: 'No'
    };

    const data = await OrdersListDb.getOrdersList(filter);

    await setup.thisPageFilter.setCustomRange(`${await setup.functions.siteDateFormat(startDate)} - ${await setup.functions.siteDateFormat(endDate)}`);
    await setup.page.waitForTimeout(8000);

    const dbTotalAmount = data.reduce((sum, item) => sum + Number(item.TotalAmount ?? 0), 0);
const dbAmountWithoutTax = data.reduce((sum, item) => sum + Number(item.AmountWithoutTax ?? 0), 0);
const dbNegativeAmount = data.reduce((sum, item) => sum + Number(item.NegativeAmount ?? 0), 0);

const dbCancelledAmount = Math.abs(data.reduce((sum, item) => sum + Number(item.CancelledAmount ?? 0), 0));

const dbReturnedAmount = Math.abs(data.reduce((sum, item) => sum + Number(item.ReturnedAmount ?? 0), 0));

const dbFailureAmount = Math.abs(data.reduce((sum, item) => sum + Number(item.FailureAmount ?? 0), 0));

const dbPaidAmount = data.reduce((sum, item) => sum + Number(item.PaidAmount ?? 0), 0);

const dbCancelledReturnedAmount = Math.abs(
    data.reduce((sum, item) => sum + Number(item.CancelledReturnedAmount ?? 0), 0)
);

const dbNetAmount = dbTotalAmount -(dbNegativeAmount + dbCancelledAmount + dbReturnedAmount );

const dbTotalOrders = data.length;

console.log({
    dbTotalAmount,
    dbAmountWithoutTax,
    dbNegativeAmount,
    dbCancelledAmount,
    dbReturnedAmount,
    dbFailureAmount,
    dbPaidAmount,
    dbCancelledReturnedAmount,
    dbNetAmount,
    dbTotalOrders,
});


    const siteTotalAmount = parseCurrency(await setup.thisPageLocators.CardTotalPositiveAmount.innerText());
    const siteNetAmount = parseCurrency(await setup.thisPageLocators.CardNNetAmount_Revenue.innerText());
    const sitePaymentReceived = parseCurrency(await setup.thisPageLocators.CardPaymentReceived.innerText());
    const siteNegativeAmount = parseCurrency(await setup.thisPageLocators.CardNegativeAmount.innerText());
    const siteCancelledAmount = parseCurrency(await setup.thisPageLocators.CardCancelledAmount.innerText());
    const siteReturnedAmount = parseCurrency(await setup.thisPageLocators.CardReturnedAmount.innerText());
    const siteFailureAmount = parseCurrency(await setup.thisPageLocators.CardFailureAmount.innerText());

    await setup.thisPageFunctions.openOrdersSummaryDialog();
    await setup.page.waitForTimeout(8000);

    const summaryTotalAmount = parseCurrency(await setup.thisPageLocators.SummaryCardTotalPositiveAmount.innerText());
    const summaryNetAmount = parseCurrency(await setup.thisPageLocators.SummaryCardNNetAmount_Revenue.innerText());
    const summaryPaymentReceived = parseCurrency(await setup.thisPageLocators.SummaryCardPaymentReceived.innerText());
    const summaryNegativeAmount = parseCurrency(await setup.thisPageLocators.SummaryCardNegativeAmount.innerText());
    const summaryCancelledAmount = parseCurrency(await setup.thisPageLocators.SummaryCardCancelledAmount.innerText());
    const summaryReturnedAmount = parseCurrency(await setup.thisPageLocators.SummaryCardReturnedAmount.innerText());
    const summaryFailureAmount = parseCurrency(await setup.thisPageLocators.SummaryCardFailureAmount.innerText());
    const summaryCRFAmount = summaryCancelledAmount + summaryReturnedAmount + summaryFailureAmount;

    const gridData = setup.page.locator('//*[@id="revenue-grid_content_table"]/tbody/tr/td');
    const gridTotalOrders = Number(await gridData.nth(1).innerText());
    const gridTotalAmount = parseCurrency(await gridData.nth(2).innerText());
    const gridNetAmount = parseCurrency(await gridData.nth(3).innerText());
    const gridNegativeAmount = parseCurrency(await gridData.nth(4).innerText());
    const gridCRFAmount = parseCurrency(await gridData.nth(5).innerText());

    verifyAmount(siteTotalAmount, dbTotalAmount, 'DB ↔ Site Total Amount');
    verifyAmount(siteNetAmount, dbNetAmount, 'DB ↔ Site Net Amount');
    verifyAmount(sitePaymentReceived, dbPaidAmount, 'DB ↔ Site Payment Received');
    verifyAmount(siteCancelledAmount + siteReturnedAmount, dbCancelledReturnedAmount, 'DB ↔ Site Cancelled + Returned Amount');

    verifyAmount(summaryTotalAmount, siteTotalAmount, 'Site ↔ Summary Total Amount');
    verifyAmount(summaryNetAmount, siteNetAmount, 'Site ↔ Summary Net Amount');
    verifyAmount(summaryPaymentReceived, sitePaymentReceived, 'Site ↔ Summary Payment Received');
    verifyAmount(summaryNegativeAmount, siteNegativeAmount, 'Site ↔ Summary Negative Amount');
    verifyAmount(summaryCancelledAmount, siteCancelledAmount, 'Site ↔ Summary Cancelled Amount');
    verifyAmount(summaryReturnedAmount, siteReturnedAmount, 'Site ↔ Summary Returned Amount');
    verifyAmount(summaryFailureAmount, siteFailureAmount, 'Site ↔ Summary Failure Amount');

    verifyAmount(gridTotalAmount, summaryTotalAmount, 'Summary ↔ Grid Total Amount');
    verifyAmount(gridNetAmount, summaryNetAmount, 'Summary ↔ Grid Net Amount');
    verifyAmount(gridNegativeAmount, summaryNegativeAmount, 'Summary ↔ Grid Negative Amount');
    verifyAmount(gridCRFAmount, summaryCRFAmount, 'Summary ↔ Grid CRF Amount');

    if (gridTotalOrders !== dbTotalOrders) {
        console.log(`❌ Total Orders Mismatch | Expected: ${dbTotalOrders} | Actual: ${gridTotalOrders}`);
    } else {
        console.log(`✅ Total Orders Matched | Value: ${gridTotalOrders}`);
    }

    expect(gridTotalOrders).toBe(dbTotalOrders);

    verifyAmount(summaryTotalAmount, dbTotalAmount, 'DB ↔ Summary Total Amount');
    verifyAmount(summaryNetAmount, dbNetAmount, 'DB ↔ Summary Net Amount');
    verifyAmount(summaryPaymentReceived, dbPaidAmount, 'DB ↔ Summary Payment Received');

});































































// ============================================================================
// 1. DIALOG STRUCTURE
// ============================================================================

// test('TC_Verify_OrdersSummary_Dialog_Opens_With_Title_And_Controls', async ({ }) => {

//     await setup.thisPageFunctions.openOrdersSummaryDialog();

//     // Title
//     expect(await setup.thisPageLocators.SummaryDialogTitle.isVisible(), 'Dialog must show "Orders Revenue Summary"').toBe(true);

//     // View toggles
//     expect(await setup.thisPageLocators.SummaryMonthlyBtn.isVisible(), 'Monthly toggle must be visible').toBe(true);
//     expect(await setup.thisPageLocators.SummaryQuarterlyBtn.isVisible(), 'Quarterly toggle must be visible').toBe(true);
//     expect(await setup.thisPageLocators.SummaryYearlyBtn.isVisible(), 'Yearly toggle must be visible').toBe(true);

//     // Exclude Tax + Revenue Range + Purchase Type
//     expect(await setup.thisPageLocators.SummaryExcludeTaxToggle.isVisible(), 'Exclude Tax toggle must be visible').toBe(true);
//     expect(await setup.thisPageLocators.SummaryRevenueRangeInput.isVisible(), 'Revenue Range must be visible').toBe(true);
//     expect(await setup.thisPageLocators.SummaryPurchaseTypeDropdown.isVisible(), 'Purchase Type dropdown must be visible').toBe(true);

//     console.log('Orders Revenue Summary dialog opened with all base controls');
// });



// test('TC_Verify_OrdersSummary_Close_Discards_Dialog', async ({ }) => {

//     await setup.thisPageFunctions.openOrdersSummaryDialog();
//     await setup.thisPageFunctions.closeOrdersSummaryDialog();

//     const stillVisible = await setup.thisPageLocators.SummaryDialogTitle.isVisible().catch(() => false);
//     expect(stillVisible, 'Dialog must close via the X icon').toBe(false);

//     // The orders grid must be intact after closing
//     const rows = await setup.thisPageFunctions.getGridRowCount();
//     expect(rows, 'Orders grid must render after closing the dialog').toBeGreaterThan(0);
// });



// ============================================================================
// 2. VIEW TOGGLES — Monthly / Quarterly / Yearly
// ============================================================================

// test('TC_Verify_OrdersSummary_Monthly_Is_Default_View', async ({ }) => {

//     await setup.thisPageFunctions.openOrdersSummaryDialog();

//     const isMonthlyActive = await setup.thisPageFunctions.isSummaryViewActive('Monthly');
//     expect(isMonthlyActive, 'Monthly must be the default view').toBe(true);

//     // Monthly table first column header must be "Month"
//     const headers = await setup.thisPageFunctions.getSummaryTableHeaders();
//     console.log(`Monthly headers: ${headers.join(' | ')}`);
//     expect(headers[0], 'Monthly view table must start with "Month" column').toBe('Month');
// });



// test('TC_Verify_OrdersSummary_Quarterly_View_Shows_Quarter_Dropdown', async ({ }) => {

//     await setup.thisPageFunctions.openOrdersSummaryDialog();
//     await setup.thisPageFunctions.setSummaryView('Quarterly');

//     // Quarter dropdown must appear in Quarterly view
//     const quarterVisible = await setup.thisPageLocators.SummaryQuarterDropdown.isVisible().catch(() => false);
//     expect(quarterVisible, 'Quarter dropdown must be visible in Quarterly view').toBe(true);

//     // Table header must be "Quarter"
//     const headers = await setup.thisPageFunctions.getSummaryTableHeaders();
//     console.log(`Quarterly headers: ${headers.join(' | ')}`);
//     expect(headers[0], 'Quarterly view table must start with "Quarter" column').toBe('Quarter');

//     // First column labels must look like quarters (e.g. "2019-Q1")
//     const labels = await setup.thisPageFunctions.getSummaryTableFirstColumn();
//     console.log(`First labels: ${labels.slice(0, 4).join(', ')}`);
//     expect(labels.length, 'Quarterly table must have data rows').toBeGreaterThan(0);
// });



// test('TC_Verify_OrdersSummary_Yearly_View_Shows_Month_Dropdown', async ({ }) => {

//     await setup.thisPageFunctions.openOrdersSummaryDialog();
//     await setup.thisPageFunctions.setSummaryView('Yearly');

//     // Month dropdown must appear in Yearly view
//     const monthVisible = await setup.thisPageLocators.SummaryMonthDropdown.isVisible().catch(() => false);
//     expect(monthVisible, 'Month dropdown must be visible in Yearly view').toBe(true);

//     // Table header must be "Year"
//     const headers = await setup.thisPageFunctions.getSummaryTableHeaders();
//     console.log(`Yearly headers: ${headers.join(' | ')}`);
//     expect(headers[0], 'Yearly view table must start with "Year" column').toBe('Year');

//     const labels = await setup.thisPageFunctions.getSummaryTableFirstColumn();
//     console.log(`First labels: ${labels.slice(0, 4).join(', ')}`);
//     expect(labels.length, 'Yearly table must have data rows').toBeGreaterThan(0);
// });



// test('TC_Verify_OrdersSummary_View_Switch_Restores_Monthly_Table', async ({ }) => {

//     await setup.thisPageFunctions.openOrdersSummaryDialog();

//     await setup.thisPageFunctions.setSummaryView('Yearly');
//     expect((await setup.thisPageFunctions.getSummaryTableHeaders())[0]).toBe('Year');

//     await setup.thisPageFunctions.setSummaryView('Monthly');
//     const headersAfter = await setup.thisPageFunctions.getSummaryTableHeaders();
//     expect(headersAfter[0], 'Switching back to Monthly must restore the Month table').toBe('Month');
// });



// // ============================================================================
// // 3. SUMMARY CARDS
// // ============================================================================

// test('TC_Verify_OrdersSummary_All_Seven_Cards_Displayed', async ({ }) => {

//     await setup.thisPageFunctions.openOrdersSummaryDialog();

//     const cards: [string, Locator][] = [
//         ['Total Amount', setup.thisPageLocators.SummaryCardTotalAmount],
//         ['Net Amount', setup.thisPageLocators.SummaryCardNetAmount],
//         ['Received Payment', setup.thisPageLocators.SummaryCardReceivedPayment],
//         ['Negative Amount', setup.thisPageLocators.SummaryCardNegativeAmount],
//         ['Cancelled Amount', setup.thisPageLocators.SummaryCardCancelledAmount],
//         ['Returned Amount', setup.thisPageLocators.SummaryCardReturnedAmount],
//         ['Failure Amount', setup.thisPageLocators.SummaryCardFailureAmount],
//     ];

//     for (const [name, card] of cards) {
//         const visible = await card.isVisible();
//         expect(visible, `${name} card must be displayed`).toBe(true);
//         console.log(`${name}: visible`);
//     }
// });



// test('TC_Verify_OrdersSummary_Cards_Show_Numeric_Values', async ({ }) => {

//     await setup.thisPageFunctions.openOrdersSummaryDialog();

//     const cards: [string, Locator][] = [
//         ['Total Amount', setup.thisPageLocators.SummaryCardTotalAmount],
//         ['Net Amount', setup.thisPageLocators.SummaryCardNetAmount],
//         ['Received Payment', setup.thisPageLocators.SummaryCardReceivedPayment],
//         ['Negative Amount', setup.thisPageLocators.SummaryCardNegativeAmount],
//         ['Cancelled Amount', setup.thisPageLocators.SummaryCardCancelledAmount],
//         ['Returned Amount', setup.thisPageLocators.SummaryCardReturnedAmount],
//         ['Failure Amount', setup.thisPageLocators.SummaryCardFailureAmount],
//     ];

//     for (const [name, card] of cards) {
//         const value = await setup.thisPageFunctions.getSummaryCardNumber(card);
//         expect(Number.isFinite(value), `${name} must show a numeric value (got NaN)`).toBe(true);
//         console.log(`${name}: ${value}`);
//     }
// });



// test('TC_Verify_OrdersSummary_NetAmount_Formula', async ({ }) => {

//     await setup.thisPageFunctions.openOrdersSummaryDialog();

//     // Same formula as the page-level cards:
//     // Net = Total - (Negative + Cancelled + Returned + Failure)
//     const total = await setup.thisPageFunctions.getSummaryCardNumber(setup.thisPageLocators.SummaryCardTotalAmount);
//     const net = await setup.thisPageFunctions.getSummaryCardNumber(setup.thisPageLocators.SummaryCardNetAmount);
//     const negative = await setup.thisPageFunctions.getSummaryCardNumber(setup.thisPageLocators.SummaryCardNegativeAmount);
//     const cancelled = await setup.thisPageFunctions.getSummaryCardNumber(setup.thisPageLocators.SummaryCardCancelledAmount);
//     const returned = await setup.thisPageFunctions.getSummaryCardNumber(setup.thisPageLocators.SummaryCardReturnedAmount);
//     const failure = await setup.thisPageFunctions.getSummaryCardNumber(setup.thisPageLocators.SummaryCardFailureAmount);

//     const expectedNet = total - (negative + cancelled + returned + failure);
//     console.log(`Total: ${total} | Net: ${net} | expected: ${expectedNet}`);
//     expect(Math.abs(net - expectedNet), `Net Amount mismatch: ${net} vs expected ${expectedNet}`).toBeLessThan(0.01);
// });



// // ============================================================================
// // 4. PRODUCT TABS
// // ============================================================================

// test('TC_Verify_OrdersSummary_All_Product_Tabs_Present', async ({ }) => {

//     await setup.thisPageFunctions.openOrdersSummaryDialog();

//     const expectedTabs = ['All', 'Syncfusion', 'Bold BI', 'Bold Reports', 'Bold Sign', 'Bold Desk', 'Code Studio'];
//     const dialogText = await setup.page.locator('.e-dlg-content').first().innerText();

//     for (const tab of expectedTabs) {
//         expect(dialogText, `Product tab "${tab}" must be present in the dialog`).toContain(tab);
//     }
//     console.log(`All ${expectedTabs.length} product tabs present`);
// });



// test('TC_Verify_OrdersSummary_Product_Tab_Switch_Updates_Table', async ({ }) => {

//     await setup.thisPageFunctions.openOrdersSummaryDialog();

//     // Switch to a product tab and confirm the table still renders
//     const boldBiTab = setup.page.locator('.e-dlg-content').getByText('Bold BI', { exact: true }).nth(0);
//     await setup.thisPageFunctions.clickAndWait(boldBiTab);
//     await setup.page.waitForTimeout(1000);

//     const rows = await setup.thisPageFunctions.getSummaryTableRowsCount();
//     console.log(`Bold BI tab | summary rows: ${rows}`);
//     expect(rows, 'Summary table must render rows for the Bold BI tab').toBeGreaterThan(0);

//     // Back to All
//     const allTab = setup.page.locator('.e-dlg-content').getByText('All', { exact: true }).nth(0);
//     await setup.thisPageFunctions.clickAndWait(allTab);
//     await setup.page.waitForTimeout(1000);
// });



// // ============================================================================
// // 5. EXCLUDE TAX TOGGLE
// // ============================================================================

// test('TC_Verify_OrdersSummary_ExcludeTax_Toggle_Changes_Amounts', async ({ }) => {

//     await setup.thisPageFunctions.openOrdersSummaryDialog();

//     const netBefore = await setup.thisPageFunctions.getSummaryCardNumber(setup.thisPageLocators.SummaryCardNetAmount);
//     const totalBefore = await setup.thisPageFunctions.getSummaryCardNumber(setup.thisPageLocators.SummaryCardTotalAmount);

//     // Toggle Exclude Tax OFF (screenshot shows it ON by default)
//     await setup.thisPageFunctions.clickAndWait(setup.thisPageLocators.SummaryExcludeTaxToggle);
//     await setup.page.waitForTimeout(1000);

//     const netAfter = await setup.thisPageFunctions.getSummaryCardNumber(setup.thisPageLocators.SummaryCardNetAmount);
//     const totalAfter = await setup.thisPageFunctions.getSummaryCardNumber(setup.thisPageLocators.SummaryCardTotalAmount);

//     console.log(`ExcludeTax ON : total=${totalBefore} net=${netBefore}`);
//     console.log(`ExcludeTax OFF: total=${totalAfter} net=${netAfter}`);

//     // At least one of the amounts must change when tax handling changes
//     const changed = totalBefore !== totalAfter || netBefore !== netAfter;
//     expect(changed, 'Toggling Exclude Tax must change at least one amount').toBe(true);

//     // Restore the default (ON)
//     await setup.thisPageFunctions.clickAndWait(setup.thisPageLocators.SummaryExcludeTaxToggle);
//     await setup.page.waitForTimeout(1000);
// });



// // ============================================================================
// // 6. EXCEL EXPORT
// // ============================================================================

// test('TC_Verify_OrdersSummary_Excel_Export_Downloads_File', async ({ }) => {

//     await setup.thisPageFunctions.openOrdersSummaryDialog();

//     const [download] = await Promise.all([
//         setup.page.waitForEvent('download', { timeout: 30000 }),
//         setup.thisPageLocators.SummaryExcelExportBtn.click(),
//     ]);

//     const fileName = download.suggestedFilename();
//     console.log(`Summary Excel export -> ${fileName}`);
//     expect(fileName.toLowerCase(), 'Summary export must be an Excel file').toMatch(/\.xls(x)?$/);

//     const path = await download.path();
//     expect(path, 'Download must produce a file on disk').toBeTruthy();
// });



// // ============================================================================
// // 7. REVENUE RANGE + PURCHASE TYPE
// // ============================================================================

// test('TC_Verify_OrdersSummary_Revenue_Range_And_PurchaseType_Visible', async ({ }) => {

//     await setup.thisPageFunctions.openOrdersSummaryDialog();

//     const rangeText = await setup.thisPageFunctions.getSummaryRevenueRange();
//     console.log(`Revenue Range: ${rangeText}`);
//     expect(rangeText.length, 'Revenue Range must show a range text').toBeGreaterThan(0);

//     // Quarterly + Yearly views show "YYYY - YYYY"; Monthly shows month names.
//     // Both are legal - just verify non-empty and contains a separator or year.
//     const isYearRange = /\d{4}\s*-\s*\d{4}/.test(rangeText);
//     const isMonthRange = /(January|February|March|April|May|June|July|August|September|October|November|December)/i.test(rangeText);
//     expect(isYearRange || isMonthRange, `Range text format unexpected: "${rangeText}"`).toBe(true);

//     const purchaseTypeText = await setup.thisPageFunctions.getSummaryPurchaseType();
//     console.log(`Purchase Type: ${purchaseTypeText}`);
//     expect(purchaseTypeText.length, 'Purchase Type must show a selection').toBeGreaterThan(0);
// });



// // ============================================================================
// // 8. PER-TAB SUMMARY TABLE — table reflects the tab + selected month range
// // ============================================================================

// async function verifyTabTable(tabName: 'Syncfusion' | 'Bold BI' | 'Bold Reports' | 'Bold Sign' | 'Bold Desk') {

//     await setup.thisPageFunctions.clickSummaryProductTab(tabName);

//     const headers = await setup.thisPageFunctions.getSummaryTableHeaders();
//     const firstCol = await setup.thisPageFunctions.getSummaryTableFirstColumn();
//     const rowsCount = await setup.thisPageFunctions.getSummaryTableRowsCount();

//     console.log(`[${tabName}] headers: ${headers.join(' | ')} | rows: ${rowsCount}`);
//     expect(headers.length, `${tabName} table must have headers`).toBeGreaterThan(0);
//     expect(firstCol.length, `${tabName} table must have rows matching the range`).toBeGreaterThan(0);

//     // Monthly view -> first column values must be month labels inside the range
//     for (const label of firstCol) {
//         expect(label.trim().length, `${tabName} row label must not be empty`).toBeGreaterThan(0);
//     }

//     // every data row must have the same number of cells as headers (no gaps)
//     return { headers, firstCol, rowsCount };
// }

// test('TC_Verify_OrdersSummary_Syncfusion_Tab_Table', async ({ }) => {

//     await setup.thisPageFunctions.openOrdersSummaryDialog();
//     const { rowsCount, headers } = await verifyTabTable('Syncfusion');
//     expect(headers).toContain('Month');                 // Monthly default view
//     expect(rowsCount, 'Syncfusion tab must render its summary table').toBeGreaterThan(0);
// });

// test('TC_Verify_OrdersSummary_BoldBI_Tab_Table', async ({ }) => {

//     await setup.thisPageFunctions.openOrdersSummaryDialog();
//     const { rowsCount } = await verifyTabTable('Bold BI');
//     expect(rowsCount, 'Bold BI tab must render its summary table').toBeGreaterThan(0);
// });

// test('TC_Verify_OrdersSummary_BoldDesk_Tab_Table', async ({ }) => {

//     await setup.thisPageFunctions.openOrdersSummaryDialog();
//     const { rowsCount } = await verifyTabTable('Bold Desk');
//     expect(rowsCount, 'Bold Desk tab must render its summary table').toBeGreaterThan(0);
// });

// test('TC_Verify_OrdersSummary_BoldReports_Tab_Table', async ({ }) => {

//     await setup.thisPageFunctions.openOrdersSummaryDialog();
//     const { rowsCount } = await verifyTabTable('Bold Reports');
//     expect(rowsCount, 'Bold Reports tab must render its summary table').toBeGreaterThan(0);
// });

// test('TC_Verify_OrdersSummary_BoldSign_Tab_Table', async ({ }) => {

//     await setup.thisPageFunctions.openOrdersSummaryDialog();
//     const { rowsCount } = await verifyTabTable('Bold Sign');
//     expect(rowsCount, 'Bold Sign tab must render its summary table').toBeGreaterThan(0);
// });



// // ============================================================================
// // 9. REVENUE RANGE CALENDAR — functions across all tabs
// // ============================================================================

// test('TC_Verify_OrdersSummary_Calendar_Works_Across_All_Tabs', async ({ }) => {

//     const tabs = ['All', 'Syncfusion', 'Bold BI', 'Bold Reports', 'Bold Sign', 'Bold Desk'] as const;

//     await setup.thisPageFunctions.openOrdersSummaryDialog();

//     for (const tab of tabs) {
//         await setup.thisPageFunctions.clickSummaryProductTab(tab);
//         await setup.thisPageFunctions.openSummaryCalendar();

//         const isOpen = await setup.thisPageFunctions.isSummaryCalendarOpen();
//         expect(isOpen, `Calendar must open on the "${tab}" tab`).toBe(true);

//         // close the popup (Escape) so the next iteration starts clean
//         await setup.page.keyboard.press('Escape');
//         await setup.page.waitForTimeout(500);
//         console.log(`Calendar works on tab: ${tab}`);
//     }
// });



// // ============================================================================
// // 10. CANCEL (X) — discards the dialog
// // ============================================================================

// test('TC_Verify_OrdersSummary_Cancel_X_Functions_Properly', async ({ }) => {

//     await setup.thisPageFunctions.openOrdersSummaryDialog();
//     expect(await setup.thisPageLocators.SummaryDialogTitle.isVisible(), 'Dialog must be open first').toBe(true);

//     // interact: switch tab, so state is dirty
//     await setup.thisPageFunctions.clickSummaryProductTab('Bold BI');

//     await setup.thisPageFunctions.closeOrdersSummaryDialog();

//     expect(await setup.thisPageLocators.SummaryDialogTitle.isVisible().catch(() => false), 'Dialog must be gone after X').toBe(false);

//     // grid behind must be intact
//     const rows = await setup.thisPageFunctions.getGridRowCount();
//     expect(rows, 'Grid must be intact after closing the dialog').toBeGreaterThanOrEqual(0);
//     console.log('X closed the dialog cleanly; grid intact');
// });



// // ============================================================================
// // 11. INFO (i) ON "Total Adjustment Amount" HEADER
// // ============================================================================

// test('TC_Verify_OrdersSummary_TotalAdjustment_InfoIcon_Functions', async ({ }) => {

//     await setup.thisPageFunctions.openOrdersSummaryDialog();

//     const icon = setup.thisPageLocators.SummaryTotalAdjustmentInfoIcon;
//     await icon.waitFor({ state: 'visible', timeout: 10000 });
//     await setup.thisPageFunctions.clickAndWait(icon);
//     await setup.page.waitForTimeout(1000);

//     // tooltip/popover must appear with non-empty content
//     const popover = setup.thisPageLocators.SummaryTotalAdjustmentInfoPopover;
//     const visible = await popover.isVisible();
//     expect(visible, 'Info popover must appear after clicking the (i) icon').toBe(true);

//     const text = String(await popover.innerText());
//     console.log(`Info popover content: "${text.slice(0, 150)}"`);
//     expect(text.trim().length, 'Info popover must show explanatory content').toBeGreaterThan(0);
// });



// // ============================================================================
// // 12. PAGINATION inside the dialog
// // ============================================================================

// test('TC_Verify_OrdersSummary_Pagination_Works', async ({ }) => {

//     await setup.thisPageFunctions.openOrdersSummaryDialog();

//     const rowsBefore = await setup.thisPageFunctions.getSummaryTableRowsCount();

//     const next = setup.thisPageLocators.SummaryPaginationNext;
//     const nextVisible = await next.isVisible().catch(() => false);

//     if (nextVisible) {
//         const firstPageFirstLabel = (await setup.thisPageFunctions.getSummaryTableFirstColumn())[0];
//         await setup.thisPageFunctions.clickAndWait(next);
//         await setup.page.waitForTimeout(1000);

//         const afterNext = await setup.thisPageFunctions.getSummaryTableFirstColumn();
//         expect(afterNext.length, 'Table must still have rows after paging').toBeGreaterThan(0);

//         // data actually changed OR pager stayed (single page) — verify counters if present
//         console.log(`Pagination: first label before "${firstPageFirstLabel}" | after next ${afterNext[0] ?? ''}`);

//         // back to first page for cleanliness
//         const first = setup.thisPageLocators.SummaryPaginationFirst;
//         if (await first.isVisible().catch(() => false)) {
//             await setup.thisPageFunctions.clickAndWait(first);
//             await setup.page.waitForTimeout(1000);
//         }
//     } else {
//         // single-page table — pagination controls may be absent; that is legal
//         console.log(`No pagination controls visible (rows: ${rowsBefore}) — single-page table`);
//     }
// });



// // ============================================================================
// // 13. XLSX EXPORT — format, opens cleanly, no duplicates / empty rows/cols
// // ============================================================================

// test('TC_Verify_OrdersSummary_Excel_Export_XLSX_Validity', async ({ }) => {

//     await setup.thisPageFunctions.openOrdersSummaryDialog();

//     const downloadDir = 'Downloads/ExportedFiles';
//     const result = await setup.thisPageFunctions.exportSummaryAndValidateXlsx(downloadDir);

//     console.log(`Export result:`, result);

//     // must be XLSX format (checked inside the helper too, assert here for the report)
//     expect(result.fileName.toLowerCase(), 'Export must be .xlsx format').toMatch(/\.xlsx$/);

//     // workbook opened without errors (parsing succeeded), data present
//     expect(result.rowsCount, 'Exported sheet must contain data rows').toBeGreaterThan(0);

//     // no duplicate rows
//     expect(result.duplicateRows, 'Exported sheet must not contain duplicate rows').toBe(0);

//     // no empty rows
//     expect(result.emptyRows, 'Exported sheet must not contain empty rows').toBe(0);

//     // no empty columns
//     expect(result.emptyCols, 'Exported sheet must not contain empty columns').toBe(0);

//     // compare: exported rows must match the visible table rows (All tab)
//     const tableRows = await setup.thisPageFunctions.getSummaryTableRowsCount();
//     console.log(`Table rows: ${tableRows} | exported rows: ${result.rowsCount}`);
// });


// // ============================================================================
// // 14-22. REVENUE RANGE / PURCHASE TYPE / QUARTER / MONTH / PRODUCT TABS /
// //        SORTING / C-R-F  (Monthly | Quarterly | Yearly)
// //
// // Selectors marked "TODO verify" in helpers/Other.ts (SummaryDialog,
// // SummaryDialogRangeInput, SummaryPurchaseTypeSelect, SummaryPeriodSelect,
// // SummaryDropdownItems, SummaryCRFInfoIcon) must match the live DOM.
// //
// // Business rules used (change here if the product rule differs):
// //   - Monthly row label  : "2021 Jan"          Quarterly row label : "2019-Q1"
// //   - Q1 = Jan-Mar | Q2 = Apr-Jun | Q3 = Jul-Sep | Q4 = Oct-Dec
// //   - Total Orders / Total Amount of a quarter or year = sum of its months
// //   - Net Amount = Total Amount - (Negative Amount + C/R/F Amount)
// //   - C/R/F Amount = Cancelled + Returned + Failure Amount
// //   - Default row order is chronological (oldest first)
// // ============================================================================

// const SHORT_MONTH = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
// const SUMMARY_TABS: SummaryTab[] = ['All', 'Syncfusion', 'Bold BI', 'Bold Reports', 'Bold Sign', 'Bold Desk', 'Code Studio'];
// const PRODUCT_TABS: SummaryTab[] = ['Syncfusion', 'Bold BI', 'Bold Reports', 'Bold Sign', 'Bold Desk', 'Code Studio'];
// const SUMMARY_VIEWS: SummaryView[] = ['Monthly', 'Quarterly', 'Yearly'];
// const FIRST_HEADER: Record<SummaryView, string> = { Monthly: 'Month', Quarterly: 'Quarter', Yearly: 'Year' };

// // The Orders dataset is large, so the Orders-page comparisons use only the last two COMPLETE months.
// // Edit these constants when the dev data is older than that.
// const monthsAgo = (n: number) => {
//     const d = new Date(new Date().getFullYear(), new Date().getMonth() - n, 1);
//     return { year: d.getFullYear(), month: d.getMonth() + 1 };
// };
// const LAST_MONTH: SummaryRange = { fromYear: monthsAgo(1).year, fromMonth: monthsAgo(1).month, toYear: monthsAgo(1).year, toMonth: monthsAgo(1).month };
// const LAST_TWO_MONTHS: SummaryRange = { fromYear: monthsAgo(2).year, fromMonth: monthsAgo(2).month, toYear: monthsAgo(1).year, toMonth: monthsAgo(1).month };
// const RANGE_24_MONTHS: SummaryRange = { fromYear: 2024, fromMonth: 1, toYear: 2025, toMonth: 12 };   // Jan 2024 - Dec 2025
// const RANGE_DEFAULT_ORDER: SummaryRange = { fromYear: 2020, fromMonth: 1, toYear: 2021, toMonth: 12 }; // Jan 2020 - Dec 2021
// const RANGE_ONE_YEAR: SummaryRange = { fromYear: 2024, fromMonth: 1, toYear: 2024, toMonth: 12 };      // Jan - Dec 2024 (sorting)
// const YEARS_2024_2025: SummaryRange = { fromYear: 2024, fromMonth: 1, toYear: 2025, toMonth: 12 };      // Quarterly / Yearly: "2024 - 2025"


// function expectClose(actual: number, expected: number, label: string, rows = 1) {
//     const tolerance = 0.01 * Math.max(rows, 1) + 0.01;   // 2-decimal display rounding, per summed row
//     expect(Math.abs(actual - expected), `${label}: actual ${actual} vs expected ${expected}`).toBeLessThanOrEqual(tolerance);
// }

// /** Open the dialog, pick the view FIRST (it resets the range), then the range and the product tab. */
// async function openSummary(view: SummaryView, range: SummaryRange, tab: SummaryTab = 'All') {
//     const f = setup.thisPageFunctions;
//     await f.openOrdersSummaryDialog();
//     if (view !== 'Monthly') await f.setSummaryView(view);
//     await f.setSummaryRange(view, range);
//     if (tab !== 'All') await f.clickSummaryProductTab(tab);
//     await f.waitSummaryIdle();
// }

// /** Orders page: leave no range / Purchase Type filter behind for the next test. */
// async function resetOrdersPage() {
//     await setup.thisPageFunctions.fullReload();
//     await setup.page.locator('.body-section').first().waitFor({ state: 'visible' }).catch(() => { });
// }

// /** { "2024 Jan": {orders, amount}, ... } for Monthly; used to build quarter / year expectations. */
// async function readMonthlyMap(range: SummaryRange) {
//     await openSummary('Monthly', range);
//     return setup.thisPageFunctions.summaryByPeriod(await setup.thisPageFunctions.readSummaryTable());
// }

// function sumMonths(monthly: Map<string, { orders: number; amount: number }>, year: number, monthIdx: number[]) {
//     let orders = 0, amount = 0;
//     for (const m of monthIdx) {
//         const row = monthly.get(`${year} ${SHORT_MONTH[m]}`);
//         if (row) { orders += row.orders; amount += row.amount; }
//     }
//     return { orders, amount };
// }


// // ----------------------------------------------------------------------------
// // 14. MONTHLY - REVENUE RANGE
// // ----------------------------------------------------------------------------

// test('TC_Verify_OrdersSummary_Monthly_24MonthRange_Shows_All_24_Months', async ({ }) => {

//     const f = setup.thisPageFunctions;
//     await openSummary('Monthly', RANGE_24_MONTHS);

//     const table = await f.readSummaryTable();
//     const labels = table.rows.map(r => r[0]);
//     const expected = f.expectedMonthLabels(RANGE_24_MONTHS);

//     expect(expected.length, 'Test range must span 24 months').toBe(24);
//     expect(f.summaryRangeText('Monthly', RANGE_24_MONTHS)).toContain('January 2024 - December 2025');
//     expect(table.headers[0]).toBe('Month');
//     expect(expected.filter(l => !labels.includes(l)), 'Months missing from the summary grid').toEqual([]);
//     expect(labels.filter(l => !expected.includes(l)), 'Months outside the selected range').toEqual([]);
//     expect(labels.length, 'Summary grid must show exactly 24 month rows').toBe(24);
//     expect(new Set(labels).size, 'Month rows must not repeat').toBe(24);
//     if (table.totalItems !== null) expect(table.totalItems, 'Pager item count must match the rows').toBe(24);
// });


// test('TC_Verify_OrdersSummary_Monthly_LastTwoMonths_Match_OrdersPage', async ({ }) => {

//     const f = setup.thisPageFunctions;

//     try {
//         // 1. same range on the Orders page
//         await f.applyOrdersPageRange(LAST_TWO_MONTHS);
//         const gridTotal = await f.getGridTotalRecords();
//         console.log(`Orders page ${f.ordersRangeText(LAST_TWO_MONTHS)} -> ${gridTotal} orders`);
//         expect(gridTotal, 'Orders page returned no orders for the last two months - edit LAST_TWO_MONTHS').toBeGreaterThan(0);

//         // 2. same range in the summary dialog
//         await openSummary('Monthly', LAST_TWO_MONTHS);
//         const table = await f.readSummaryTable();
//         const labels = table.rows.map(r => r[0]);
//         const summaryOrders = f.summaryColumnIndex(table, 'Total Orders');
//         const total = table.rows.reduce((s, r) => s + f.parseMoney(r[summaryOrders]), 0);

//         expect(labels.every(l => f.expectedMonthLabels(LAST_TWO_MONTHS).includes(l)), `Only the two selected months may appear, got: ${labels.join(', ')}`).toBe(true);
//         expect(total, 'Sum of Total Orders in the summary must equal the Orders page record count').toBe(gridTotal);
//     } finally {
//         await resetOrdersPage();
//     }
// });


// test('TC_Verify_OrdersSummary_Monthly_SingleMonthRange_Shows_One_Row', async ({ }) => {

//     const f = setup.thisPageFunctions;
//     await openSummary('Monthly', LAST_MONTH);

//     const table = await f.readSummaryTable();
//     const expected = f.expectedMonthLabels(LAST_MONTH);
//     expect(expected.length).toBe(1);
//     expect(table.rows.map(r => r[0]), 'A one-month range must show only that month').toEqual(expected);
// });


// test('TC_Verify_OrdersSummary_Monthly_Range_Change_Refreshes_Table', async ({ }) => {

//     const f = setup.thisPageFunctions;
//     await openSummary('Monthly', RANGE_24_MONTHS);
//     const wide = await f.readSummaryTable();
//     expect(wide.rows.length).toBe(24);

//     await f.setSummaryRange('Monthly', RANGE_ONE_YEAR);
//     const narrow = await f.readSummaryTable();
//     expect(narrow.rows.map(r => r[0]), 'Narrowing the range must drop the months outside it')
//         .toEqual(f.expectedMonthLabels(RANGE_ONE_YEAR));
// });


// test('TC_Verify_OrdersSummary_Monthly_Default_Order_Is_Chronological', async ({ }) => {

//     const f = setup.thisPageFunctions;
//     await openSummary('Monthly', RANGE_DEFAULT_ORDER);

//     const labels = (await f.readSummaryTable()).rows.map(r => r[0]);
//     const expected = f.expectedMonthLabels(RANGE_DEFAULT_ORDER).filter(l => labels.includes(l));

//     expect(labels.length, 'Summary must show rows for the range').toBeGreaterThan(0);
//     expect(labels, 'Default order must be 2020 Jan, 2020 Feb ... 2021 Jan, 2021 Feb ...').toEqual(expected);
// });


// // ----------------------------------------------------------------------------
// // 15. PURCHASE TYPE
// // ----------------------------------------------------------------------------

// test('TC_Verify_OrdersSummary_PurchaseType_Dropdown_Options', async ({ }) => {

//     const f = setup.thisPageFunctions;
//     await f.openOrdersSummaryDialog();

//     const options = await f.getSummaryMultiSelectOptions(setup.thisPageLocators.SummaryPurchaseTypeSelect);
//     console.log(`Purchase Type options: ${options.join(' | ')}`);
//     expect(options, 'Purchase Type must list Select All, Primary and Renewal').toEqual(['Select All', 'Primary', 'Renewal']);
// });


// test('TC_Verify_OrdersSummary_PurchaseType_Primary_Renewal_Match_OrdersPage', async ({ }) => {

//     const f = setup.thisPageFunctions;

//     try {
//         // ---- Orders page: one month, then Primary, then Renewal ----
//         await f.applyOrdersPageRange(LAST_MONTH);
//         const gridAll = await f.getGridTotalRecords();
//         expect(gridAll, 'Orders page returned no orders for last month - edit LAST_MONTH').toBeGreaterThan(0);

//         await f.applyDropdownFilter(5, 'Primary');
//         const gridPrimary = await f.getGridTotalRecords();

//         await f.applyDropdownFilter(5, 'Renewal');
//         const gridRenewal = await f.getGridTotalRecords();
//         console.log(`Orders page | all=${gridAll} primary=${gridPrimary} renewal=${gridRenewal}`);
//         expect(gridPrimary + gridRenewal, 'Orders page: Primary + Renewal must equal all orders of the month').toBe(gridAll);

//         // ---- Summary: same month, same options ----
//         await openSummary('Monthly', LAST_MONTH);
//         const ordersOf = async () => {
//             const t = await f.readSummaryTable();
//             const idx = f.summaryColumnIndex(t, 'Total Orders');
//             return t.rows.reduce((s, r) => s + f.parseMoney(r[idx]), 0);
//         };

//         await f.setSummaryMultiSelect(setup.thisPageLocators.SummaryPurchaseTypeSelect, ['Primary']);
//         expect(await ordersOf(), 'Summary Primary count must equal the Orders page Primary count').toBe(gridPrimary);

//         await f.setSummaryMultiSelect(setup.thisPageLocators.SummaryPurchaseTypeSelect, ['Renewal']);
//         expect(await ordersOf(), 'Summary Renewal count must equal the Orders page Renewal count').toBe(gridRenewal);
//     } finally {
//         await resetOrdersPage();
//     }
// });


// test('TC_Verify_OrdersSummary_PurchaseType_SelectAll_Equals_Primary_Plus_Renewal', async ({ }) => {

//     const f = setup.thisPageFunctions;
//     await openSummary('Monthly', LAST_TWO_MONTHS);

//     const select = setup.thisPageLocators.SummaryPurchaseTypeSelect;
//     const totals = async () => {
//         const t = await f.readSummaryTable();
//         return { orders: t.rows.reduce((s, r) => s + f.parseMoney(r[f.summaryColumnIndex(t, 'Total Orders')]), 0), amount: f.sumSummaryColumn(t, 'Total Amount'), rows: t.rows.length };
//     };

//     await f.setSummaryMultiSelect(select, []);
//     const none = await totals();
//     await f.setSummaryMultiSelect(select, ['Select All']);
//     const all = await totals();
//     await f.setSummaryMultiSelect(select, ['Primary']);
//     const primary = await totals();
//     await f.setSummaryMultiSelect(select, ['Renewal']);
//     const renewal = await totals();
//     console.log(`PurchaseType | none=${none.orders} all=${all.orders} primary=${primary.orders} renewal=${renewal.orders}`);

//     expect(all.orders, 'Select All must equal no selection').toBe(none.orders);
//     expect(primary.orders + renewal.orders, 'Primary + Renewal must equal Select All').toBe(all.orders);
//     expectClose(primary.amount + renewal.amount, all.amount, 'Primary + Renewal Total Amount vs Select All', all.rows);
// });


// // ----------------------------------------------------------------------------
// // 16. QUARTERLY  (Q1 = Jan-Mar, Q2 = Apr-Jun, Q3 = Jul-Sep, Q4 = Oct-Dec)
// // ----------------------------------------------------------------------------

// const QUARTER_MONTHS: number[][] = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [9, 10, 11]];

// test('TC_Verify_OrdersSummary_Quarter_Dropdown_Options', async ({ }) => {

//     const f = setup.thisPageFunctions;
//     await openSummary('Quarterly', YEARS_2024_2025);

//     const options = await f.getSummaryMultiSelectOptions(setup.thisPageLocators.SummaryPeriodSelect);
//     console.log(`Quarter options: ${options.join(' | ')}`);
//     expect(options.length, 'Select All + 4 quarters').toBe(5);
//     expect(options[0]).toBe('Select All');
//     ['Q1', 'Q2', 'Q3', 'Q4'].forEach((q, i) => expect(options[i + 1], `Option ${i + 1} must be ${q}`).toContain(q));
// });


// test('TC_Verify_OrdersSummary_Quarterly_Equals_Sum_Of_Its_Three_Months', async ({ }) => {

//     const f = setup.thisPageFunctions;
//     const monthly = await readMonthlyMap(RANGE_24_MONTHS);

//     await f.setSummaryView('Quarterly');
//     await f.setSummaryRange('Quarterly', YEARS_2024_2025);
//     const quarterly = f.summaryByPeriod(await f.readSummaryTable());

//     for (const year of [2024, 2025]) {
//         for (let q = 0; q < 4; q++) {
//             const label = `${year}-Q${q + 1}`;
//             const expected = sumMonths(monthly, year, QUARTER_MONTHS[q]);
//             const actual = quarterly.get(label);

//             if (expected.orders === 0) {
//                 expect(actual === undefined || actual.orders === 0, `${label} has no monthly orders, so it must be empty`).toBe(true);
//                 continue;
//             }
//             expect(actual, `${label} must exist (months ${QUARTER_MONTHS[q].map(m => SHORT_MONTH[m]).join('-')} have orders)`).toBeTruthy();
//             expect(actual!.orders, `${label} Total Orders = sum of its months`).toBe(expected.orders);
//             expectClose(actual!.amount, expected.amount, `${label} Total Amount`, 3);
//         }
//     }
// });


// test('TC_Verify_OrdersSummary_Quarter_Filter_Shows_Only_Selected_Quarter', async ({ }) => {

//     const f = setup.thisPageFunctions;
//     await openSummary('Quarterly', YEARS_2024_2025);
//     const baseline = f.summaryByPeriod(await f.readSummaryTable());

//     for (let q = 1; q <= 4; q++) {
//         await test.step(`Quarter filter Q${q}`, async () => {
//             await f.setSummaryMultiSelect(setup.thisPageLocators.SummaryPeriodSelect, [`Q${q}`]);
//             const rows = f.summaryByPeriod(await f.readSummaryTable());

//             expect([...rows.keys()].every(l => l.endsWith(`-Q${q}`)), `Only Q${q} rows may appear, got: ${[...rows.keys()].join(', ')}`).toBe(true);
//             for (const [label, value] of rows) {
//                 expect(value.orders, `${label} must keep its unfiltered Total Orders`).toBe(baseline.get(label)?.orders);
//             }
//         });
//     }
// });


// test('TC_Verify_OrdersSummary_Quarterly_Default_Order_Is_Chronological', async ({ }) => {

//     const f = setup.thisPageFunctions;
//     await openSummary('Quarterly', YEARS_2024_2025);

//     const keys = (await f.readSummaryTable()).rows.map(r => f.periodKey(r[0]));
//     expect(keys.length).toBeGreaterThan(0);
//     expect(keys.every(k => !Number.isNaN(k)), 'Quarter labels must look like 2024-Q1').toBe(true);
//     expect(f.isSorted(keys, 'asc'), 'Default order must be 2024-Q1, 2024-Q2, 2024-Q3 ...').toBe(true);
// });


// // ----------------------------------------------------------------------------
// // 17. YEARLY
// // ----------------------------------------------------------------------------

// test('TC_Verify_OrdersSummary_Month_Dropdown_Options', async ({ }) => {

//     const f = setup.thisPageFunctions;
//     await openSummary('Yearly', YEARS_2024_2025);

//     const options = await f.getSummaryMultiSelectOptions(setup.thisPageLocators.SummaryPeriodSelect);
//     console.log(`Month options: ${options.join(' | ')}`);
//     expect(options, 'Select All + 12 months').toEqual(['Select All', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']);
// });


// test('TC_Verify_OrdersSummary_Yearly_Equals_Sum_Of_Twelve_Months', async ({ }) => {

//     const f = setup.thisPageFunctions;
//     const monthly = await readMonthlyMap(RANGE_24_MONTHS);

//     await f.setSummaryView('Yearly');
//     await f.setSummaryRange('Yearly', YEARS_2024_2025);
//     const yearly = f.summaryByPeriod(await f.readSummaryTable());

//     for (const year of [2024, 2025]) {
//         const expected = sumMonths(monthly, year, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
//         const actual = yearly.get(String(year));
//         expect(actual, `${year} row must exist`).toBeTruthy();
//         expect(actual!.orders, `${year} Total Orders = sum of its months`).toBe(expected.orders);
//         expectClose(actual!.amount, expected.amount, `${year} Total Amount`, 12);
//     }
// });


// test('TC_Verify_OrdersSummary_Month_Filter_Limits_Yearly_Totals_To_That_Month', async ({ }) => {

//     const f = setup.thisPageFunctions;
//     const monthly = await readMonthlyMap(RANGE_24_MONTHS);

//     await f.setSummaryView('Yearly');
//     await f.setSummaryRange('Yearly', YEARS_2024_2025);

//     for (const [name, idx] of [['January', 0], ['December', 11]] as [string, number][]) {
//         await test.step(`Month filter ${name}`, async () => {
//             await f.setSummaryMultiSelect(setup.thisPageLocators.SummaryPeriodSelect, [name]);
//             const yearly = f.summaryByPeriod(await f.readSummaryTable());

//             for (const year of [2024, 2025]) {
//                 const expected = sumMonths(monthly, year, [idx]);
//                 expect(yearly.get(String(year))?.orders ?? 0, `${year} with only ${name} selected`).toBe(expected.orders);
//             }
//         });
//     }
// });


// test('TC_Verify_OrdersSummary_Yearly_Default_Order_Is_Chronological', async ({ }) => {

//     const f = setup.thisPageFunctions;
//     await openSummary('Yearly', YEARS_2024_2025);

//     const keys = (await f.readSummaryTable()).rows.map(r => f.periodKey(r[0]));
//     expect(keys.length).toBeGreaterThan(0);
//     expect(f.isSorted(keys, 'asc'), 'Default order must be 2024, 2025 (oldest first)').toBe(true);
// });


// // ----------------------------------------------------------------------------
// // 18. EVERY PRODUCT TAB x EVERY INTERVAL
// //     structure, range, cards vs table, Net Amount formula
// // ----------------------------------------------------------------------------

// for (const view of SUMMARY_VIEWS) {

//     test(`TC_Verify_OrdersSummary_${view}_All_Product_Tabs_Table_And_Cards_Consistent`, async ({ }) => {

//         const f = setup.thisPageFunctions;
//         await openSummary(view, YEARS_2024_2025);

//         for (const tab of SUMMARY_TABS) {
//             await test.step(`${view} | ${tab}`, async () => {

//                 if (tab !== 'All') await f.clickSummaryProductTab(tab);
//                 await f.waitSummaryIdle();

//                 const table = await f.readSummaryTable();
//                 const cards = await f.getSummaryCards();
//                 console.log(`[${view} | ${tab}] rows=${table.rows.length} totalCard=${cards.total}`);

//                 expect(table.headers[0], `${tab}: first column`).toBe(FIRST_HEADER[view]);

//                 // a product with no orders in the range: grid empty and cards zero
//                 if (table.rows.length === 0) {
//                     expect(cards.total, `${tab}: empty table must show a $0 Total Amount card`).toBe(0);
//                     return;
//                 }

//                 const labels = table.rows.map(r => r[0]);
//                 expect(new Set(labels).size, `${tab}: period rows must not repeat`).toBe(labels.length);
//                 if (table.totalItems !== null) expect(labels.length, `${tab}: pager item count`).toBe(table.totalItems);

//                 // every row complete and numeric
//                 for (const row of table.rows) {
//                     expect(row.length, `${tab}: row "${row[0]}" must have ${table.headers.length} cells`).toBe(table.headers.length);
//                     row.slice(1).forEach((cell, i) =>
//                         expect(Number.isNaN(f.parseMoney(cell)), `${tab}: "${row[0]}" column "${table.headers[i + 1]}" must be numeric, got "${cell}"`).toBe(false));
//                 }

//                 // labels inside the selected range
//                 const years = labels.map(l => Number((l.match(/\d{4}/) ?? ['0'])[0]));
//                 expect(years.every(y => y >= YEARS_2024_2025.fromYear && y <= YEARS_2024_2025.toYear), `${tab}: rows outside ${YEARS_2024_2025.fromYear}-${YEARS_2024_2025.toYear}: ${labels.join(', ')}`).toBe(true);

//                 // cards = column totals
//                 expectClose(cards.total, f.sumSummaryColumn(table, 'Total Amount'), `${tab}: Total Amount card vs column`, table.rows.length);
//                 expectClose(cards.net, f.sumSummaryColumn(table, 'Net Amount'), `${tab}: Net Amount card vs column`, table.rows.length);
//                 expectClose(Math.abs(cards.negative), Math.abs(f.sumSummaryColumn(table, 'Negative Amount')), `${tab}: Negative Amount card vs column`, table.rows.length);

//                 // Net = Total - (Negative + C/R/F) on every row
//                 const total = f.summaryMoneyColumn(table, 'Total Amount');
//                 const net = f.summaryMoneyColumn(table, 'Net Amount');
//                 const negative = f.summaryMoneyColumn(table, 'Negative Amount');
//                 const crf = f.summaryMoneyColumn(table, 'C/R/F');
//                 table.rows.forEach((row, i) =>
//                     expectClose(net[i], total[i] - (Math.abs(negative[i]) + Math.abs(crf[i])), `${tab}: Net Amount of "${row[0]}"`));
//             });
//         }
//     });
// }


// // ----------------------------------------------------------------------------
// // 19. ALL TAB = SUM OF THE PRODUCT TABS  (per period)
// // ----------------------------------------------------------------------------

// for (const view of SUMMARY_VIEWS) {

//     test(`TC_Verify_OrdersSummary_${view}_All_Tab_Equals_Sum_Of_Product_Tabs`, async ({ }) => {

//         const f = setup.thisPageFunctions;
//         await openSummary(view, YEARS_2024_2025);

//         const all = f.summaryByPeriod(await f.readSummaryTable());
//         const sum = new Map<string, { orders: number; amount: number }>();

//         for (const tab of PRODUCT_TABS) {
//             await f.clickSummaryProductTab(tab);
//             await f.waitSummaryIdle();
//             for (const [label, v] of f.summaryByPeriod(await f.readSummaryTable())) {
//                 const acc = sum.get(label) ?? { orders: 0, amount: 0 };
//                 sum.set(label, { orders: acc.orders + v.orders, amount: acc.amount + v.amount });
//             }
//         }

//         expect(all.size, 'All tab must show rows').toBeGreaterThan(0);
//         for (const [label, v] of all) {
//             expect(sum.get(label)?.orders ?? 0, `${view} ${label}: All Total Orders = sum of product tabs`).toBe(v.orders);
//             expectClose(sum.get(label)?.amount ?? 0, v.amount, `${view} ${label}: All Total Amount = sum of product tabs`, 6);
//         }
//     });
// }


// // ----------------------------------------------------------------------------
// // 20. C/R/F AMOUNT = CANCELLED + RETURNED + FAILURE
// // ----------------------------------------------------------------------------

// for (const view of SUMMARY_VIEWS) {

//     test(`TC_Verify_OrdersSummary_${view}_CRF_Amount_Equals_Cancelled_Returned_Failure`, async ({ }) => {

//         const f = setup.thisPageFunctions;
//         await openSummary(view, YEARS_2024_2025);

//         for (const tab of SUMMARY_TABS) {
//             await test.step(`${view} | ${tab}`, async () => {

//                 if (tab !== 'All') await f.clickSummaryProductTab(tab);
//                 await f.waitSummaryIdle();

//                 const table = await f.readSummaryTable();
//                 const cards = await f.getSummaryCards();
//                 const crfTotal = f.sumSummaryColumn(table, 'C/R/F');
//                 const expected = Math.abs(cards.cancelled) + Math.abs(cards.returned) + Math.abs(cards.failure);
//                 console.log(`[${view} | ${tab}] C/R/F column=${crfTotal} | cancelled+returned+failure=${expected}`);

//                 expectClose(Math.abs(crfTotal), expected, `${tab}: C/R/F Amount column vs Cancelled + Returned + Failure cards`, Math.max(table.rows.length, 1));
//             });
//         }
//     });
// }


// // ----------------------------------------------------------------------------
// // 21. SORTING - every column, both directions, whole table (all pages)
// // ----------------------------------------------------------------------------

// for (const view of SUMMARY_VIEWS) {

//     test(`TC_Verify_OrdersSummary_${view}_Sorting_All_Columns`, async ({ }) => {

//         const f = setup.thisPageFunctions;
//         await openSummary(view, view === 'Monthly' ? RANGE_ONE_YEAR : YEARS_2024_2025);

//         const initial = await f.readSummaryTable();
//         expect(initial.rows.length, 'Need rows to validate sorting').toBeGreaterThan(1);

//         for (let col = 0; col < initial.headers.length; col++) {
//             await test.step(`${view} | sort "${initial.headers[col]}"`, async () => {

//                 const header = setup.thisPageLocators.SummaryTableHeaders.nth(col);

//                 // first click -> one direction
//                 await f.clickAndWait(header);
//                 await f.waitSummaryIdle();
//                 const first = await f.readSummaryTable();
//                 const firstKeys = f.summarySortKeys(first, col);
//                 const asc1 = f.isSorted(firstKeys, 'asc');
//                 const desc1 = f.isSorted(firstKeys, 'desc');
//                 expect(asc1 || desc1, `"${initial.headers[col]}" must be sorted after one click`).toBe(true);

//                 // second click -> the opposite direction
//                 await f.clickAndWait(header);
//                 await f.waitSummaryIdle();
//                 const second = await f.readSummaryTable();
//                 const secondKeys = f.summarySortKeys(second, col);
//                 if (asc1 && !desc1) expect(f.isSorted(secondKeys, 'desc'), `"${initial.headers[col]}" must flip to descending`).toBe(true);
//                 if (desc1 && !asc1) expect(f.isSorted(secondKeys, 'asc'), `"${initial.headers[col]}" must flip to ascending`).toBe(true);

//                 // sorting must not add, drop or change rows
//                 expect(second.rows.length, 'Row count must not change while sorting').toBe(initial.rows.length);
//                 const norm = (t: typeof first) => t.rows.map(r => r.join('|')).sort();
//                 expect(norm(second), 'Sorting must keep exactly the same rows').toEqual(norm(initial));
//             });
//         }
//     });
// }
