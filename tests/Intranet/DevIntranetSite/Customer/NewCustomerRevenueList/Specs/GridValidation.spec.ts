import { test, expect } from '@playwright/test';
import { defaultBrowser } from '../helpers/GlobalSetup';
import { site } from '../Utils/weblink';
import { GRID_COLUMNS, GRID_HEADERS } from '../helpers/Other';
import { firstLine, parseGridDate, parseMoney } from '../Utils/functions';

/**
 * Grid validation on the verification range 06/01/2020 - 01/31/2027.
 * 14 columns (see helpers/Other.ts); Activity is a link column and is not sortable.
 */

let setup: Awaited<ReturnType<typeof defaultBrowser>>;

test.beforeAll(async () => {
    setup = await defaultBrowser();
    await setup.thisPageFunctions.openPage(site.Dev_NewCustomerRevenueList);
});

test.afterEach(async () => {
    await setup.thisPageFunctions.restoreState();
});

test.afterAll(async () => {
    await setup.page.close();
    await setup.browser.close();
});


test('TC_Verify_Grid_Column_Headers', async () => {

    const headers = (await setup.gridLocators.columnHeader.allInnerTexts())
        .map(h => h.replace(/\s+/g, ' ').trim()).filter(Boolean);
    console.log(`Headers: ${headers.join(' | ')}`);

    expect(headers).toEqual(GRID_HEADERS);
});


test('TC_Verify_Grid_Rows_Match_Record_Counter', async () => {

    const total = await setup.thisPageFunctions.getRecordTotal();
    expect(total).toBeGreaterThan(0);

    expect((await setup.thisPageFunctions.collectRows()).length).toBe(total);
});


test('TC_Verify_Every_Row_Has_All_Columns', async () => {

    const rows = setup.thisPageLocators.gridRows;
    const rowCount = await rows.count();
    expect(rowCount).toBeGreaterThan(0);

    for (let i = 0; i < rowCount; i++) {
        expect(await rows.nth(i).locator('td').count(), `Row ${i + 1} cell count`).toBe(GRID_HEADERS.length);
    }
});


test('TC_Verify_Customer_Name_And_Order_Id_Are_Never_Empty', async () => {

    const rows = await setup.thisPageFunctions.collectColumns([GRID_COLUMNS.CustomerName, GRID_COLUMNS.OrderId]);

    rows.forEach(([customerName, orderId], i) => {
        expect(firstLine(customerName).length, `Customer Name empty in row ${i + 1}`).toBeGreaterThan(0);
        expect(firstLine(orderId).length, `Order Id empty in row ${i + 1}`).toBeGreaterThan(0);
    });
});


test('TC_Verify_Amount_Column_Is_Currency_Formatted', async () => {

    const amounts = await setup.thisPageFunctions.collectColumn(GRID_COLUMNS.Amount);

    for (const text of amounts) {
        expect(text.trim(), `Amount "${text}"`).toMatch(/^-?\$\s?-?[\d,]+(\.\d{1,2})?$/);
        expect(Number.isNaN(parseMoney(text)), `Amount "${text}" must parse`).toBeFalsy();
    }
});


test('TC_Verify_Date_Columns_Are_Valid_Dates', async () => {

    const rows = await setup.thisPageFunctions.collectColumns([GRID_COLUMNS.OrderedDate, GRID_COLUMNS.OppClosedDate]);

    rows.forEach(([ordered, closed], i) => {
        expect(isNaN(parseGridDate(ordered).getTime()), `Row ${i + 1} Ordered Date "${ordered}"`).toBeFalsy();
        expect(isNaN(parseGridDate(closed).getTime()), `Row ${i + 1} Opportunity Closed Date "${closed}"`).toBeFalsy();
    });
});


test('TC_Verify_Activity_Column_Has_Activity_And_PageVisit_Links', async () => {

    const cells = await setup.thisPageFunctions.collectColumn(GRID_COLUMNS.Activity);
    expect(cells.length).toBeGreaterThan(0);

    cells.forEach((text, i) => {
        expect(text, `Row ${i + 1} Activity cell`).toContain('Activity');
        expect(text, `Row ${i + 1} Activity cell`).toContain('Page Visit');
    });
});


// ---------------------------------------------------------------------------
// Sorting — every sortable column, ascending then descending
// ---------------------------------------------------------------------------

const sortableColumns = [
    { name: 'CustomerName', col: GRID_COLUMNS.CustomerName, kind: 'text' },
    { name: 'Company', col: GRID_COLUMNS.Company, kind: 'text' },
    { name: 'KnownCompany', col: GRID_COLUMNS.KnownCompany, kind: 'text' },
    { name: 'RevenueType', col: GRID_COLUMNS.RevenueType, kind: 'text' },
    { name: 'OrderId', col: GRID_COLUMNS.OrderId, kind: 'text' },
    { name: 'ShippingCountry', col: GRID_COLUMNS.ShippingCountry, kind: 'text' },
    { name: 'Tier', col: GRID_COLUMNS.Tier, kind: 'text' },
    { name: 'Product', col: GRID_COLUMNS.Product, kind: 'text' },
    { name: 'OrderStatus', col: GRID_COLUMNS.OrderStatus, kind: 'text' },
    { name: 'OrderedDate', col: GRID_COLUMNS.OrderedDate, kind: 'date' },
    { name: 'OpportunityName', col: GRID_COLUMNS.OpportunityName, kind: 'text' },
    { name: 'OppClosedDate', col: GRID_COLUMNS.OppClosedDate, kind: 'date' },
    { name: 'Amount', col: GRID_COLUMNS.Amount, kind: 'money' },
];

for (const { name, col, kind } of sortableColumns) {

    test(`TC_Verify_${name}_Column_Sorting`, async () => {

        for (const direction of ['ascending', 'descending'] as const) {

            await setup.thisPageFunctions.setSort(col, direction);

            const raw = await setup.thisPageFunctions.collectColumn(col);
            expect(raw.length).toBe(await setup.thisPageFunctions.getRecordTotal());

            // Blank dates / amounts are left out of the order check.
            const values: (string | number)[] =
                kind === 'money' ? raw.map(parseMoney)
                : kind === 'date' ? raw.map(t => parseGridDate(t).getTime())
                : raw.map(firstLine);
            const comparable = values.filter(v => !(typeof v === 'number' && isNaN(v)));

            for (let i = 1; i < comparable.length; i++) {
                const a = comparable[i - 1];
                const b = comparable[i];
                const order = typeof a === 'number'
                    ? a - (b as number)
                    : a.localeCompare(String(b), undefined, { sensitivity: 'base' });

                expect(direction === 'ascending' ? order <= 0 : order >= 0,
                    `${name} ${direction}: "${a}" must not come before "${b}" (rows ${i} and ${i + 1})`).toBe(true);
            }
        }
    });
}


test('TC_Verify_Sorting_Does_Not_Change_Record_Total_Or_Rows', async () => {

    const totalBefore = await setup.thisPageFunctions.getRecordTotal();
    const before = (await setup.thisPageFunctions.collectColumn(GRID_COLUMNS.OrderId)).map(firstLine).sort();

    await setup.thisPageFunctions.setSort(GRID_COLUMNS.Amount, 'descending');

    const after = (await setup.thisPageFunctions.collectColumn(GRID_COLUMNS.OrderId)).map(firstLine).sort();
    expect(await setup.thisPageFunctions.getRecordTotal()).toBe(totalBefore);
    expect(after).toEqual(before);
});
