import { test, expect } from '@playwright/test';
import { defaultBrowser } from '../helpers/GlobalSetup';
import { site } from '../Utils/weblink';
import { OrdersListDb } from '../../../../../../IntraBase/DevIntraBase/Orders/Orders/DBFunctions';
import { DbConnectionManager } from '../../../../../../IntraBase/Connection/DbConnectionManager';

let setup: Awaited<ReturnType<typeof defaultBrowser>>;

/**
 * DatabaseValidation.spec.ts
 * ----------------------------------------------------------------------------
 * TC_Verify_Orders_Database_Data_migrated_to_Site
 *
 * 1. Read the "Ordered On" range the Orders page is showing and ask the DEV
 *    database (OrdersListDb) for exactly that window, with the same defaults
 *    the page uses (test orders excluded, prior cancelled/returned included).
 * 2. Read the site grid (every page).
 * 3. Match each DB row to its site row by Order ID (+ amounts, because an order
 *    can appear twice: its own row and a prior-month cancelled/returned row)
 *    and compare every column that the grid displays.
 *
 * Grid columns (1-based):
 *   1 Order ID            2 Amount               3 Payment Received
 *   4 Amount Without Tax  5 Cancelled/Returned Amount   6 Order Status
 *   7 Payment Interval    8 Product Type        9 Order Type
 *  10 Order On (EST)     11 Cancelled/Returned On (EST) 12 Customer ID
 *  13 Customer Name "Name (email)"   14 Company   15 Known Company
 *  16 Shipping Country   17 License Type        18 Is Renewal Order
 *
 * DB columns with no grid column (Revenue/Net/Negative/Cancelled/Returned/
 * Failure amounts, Fortune rank, KCId) are not shown on the page and are not
 * compared here.
 */

/** Product rebrand: the DB still returns "Code Studio", the site shows "BoldCreate". */
const SITE_LABEL_ALIAS: Record<string, string> = {
    'Code Studio': 'BoldCreate',
    'Code Studio (CS)': 'BoldCreate (CS)',
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const norm = (value: unknown): string => String(value ?? '').replace(/\s+/g, ' ').trim();

const round2 = (value: number): number => Math.round(value * 100) / 100;

/** "$1,199.00" -> 1199, "($5940.00)" -> -5940 */
const parseMoney = (text: string): number => {
    const negative = /^\s*\(/.test(text) || /^\s*-/.test(text);
    const amount = Number(text.replace(/[^0-9.]/g, ''));
    return negative ? -amount : amount;
};

/**
 * DB datetime -> "Dec 08, 2026, 01:32 PM".
 * mssql returns the stored wall-clock time in the UTC fields, and the grid shows
 * that same stored time (labelled EST), so the UTC getters are the right ones.
 */
const formatSiteDate = (value: Date | null | undefined): string => {
    if (!value) return '-';
    const hours = value.getUTCHours();
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${MONTHS[value.getUTCMonth()]} ${pad(value.getUTCDate())}, ${value.getUTCFullYear()}, `
        + `${pad(hours % 12 || 12)}:${pad(value.getUTCMinutes())} ${hours < 12 ? 'AM' : 'PM'}`;
};

const siteLabel = (dbValue: string): string => SITE_LABEL_ALIAS[dbValue] ?? dbValue;

/** "12/7/2026 - 12/9/2026" -> [start of first day, end of last day] */
const parseOrderedOnRange = (rangeText: string): { start: Date; end: Date } => {
    const parts = rangeText.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/g);
    if (!parts || parts.length < 2) {
        throw new Error(`Cannot read the Ordered On range from "${rangeText}"`);
    }
    const [m1, d1, y1] = parts[0].split('/').map(Number);
    const [m2, d2, y2] = parts[1].split('/').map(Number);
    return {
        start: new Date(y1, m1 - 1, d1, 0, 0, 0),
        end: new Date(y2, m2 - 1, d2, 23, 59, 59),
    };
};

/** Walk every page of the grid and return each row as an array of cell texts. */
async function readSiteGrid(): Promise<string[][]> {
    const siteRows: string[][] = [];
    const total = Number(String(await setup.page.locator('#record-total').first().innerText()).replace(/[^0-9]/g, ''));
    const pages = Math.ceil(total / 50);

    for (let pageNo = 1; pageNo <= pages; pageNo++) {
        const rows = setup.page.locator('//*[@id="gridcollection_content_table"]/tbody/tr');
        const rowCount = await rows.count();

        for (let r = 0; r < rowCount; r++) {
            const cells = await rows.nth(r).locator('td').allInnerTexts();
            siteRows.push(cells.map(norm));
        }

        if (pageNo < pages) {
            await setup.paginationLocators.goToNextPageBtn.click();
            await setup.thisPageFunctions.waitForProcessing();
        }
    }

    return siteRows;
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
    await DbConnectionManager.closeAllConnections();
    await setup.page.close();
    await setup.browser.close();
});

test('TC_Verify_Orders_Database_Data_migrated_to_Site', async () => {

    test.setTimeout(3000000);   // full-dataset walk takes a while


    const currentDate = new Date();
    const START_DATE = new Date(currentDate);
    START_DATE.setDate(START_DATE.getDate() - 2);

    // ------------------------------------------------------------------
    // DB SIDE — same window and defaults as the page
    // ------------------------------------------------------------------
    const { start, end } = parseOrderedOnRange(await setup.thisPageFunctions.getOrderedOnRange());

    const data = await OrdersListDb.getOrdersList({
        startDate: START_DATE,
        endDate: currentDate,
        includeTestOrders: 'No',
        isExcludeTax: true,
        includeCancelledReturnedOrders: 'Yes',
    });

    console.log(`DB rows fetched: ${data.length}`);
    expect(data.length, 'Database must return order rows for the selected range').toBeGreaterThan(0);

    const customerIds = data.map(x => Number(x.CustomerId));
    const customerNames = data.map(x => norm(x.CustomerName));
    const customerEmails = data.map(x => norm(x.CustomerEmail));
    const companies = data.map(x => norm(x.Company));
    const kcNames = data.map(x => norm(x.KCName));
    const shipToCountries = data.map(x => norm(x.ShipToCountry));
    const orderNumbers = data.map(x => norm(x.OrderNumber));
    const orderAmounts = data.map(x => Number(x.OrderAmount ?? 0));
    const amountsWithoutTax = data.map(x => Number(x.AmountWithoutTax ?? 0));
    const orderStatuses = data.map(x => norm(x.OrderStatus));
    const orderDates = data.map(x => x.OrderDate);
    const paymentIntervals = data.map(x => norm(x.PaymentInterval));
    const productTypes = data.map(x => norm(x.ProductType));
    const orderTypes = data.map(x => norm(x.OrderType));
    const licenseTypes = data.map(x => norm(x.LicenseType));
    const isRenewalOrders = data.map(x => norm(x.IsRenewalOrder));
    const paidAmounts = data.map(x => Number(x.PaidAmount ?? 0));
    const cancelledReturnedAmounts = data.map(x => Number(x.CancelledReturnedAmount ?? 0));
    const cancelledReturnedOnDates = data.map(x => x.CancelledReturnedOn);

    // ------------------------------------------------------------------
    // SITE SIDE — read the grid (all pages)
    // ------------------------------------------------------------------
    const siteRows = await readSiteGrid();
    console.log(`Site rows read: ${siteRows.length}`);

    expect(siteRows.length, 'Site row count must equal the database row count').toBe(data.length);

    // The site is sorted newest-first, the DB oldest-first, so match by key, not by position.
    const rowKey = (orderNumber: string, orderAmount: number, crAmount: number) =>
        `${orderNumber}|${round2(orderAmount)}|${round2(crAmount)}`;

    const siteByKey = new Map<string, string[][]>();
    for (const cells of siteRows) {
        const key = rowKey(cells[0], parseMoney(cells[1]), parseMoney(cells[4]));
        siteByKey.set(key, [...(siteByKey.get(key) ?? []), cells]);
    }

    // ------------------------------------------------------------------
    // COMPARE every displayed column
    // ------------------------------------------------------------------
    for (let i = 0; i < data.length; i++) {

        const id = orderNumbers[i];
        const key = rowKey(id, orderAmounts[i], cancelledReturnedAmounts[i]);
        const candidates = siteByKey.get(key);
        const cells = candidates?.shift();

        expect.soft(cells, `${id}: no site row found for key ${key}`).toBeDefined();
        if (!cells) continue;

        const [
            , siteAmount, sitePaid, siteAmountWithoutTax, siteCancelledReturnedAmount, siteStatus,
            siteInterval, siteProduct, siteOrderType, siteOrderOn, siteCancelledReturnedOn,
            siteCustomerId, siteCustomer, siteCompany, siteKnownCompany, siteCountry,
            siteLicense, siteRenewal,
        ] = cells;

        // Amounts
        expect.soft(round2(parseMoney(siteAmount)), `${id} Amount`).toBe(round2(orderAmounts[i]));
        expect.soft(round2(parseMoney(sitePaid)), `${id} Payment Received`).toBe(round2(paidAmounts[i]));
        expect.soft(round2(parseMoney(siteAmountWithoutTax)), `${id} Amount Without Tax`).toBe(round2(amountsWithoutTax[i]));
        expect.soft(round2(parseMoney(siteCancelledReturnedAmount)), `${id} Cancelled / Returned Amount`).toBe(round2(cancelledReturnedAmounts[i]));

        // Status / type columns
        expect.soft(siteStatus, `${id} Order Status`).toBe(orderStatuses[i]);
        expect.soft(siteInterval, `${id} Payment Interval`).toBe(paymentIntervals[i]);
        expect.soft(siteProduct, `${id} Product Type`).toBe(siteLabel(productTypes[i]));
        expect.soft(siteOrderType, `${id} Order Type`).toBe(siteLabel(orderTypes[i]));
        expect.soft(siteLicense, `${id} License Type`).toBe(licenseTypes[i]);
        expect.soft(siteRenewal, `${id} Is Renewal Order`).toBe(isRenewalOrders[i]);

        // Dates
        expect.soft(siteOrderOn, `${id} Order On (EST)`).toBe(formatSiteDate(orderDates[i]));
        expect.soft(siteCancelledReturnedOn, `${id} Cancelled / Returned On (EST)`).toBe(formatSiteDate(cancelledReturnedOnDates[i]));

        // Customer
        expect.soft(Number(siteCustomerId), `${id} Customer ID`).toBe(customerIds[i]);

        const nameMatch = siteCustomer.match(/^(.*)\s\(([^()]*)\)$/);
        expect.soft(nameMatch, `${id} Customer Name cell must be "Name (email)" but was "${siteCustomer}"`).not.toBeNull();
        expect.soft(norm(nameMatch?.[1]), `${id} Customer Name`).toBe(customerNames[i]);
        expect.soft(norm(nameMatch?.[2]), `${id} Customer Email`).toBe(customerEmails[i]);

        // Company columns ("-" on the site when empty)
        expect.soft(siteCompany, `${id} Company`).toBe(companies[i] || '-');
        expect.soft(siteKnownCompany, `${id} Known Company`).toBe(kcNames[i] || '-');
        expect.soft(siteCountry, `${id} Shipping Country`).toBe(shipToCountries[i]);
    }

    const leftover = [...siteByKey.values()].flat();
    expect.soft(leftover.length, `Site rows with no database match: ${leftover.map(c => c[0]).join(', ')}`).toBe(0);

    console.log(`TC_Verify_Orders_Database_Data_migrated_to_Site: ${data.length} DB rows compared with the site`);
});
