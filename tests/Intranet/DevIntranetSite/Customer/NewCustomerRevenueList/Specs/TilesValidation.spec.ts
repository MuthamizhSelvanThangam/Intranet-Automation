import { test, expect } from '@playwright/test';
import { defaultBrowser } from '../helpers/GlobalSetup';
import { site } from '../Utils/weblink';
import { DOS_REVENUE_TYPE, GRID_COLUMNS, NLR_REVENUE_TYPE, TILE_LABELS } from '../helpers/Other';
import { firstLine, parseMoney } from '../Utils/functions';

/**
 * Summary tiles validation on the verification range 06/01/2020 - 01/31/2027.
 *
 *   1 Total Count           2 Total Revenue
 *   3 NLR Opp Count         4 NLR Opp Revenue
 *   5 DOS General Opp Count 6 DOS General Opp Revenue
 *
 * Tiles are recomputed from the grid rows (all pages) and compared with what the page shows.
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


test('TC_Verify_Tile_Labels_And_Order', async () => {

    for (let i = 0; i < TILE_LABELS.length; i++) {
        const tile = await setup.thisPageFunctions.getTile(i + 1);
        expect(tile.label, `Tile ${i + 1} label`).toBe(TILE_LABELS[i]);
    }
});


test('TC_Verify_Tile_Value_Formats', async () => {

    for (const n of [1, 3, 5]) {
        expect((await setup.thisPageFunctions.getTile(n)).value, `Count tile ${n}`).toMatch(/^[\d,]+$/);
    }
    for (const n of [2, 4, 6]) {
        expect((await setup.thisPageFunctions.getTile(n)).value, `Revenue tile ${n}`).toMatch(/^\$\s?-?[\d,]+(\.\d{1,2})?$/);
    }
});


test('TC_Verify_Total_Count_Tile_Equals_Record_Counter', async () => {

    expect(await setup.thisPageFunctions.getTileNumber(1)).toBe(await setup.thisPageFunctions.getRecordTotal());
});


test('TC_Verify_Total_Revenue_Tile_Equals_Sum_Of_Amount_Column', async () => {

    const amounts = (await setup.thisPageFunctions.collectColumn(GRID_COLUMNS.Amount)).map(parseMoney);
    const sum = amounts.reduce((s, a) => s + a, 0);

    console.log(`Amount column sum: ${sum}`);
    expect(await setup.thisPageFunctions.getTileNumber(2)).toBeCloseTo(sum, 2);
});


const revenueGroups = [
    { name: 'NLR', pattern: NLR_REVENUE_TYPE, countTile: 3, revenueTile: 4 },
    { name: 'DOS_General', pattern: DOS_REVENUE_TYPE, countTile: 5, revenueTile: 6 },
];

for (const group of revenueGroups) {

    test(`TC_Verify_${group.name}_Tiles_Match_Revenue_Type_Rows`, async () => {

        const rows = await setup.thisPageFunctions.collectColumns([GRID_COLUMNS.RevenueType, GRID_COLUMNS.Amount]);
        const matching = rows.filter(([type]) => group.pattern.test(firstLine(type)));
        const revenue = matching.reduce((s, [, amount]) => s + parseMoney(amount), 0);

        console.log(`${group.name}: ${matching.length} rows, revenue ${revenue}`);
        expect(await setup.thisPageFunctions.getTileNumber(group.countTile)).toBe(matching.length);
        expect(await setup.thisPageFunctions.getTileNumber(group.revenueTile)).toBeCloseTo(revenue, 2);
    });
}


test('TC_Verify_Product_Tiles_Do_Not_Exceed_Total', async () => {

    const t = await setup.thisPageFunctions.readTiles();

    expect(t.nlrCount + t.dosCount, 'NLR + DOS General count').toBeLessThanOrEqual(t.totalCount);
    expect(t.nlrRevenue + t.dosRevenue, 'NLR + DOS General revenue').toBeLessThanOrEqual(t.totalRevenue + 0.005);
});


test('TC_Verify_All_Tiles_Match_Grid_In_Base_Range', async () => {

    await setup.thisPageFunctions.expectTilesMatchGrid();
});


test('TC_Verify_Tiles_Update_For_Narrower_Range', async () => {

    await setup.thisPageFunctions.setOppClosedRange('1/1/2023 - 12/31/2023');

    await setup.thisPageFunctions.expectTilesMatchGrid();
});


test('TC_Verify_Tiles_Update_For_Fortune500_Filter', async () => {

    await setup.thisPageFunctions.setCheckbox(setup.thisPageFilter.fortune500Checkbox, true);

    await setup.thisPageFunctions.expectTilesMatchGrid();
});


test('TC_Verify_Tiles_Update_For_Set_Last_Year_Filter', async () => {

    await setup.thisPageFunctions.setCheckbox(setup.thisPageFilter.setLastYearCheckbox, true);

    await setup.thisPageFunctions.expectTilesMatchGrid();
});


test('TC_Verify_Tiles_Show_Zero_When_No_Records', async () => {

    await setup.thisPageFunctions.setOppClosedRange('1/1/1990 - 1/2/1990');

    expect(await setup.thisPageFunctions.readTiles())
        .toEqual({ totalCount: 0, totalRevenue: 0, nlrCount: 0, nlrRevenue: 0, dosCount: 0, dosRevenue: 0 });
});


test('TC_Verify_Tiles_Unchanged_By_Sorting_And_Refresh', async () => {

    const before = await setup.thisPageFunctions.readTiles();

    await setup.thisPageFunctions.setSort(GRID_COLUMNS.Amount, 'descending');
    expect(await setup.thisPageFunctions.readTiles()).toEqual(before);

    await setup.thisPageFunctions.clickAndWait(setup.thisPageLocators.RefreshBtn);
    await setup.thisPageFunctions.waitGridReady();
    expect(await setup.thisPageFunctions.readTiles()).toEqual(before);
});
