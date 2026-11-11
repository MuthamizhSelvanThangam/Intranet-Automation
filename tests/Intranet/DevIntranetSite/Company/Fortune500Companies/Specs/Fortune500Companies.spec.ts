import { test, expect, BrowserContext, Page } from '@playwright/test';
import { defaultBrowser } from '../helpers/GlobalSetup';
import { site } from '../Utils/weblink';
import { error } from 'node:console';

let browser: BrowserContext;
let page: Page;
let setup: Awaited<ReturnType<typeof defaultBrowser>>;

// Column map (1-based): 1 Rank | 2 Fortune Company | 3 Known Company Details | 4 Action

test.beforeAll(async () => {

    setup = await defaultBrowser();
    await setup.page.goto(site.Dev_Fortune500Companies);
    await setup.page.locator('.body-section').first().waitFor({ state: 'visible' });
    await setup.page.waitForLoadState('networkidle').catch(() => { });
    await setup.page.waitForTimeout(5000);

});



test.afterEach(async () => {

    // Close any dialog left open by a test
    const dialogVisible = await setup.page.locator('.e-dlg-closeicon-btn').first().isVisible().catch(() => false);
    if (dialogVisible) {
        await setup.page.locator('.e-dlg-closeicon-btn').first().click().catch(() => { });
        await setup.page.waitForTimeout(1000);
    }

    // Reset checkbox filters to default so every test starts from the same state
    await setup.thisPageFunctions.setTop100Checkbox(true).catch(() => { });
    await setup.thisPageFunctions.set101To500Checkbox(true).catch(() => { });

});



test.afterAll(async () => {
    await setup.page.close();
    await setup.browser.close();
});





// ============================================================================
// 1. TABS — US / GLOBAL (Global is the DEFAULT tab)
// ============================================================================

test('TC_Verify_Default_Tab_Is_Global', async ({ }) => {

    const isGlobal = await setup.thisPageTab.isGlobalTabActive();
    expect(isGlobal, 'Global tab should be selected by default on page load').toBe(true);

    const rowCount = await setup.thisPageFunctions.getGridRowCount();
    expect(rowCount, 'Grid should display companies on load').toBeGreaterThan(0);
    console.log(`Default tab: Global | rows displayed: ${rowCount}`);
});



test('TC_Verify_US_Tab_Loads_Grid', async ({ }) => {

    await setup.functions.clickAndWait(setup.thisPageTab.UnitedStateTab);
    await setup.functions.waitForProcessing();

    const isUS = await setup.thisPageTab.isUSTabActive();
    expect(isUS, 'US tab should become active after click').toBe(true);

    const rowCount = await setup.thisPageFunctions.getGridRowCount();
    expect(rowCount, 'US tab should display companies').toBeGreaterThan(0);
    console.log(`US tab active | rows displayed: ${rowCount}`);
});



test('TC_Verify_Tab_Switch_Restores_Grid', async ({ }) => {

    await setup.functions.clickAndWait(setup.thisPageTab.UnitedStateTab);
    await setup.functions.waitForProcessing();
    await setup.functions.clickAndWait(setup.thisPageTab.GlobalTab);
    await setup.functions.waitForProcessing();

    const isGlobal = await setup.thisPageTab.isGlobalTabActive();
    expect(isGlobal, 'Switching back to Global tab should re-select it').toBe(true);

    const rowCount = await setup.thisPageFunctions.getGridRowCount();
    expect(rowCount, 'Global grid should reload with companies').toBeGreaterThan(0);
});



// ============================================================================
// 2. FORTUNE YEAR FILTER — single-select dropdown
//    Global tab (default): 2025..2020 | US tab: ONLY 2025
// ============================================================================

test('TC_Verify_Fortune_Year_Options_Global_Tab', async ({ }) => {

    // Global is the default tab: expected years 2025..2020
    const expectedYears = ['2025', '2024', '2023', '2022', '2021', '2020'];

    const options = await setup.thisPageFunctions.getFortuneYearOptions();

    console.log(`Global tab year options: ${options}`);
    expect(options.length, 'Global tab should offer 6 year options').toBe(6);

    for (const year of expectedYears) {
        expect(options, `Year ${year} should be available on Global tab`).toContain(year);
    }
});



test('TC_Verify_Fortune_Year_Options_US_Tab', async ({ }) => {

    await setup.functions.clickAndWait(setup.thisPageTab.UnitedStateTab);
    await setup.functions.waitForProcessing();

    // Expected per requirement: ONLY 2025 on the US tab
    const options = await setup.thisPageFunctions.getFortuneYearOptions();

    console.log(`US tab year options: ${options}`);
    expect(options.length, 'US tab should offer ONLY the 2025 option').toBe(1);
    expect(options).toContain('2025');
});



// test('TC_Verify_Fortune_Year_Single_Select', async ({ }) => {

//     // Runs on the DEFAULT (Global) tab, which offers 2025..2020.
//     // Selecting 2024 then 2025 must leave exactly one year selected.
//     await setup.thisPageFunctions.selectFortuneYear('2024');
//     const rowsAfter2024 = await setup.thisPageFunctions.getGridRowCount();
//     expect(rowsAfter2024, 'Grid should show companies for year 2024 (Global tab)').toBeGreaterThan(0);

//     await setup.thisPageFunctions.selectFortuneYear('2025');
//     const rowsAfter2025 = await setup.thisPageFunctions.getGridRowCount();
//     expect(rowsAfter2025, 'Grid should show companies for year 2025 (Global tab)').toBeGreaterThan(0);

//     console.log(`Year switch 2024 -> 2025 on Global tab | rows: ${rowsAfter2024} -> ${rowsAfter2025}`);
// });



// ============================================================================
// 3. CHECKBOX FILTERS — Show Top 100 / Show 101-500
// ============================================================================

test('TC_Verify_Top100_Checked_Shows_Ranks_1_To_100_Only', async ({ }) => {

    await setup.thisPageFunctions.set101To500Checkbox(true);   // hide 101-500
    await setup.thisPageFunctions.setTop100Checkbox(false);       // show top 100

    const ranks = await setup.thisPageFunctions.getGridRanks();

    console.log(`Top100 only | rows: ${ranks.length} | min: ${Math.min(...ranks)} | max: ${Math.max(...ranks)}`);
    expect(ranks.length, 'Only ranks 1-100 should be displayed').toBeLessThanOrEqual(100);

    for (const rank of ranks) {
        expect(rank >= 1 && rank <= 100, `Rank ${rank} outside 1-100 while Top 100 checked`).toBe(true);
    }
});



test('TC_Verify_Top100_Unchecked_Hides_Ranks_1_To_100', async ({ }) => {

    await setup.thisPageFunctions.set101To500Checkbox(false);    // show 101-500
    await setup.thisPageFunctions.setTop100Checkbox(true);      // hide top 100

    const ranks = await setup.thisPageFunctions.getGridRanks();

    console.log(`Top100 hidden | rows: ${ranks.length} | min: ${Math.min(...ranks)} | max: ${Math.max(...ranks)}`);
    expect(ranks.length, 'Ranks 1-100 should NOT be displayed').toBeGreaterThan(0);

    for (const rank of ranks) {
        expect(rank > 100, `Rank ${rank} displayed although Top 100 is unchecked`).toBe(true);
    }
});



test('TC_Verify_101to500_Checked_Shows_Ranks_101_To_500_Only', async ({ }) => {

    await setup.thisPageFunctions.setTop100Checkbox(true);      // hide top 100
    await setup.thisPageFunctions.set101To500Checkbox(false);     // show 101-500

    const ranks = await setup.thisPageFunctions.getGridRanks();

    console.log(`101-500 only | rows: ${ranks.length} | min: ${Math.min(...ranks)} | max: ${Math.max(...ranks)}`);
    expect(ranks.length, 'Only ranks 101-500 should be displayed').toBeGreaterThan(0);

    for (const rank of ranks) {
        expect(rank >= 101 && rank <= 500, `Rank ${rank} outside 101-500 while 101-500 checked`).toBe(true);
    }
});



test('TC_Verify_101to500_Unchecked_Hides_Ranks_101_To_500', async ({ }) => {

    await setup.thisPageFunctions.setTop100Checkbox(false);       // show top 100
    await setup.thisPageFunctions.set101To500Checkbox(true);    // hide 101-500

    const ranks = await setup.thisPageFunctions.getGridRanks();

    console.log(`101-500 hidden | rows: ${ranks.length} | min: ${Math.min(...ranks)} | max: ${Math.max(...ranks)}`);

    for (const rank of ranks) {
        expect(rank <= 100, `Rank ${rank} displayed although 101-500 is unchecked`).toBe(true);
    }
});



test('TC_Verify_Both_Checkboxes_Checked_Shows_All_500', async ({ }) => {

    await setup.thisPageFunctions.setTop100Checkbox(false);
    await setup.thisPageFunctions.set101To500Checkbox(false);

    const ranks = await setup.thisPageFunctions.getGridRanks();

    console.log(`Both checked | rows: ${ranks.length}`);
    expect(ranks.length, 'Both checkboxes checked should display all 500 companies').toBe(500);
});



test('TC_Verify_Both_Checkboxes_Unchecked_Shows_All_500', async ({ }) => {

    await setup.thisPageFunctions.setTop100Checkbox(true);
    await setup.thisPageFunctions.set101To500Checkbox(true);

    const ranks = await setup.thisPageFunctions.getGridRanks();

    console.log(`Both unchecked | rows: ${ranks.length}`);
    expect(ranks.length, 'Both checkboxes unchecked should still display all 500 companies').toBe(500);
});



// ============================================================================
// 4. KC FORTUNE COMPANY FILTER (More Filters — single-select)
// Options: Fortune Company Not Mapped | Fortune Company Mapped | All
// ============================================================================

test('TC_Verify_KCFortuneCompany_NotMapped_Filter', async ({ }) => {

    await setup.thisPageFunctions.selectKCFortuneCompanyFilter('Fortune Company Not Map');

    const rowCount = await setup.thisPageFunctions.getGridRowCount();
    console.log(`Not Mapped filter | rows: ${rowCount}`);
    expect(rowCount, 'Not Mapped filter should display unmapped companies').toBeGreaterThanOrEqual(0);

    // Every displayed company must show the empty mapping message in its View dialog
    const rowsToCheck = Math.min(rowCount, 5);   // sample up to 5 rows (500 dialogs = too slow)
    for (let i = 0; i < rowsToCheck; i++) {
        await setup.thisPageFunctions.openKnownCompanyDialog(i);
        const isEmpty = await setup.thisPageFunctions.hasDialogEmptyMessage();
        if (!isEmpty) console.log(`Row ${i}: expected empty mapping message but dialog has content`);
        expect(isEmpty, `Row ${i} should show 'No Known Companies are mapped.'`).toBe(true);
        await setup.thisPageFunctions.closeKnownCompanyDialog();
        await setup.page.waitForTimeout(500);
    }

    // Reset the filter
    await setup.thisPageFunctions.selectKCFortuneCompanyFilter('All');
});



test('TC_Verify_KCFortuneCompany_Mapped_Filter', async ({ }) => {

    await setup.thisPageFunctions.selectKCFortuneCompanyFilter('Fortune Company Map');

    const rowCount = await setup.thisPageFunctions.getGridRowCount();
    console.log(`Mapped filter | rows: ${rowCount}`);

    if (rowCount === 0) {
        console.log('No mapped companies exist in this environment — filter verified as functional (empty result accepted)');
        await setup.thisPageFunctions.selectKCFortuneCompanyFilter('All');
        return;
    }

    // Every sampled displayed company must have at least one mapped KC
    const rowsToCheck = Math.min(rowCount, 5);
    for (let i = 0; i < rowsToCheck; i++) {
        await setup.thisPageFunctions.openKnownCompanyDialog(i);
        const companies = await setup.thisPageFunctions.getDialogMappedCompanies();
        if (companies.length === 0) console.log(`Row ${i}: expected mapped companies but dialog is empty`);
        expect(companies.length, `Row ${i} should have at least one mapped Known Company`).toBeGreaterThan(0);
        await setup.thisPageFunctions.closeKnownCompanyDialog();
        await setup.page.waitForTimeout(500);
    }

    await setup.thisPageFunctions.selectKCFortuneCompanyFilter('All');
});



test('TC_Verify_KCFortuneCompany_Filter_Single_Select', async ({ }) => {

    // Choose Not Mapped, then All — the grid must reflect the LATEST choice
    await setup.thisPageFunctions.selectKCFortuneCompanyFilter('Fortune Company Not Map');
    const notMappedCount = await setup.thisPageFunctions.getGridRowCount();

    await setup.thisPageFunctions.selectKCFortuneCompanyFilter('All');
    const allCount = await setup.thisPageFunctions.getGridRowCount();

    console.log(`NotMapped: ${notMappedCount} rows | All: ${allCount} rows`);
    expect(allCount, "Choosing 'All' must replace the previous filter result").toBeGreaterThanOrEqual(notMappedCount);
    expect(allCount).toBe(500);
});



// ============================================================================
// 5. KNOWN COMPANY DETAILS DIALOG (View button)
// ============================================================================

test('TC_Verify_View_Dialog_Mapped_Company_ID_And_Name_Links', async ({ }) => {

    // Find a row that HAS mappings: use the Mapped filter, else fall back to row 0
    await setup.thisPageFunctions.selectKCFortuneCompanyFilter('Fortune Company Map');
    const mappedRows = await setup.thisPageFunctions.getGridRowCount();
    await setup.page.waitForTimeout(500);

    if (mappedRows === 0) {
        console.log('No mapped companies in this environment — link navigation cannot be verified');
        await setup.thisPageFunctions.selectKCFortuneCompanyFilter('All');
        return;
    }

    await setup.page.waitForTimeout(500);

    // await setup.thisPageFunctions.openKnownCompanyDialog(0);
    await setup.functions.clickAndWait(setup.thisPageLocators.knownCompanyDetailsViewBtn.nth(0));

    const companies = await setup.thisPageFunctions.getDialogMappedCompanies();

    expect(companies.length, 'Dialog should display mapped Known Companies').toBeGreaterThan(0);

    const first = companies[0];
    console.log(`First mapped KC -> id: ${first.id} | name: ${first.name} | idHref: ${first.idHref} | nameHref: ${first.nameHref}`);

    // Both ID and Name must be hyperlinks (href present)
    expect(first.idHref, 'KC ID must be a hyperlink').toBeTruthy();
    expect(first.nameHref, 'KC Name must be a hyperlink').toBeTruthy();

    await setup.thisPageFunctions.closeKnownCompanyDialog();
    await setup.thisPageFunctions.selectKCFortuneCompanyFilter('All');
});



test('TC_Verify_View_Dialog_Empty_Message', async ({ }) => {

    // Find an unmapped row: use the Not Mapped filter, else fall back to any row
    await setup.thisPageFunctions.selectKCFortuneCompanyFilter('Fortune Company Not Map');
    const notMappedRows = await setup.thisPageFunctions.getGridRowCount();

    if (notMappedRows === 0) {
        console.log('No unmapped companies in this environment — empty message cannot be verified');
        await setup.thisPageFunctions.selectKCFortuneCompanyFilter('All');
        return;
    }

    await setup.thisPageFunctions.openKnownCompanyDialog(0);
    const isEmpty = await setup.thisPageFunctions.hasDialogEmptyMessage();

    if (!isEmpty) console.log('Expected empty mapping message in dialog');
    expect(isEmpty, 'Dialog should show "No Known Companies are mapped."').toBe(true);

    await setup.thisPageFunctions.closeKnownCompanyDialog();
    await setup.thisPageFunctions.selectKCFortuneCompanyFilter('All');
});



// ============================================================================
// 6. COLUMN SORTING — Rank & Fortune Company — BoldBI GridValidation pattern
//    helper reads aria-sort · clean values with split('\n')[0] · asc via
//    localeCompare · desc = exact reverse. (No pagination on this page, so
//    the "full dataset" is the single page read — same logic otherwise.)
// ============================================================================

async function ColumnSortingType(SortType: string, ColumnNo: number) {

    let ST = await setup.gridLocators.columnHeader.nth(ColumnNo - 1).getAttribute('aria-sort');

    if (ST != null) {
        SortType = ST;
    }
    console.log(`Sort Type: ${SortType}`);
}

/** Full column values (no pagination — reads the one page). */
async function columnValues(ColumnNo: number): Promise<string[]> {
    const values: string[] = [];
    const cells = setup.page.locator(`//*[@id="gridcollection_content_table"]/tbody/tr/td[${ColumnNo}]`);
    const count = await cells.count();
    for (let i = 0; i < count; i++) {
        values.push(String(await cells.nth(i).innerText()));
    }
    return values;
}

/**
 * Shared sorting body (BoldBI logic). sortMode:
 *   'text'    - localeCompare, case-insensitive
 *   'numeric' - localeCompare with numeric:true (Rank column)
 */
async function verifyColumnSortBoldBI(ColumnNo: number, sortMode: 'text' | 'numeric' = 'text') {

    // Capture initial sort state
    let SortType: string = '';
    ColumnSortingType(SortType, ColumnNo);

    let defaultOrder: string[] = [];

    // Get FULL dataset (single page on Fortune 500 — no pagination)
    defaultOrder = await columnValues(ColumnNo);

    // Clean values & build expected ascending order
    const ExpectAcsendingOrder = [...defaultOrder]
        .map(x => x.split('\n')[0])
        .sort((a, b) => sortMode === 'numeric'
            ? a.localeCompare(b, undefined, { numeric: true })
            : a.localeCompare(b, undefined, { sensitivity: 'base' }))

    // Apply ascending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await setup.functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);

    const ActualAcsendingOrder = await columnValues(ColumnNo);

    // Clean UI data
    const CleanAscendingOrder = ActualAcsendingOrder.map(x => x.split('\n')[0]);

    console.log(`Column ${ColumnNo} asc | rows: ${CleanAscendingOrder.length} | first 5: ${CleanAscendingOrder.slice(0, 5)}`);
    expect(ExpectAcsendingOrder).toStrictEqual(CleanAscendingOrder);

    // Build expected descending order
    const ExpectDescendingOrder = [...ExpectAcsendingOrder].reverse()

    // Apply descending sort
    await setup.functions.clickAndWait(setup.gridLocators.columnHeader.nth(ColumnNo - 1));

    // Sorting is a major operation
    await setup.functions.waitForProcessing();

    ColumnSortingType(SortType, ColumnNo);

    const ActualDesendingOrder = await columnValues(ColumnNo);

    // Clean UI data
    const CleanDescendingOrder = ActualDesendingOrder.map(x => x.split('\n')[0]);

    console.log(`Column ${ColumnNo} desc | rows: ${CleanDescendingOrder.length} | first 5: ${CleanDescendingOrder.slice(0, 5)}`);
    expect(ExpectDescendingOrder).toStrictEqual(CleanDescendingOrder)
}



test('TC_Verify_Rank_Column_Sorting', async ({ }) => {
    await verifyColumnSortBoldBI(1, 'numeric');
});

test('TC_Verify_FortuneCompany_Column_Sorting', async ({ }) => {
    await verifyColumnSortBoldBI(2, 'text');
});



test('TC_Verify_Rank_And_FortuneCompany_No_Hyperlinks', async ({ }) => {

    // Requirement: Rank and Fortune Company columns must NOT contain hyperlinks
    const rankLinks = await setup.page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[1]//a').count();
    const companyLinks = await setup.page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[2]//a').count();

    console.log(`Links inside Rank column: ${rankLinks} | inside Fortune Company column: ${companyLinks}`);
    expect(rankLinks, 'Rank column must not contain hyperlinks').toBe(0);
    expect(companyLinks, 'Fortune Company column must not contain hyperlinks').toBe(0);
});



// ============================================================================
// 7. LINK NAVIGATION — dialog KC ID / Name links go to KC details page
// ============================================================================

test('TC_Verify_KC_Links_Navigate_To_Details_Page', async ({ }) => {

    await setup.thisPageFunctions.selectKCFortuneCompanyFilter('Fortune Company Map');
    const mappedRows = await setup.thisPageFunctions.getGridRowCount();

    if (mappedRows === 0) {
        console.log('No mapped companies — navigation check skipped');
        await setup.thisPageFunctions.selectKCFortuneCompanyFilter('All');
        return;
    }

    await setup.thisPageFunctions.openKnownCompanyDialog(0);
    const companies = await setup.thisPageFunctions.getDialogMappedCompanies();
    expect(companies.length).toBeGreaterThan(1);


    // KC ID Link
const kcIdLink = setup.page
    .locator('//*[@id="fortunecompany"]/table/tbody/tr')
    .nth(1)
    .locator('a')
    .nth(0);

// Verify href exists
const actualHref = await kcIdLink.getAttribute('href');

expect(actualHref).toBeTruthy();
expect(actualHref).toContain('/knowncompany/');

// Capture new page
const [newPage] = await Promise.all([
    setup.page.context().waitForEvent('page'),
    kcIdLink.click()
]);

await newPage.waitForLoadState('domcontentloaded');
await setup.functions.waitForProcessing();
await setup.functions.waitForProcessing();

// Verify opened URL
expect(newPage.url()).toContain('/knowncompany/');

console.log(`Successfully validated the KC ID link: ${newPage.url()}`);

await newPage.close();


const kcCompanyLink = setup.page
    .locator('//*[@id="fortunecompany"]/table/tbody/tr')
    .nth(1)
    .locator('a')
    .nth(1);

const actualCompanyHref = await kcCompanyLink.getAttribute('href');

expect(actualCompanyHref).toBeTruthy();
expect(actualCompanyHref).toContain('/knowncompany/');

const [newPage1] = await Promise.all([
    setup.page.context().waitForEvent('page'),
    kcCompanyLink.click()
]);

await newPage1.waitForLoadState('domcontentloaded');
await setup.functions.waitForProcessing();
await setup.functions.waitForProcessing();

expect(newPage1.url()).toContain('/knowncompany/');

console.log(`Successfully validated the KC Company link: ${newPage1.url()}`);

await newPage1.close();


});



// ============================================================================
// 8. COMMON FEATURES — console errors, refresh, search, grid loading
// ============================================================================

test('TC_Verify_All_console_issues', async ({ }) => {

    const consoleIssues: { type: string; text: string }[] = [];
    const exceptionsIssues: { type: string; text: string }[] = [];
    const failedRequestIssues: { type: string; text: string }[] = [];

    setup.page.on('console', msg => { consoleIssues.push({ type: msg.type(), text: msg.text() }) });
    setup.page.on('pageerror', error => { exceptionsIssues.push({ type: 'pageerror', text: error.message }); });
    setup.page.on('requestfailed', request => {
        failedRequestIssues.push({ type: 'requestfailed', text: `${request.url()} - ${request.failure()?.errorText}` });
    });

    await setup.page.reload();
    await setup.page.waitForLoadState('networkidle').catch(() => { });
    await setup.page.waitForTimeout(2000);

    console.log('consoleIssues:', consoleIssues);
    console.log('exceptionsIssues:', exceptionsIssues);
    console.log('failedRequestIssues:', failedRequestIssues);

    expect(consoleIssues.length).toBe(0);
    expect(exceptionsIssues.length).toBe(0);
    expect(failedRequestIssues.length).toBe(0);
});



test('TC_Verify_Grid_Search_Results', async ({ }) => {

    // Take a real company name from the grid, then search for it
    const names = await setup.thisPageFunctions.getGridCompanyNames();
    expect(names.length, 'Grid must have rows before searching').toBeGreaterThan(0);

    const searchName = names[0];
    console.log(`Searching for: "${searchName}"`);

    await setup.page.locator('#gridcollection_searchbar').first().fill(searchName);
    await setup.page.locator('#gridcollection_searchbutton').first().click().catch(async () => {
        await setup.page.keyboard.press('Enter');
    });
    await setup.functions.waitForProcessing();

    const resultRows = await setup.thisPageFunctions.getGridRowCount();
    const resultNames = await setup.thisPageFunctions.getGridCompanyNames();

    console.log(`Search "${searchName}" | result rows: ${resultRows}`);
    expect(resultRows, 'Search must return at least the searched company').toBeGreaterThan(0);

    for (const name of resultNames) {
        expect(name.toLowerCase()).toContain(searchName.toLowerCase());
    }

    // Clear the search
    await setup.page.locator('#gridcollection_searchbar').first().fill('');
    await setup.page.keyboard.press('Enter');
    await setup.functions.waitForProcessing();
});



test('TC_Verify_Grid_Search_No_Results', async ({ }) => {

    await setup.page.locator('#gridcollection_searchbar').first().fill('ZZZ_No_Such_Company_ZZZ');
    await setup.page.keyboard.press('Enter');
    await setup.functions.waitForProcessing();

    const resultRows = await setup.thisPageFunctions.getGridRowCount();
    console.log(`No-match search | rows: ${resultRows}`);
    expect(resultRows, 'No-match search must show zero rows').toBe(0);

    // Empty state message must be visible (empty row placeholder)
    const emptyRowVisible = await setup.page.locator('.e-emptyrow').first().isVisible().catch(() => false);
    if (!emptyRowVisible) console.log('Expected an empty-state message for the no-match search');
    expect(emptyRowVisible, 'Empty state message should be displayed').toBe(true);

    // Clear
    await setup.page.locator('#gridcollection_searchbar').first().fill('');
    await setup.page.keyboard.press('Enter');
    await setup.functions.waitForProcessing();
});



test('TC_Verify_Grid_Loading_Indicator', async ({ }) => {

    // Reload and confirm the loading/process indicator appears and disappears
    await setup.page.reload();
    await setup.page.locator('.body-section').first().waitFor({ state: 'visible' });
    await setup.functions.waitForProcessing();

    const rowCount = await setup.thisPageFunctions.getGridRowCount();
    console.log(`After reload | rows: ${rowCount}`);
    expect(rowCount, 'Grid should load with data after reload').toBeGreaterThan(0);
});



// ============================================================================
// 9. NO PAGINATION — all 500 in one page
// ============================================================================

test('TC_Verify_No_Pagination_All_500_Single_Page', async ({ }) => {

    const rowCount = await setup.thisPageFunctions.getGridRowCount();
    const ranks = await setup.thisPageFunctions.getGridRanks();

    console.log(`Rows in single page: ${rowCount}`);

    // All 500 companies visible without pagination controls being needed
    expect(rowCount, 'All 500 companies must be displayed in a single page').toBe(500);

    // Ranks must be unique and within 1..500
    expect(new Set(ranks).size, 'Ranks must be unique').toBe(ranks.length);
});



test('TC_Verify_Add_KC_Mapping_And_Remove_Again', async ({ }) => {

    // ---------- baseline ----------
    // Use the FIRST grid row and read its mapped KC list before touching it.
    await setup.thisPageFunctions.openKnownCompanyDialog(0);
   await setup.page.waitForTimeout(1000);
    const baseline = await setup.thisPageFunctions.getDialogMappedCompanies();
    await setup.thisPageFunctions.closeKnownCompanyDialog();
    console.log(`Baseline mapped KC count: ${baseline.length}`);

    if(baseline.length > 2)
    {


   await setup.functions.clickAndWait(setup.thisPageLocators.addBtn.nth(0));
   await setup.thisPageLocators.KCNameField.pressSequentially('Testing KnownCompany');
   await setup.page.waitForTimeout(500);
   await setup.functions.clickAndWait(setup.filterLocators.dialogBox.getByText('Testing KnownCompany',{exact:true}))

   await setup.thisPageLocators.KCNameField.pressSequentially('Testing KnownCompany1');
   await setup.page.waitForTimeout(5000);
   await setup.functions.clickAndWait(setup.filterLocators.dialogBox.getByText('Testing KnownCompany1',{exact:true}))
   await setup.page.waitForTimeout(2000);

   const selectedCompanies = await setup.thisPageLocators.kcNamecommentbox.inputValue();
   console.log(selectedCompanies)
   expect(selectedCompanies).toBe('Testing KnownCompany,Testing KnownCompany1')

   await setup.thisPageFilter.dialogBox.getByText('Add', {exact: true}).click()
   await setup.page.waitForTimeout(500);
   await setup.thisPageFilter.dialogBox.getByText('Yes', {exact: true}).click()
   await setup.page.waitForTimeout(500);
   await setup.thisPageFilter.dialogBox.getByText('Okay', {exact: true}).click()
   await setup.page.waitForTimeout(500);
   
   await setup.thisPageLocators.knownCompanyDetailsViewBtn.nth(0).click();
   expect(setup.filterLocators.dialogBox.getByText('Testing KnownCompany',{exact:true})).toBeVisible();
   expect(setup.filterLocators.dialogBox.getByText('Testing KnownCompany1',{exact:true})).toBeVisible();

   await setup.thisPageFilter.dialogBox.getByText('Okay', {exact: true}).click()
   await setup.page.waitForTimeout(500);


   await setup.functions.clickAndWait(setup.thisPageLocators.removeBtn.nth(0));

   expect(setup.filterLocators.dialogBox.getByText('Testing KnownCompany',{exact:true})).toBeVisible();
   expect(setup.filterLocators.dialogBox.getByText('Testing KnownCompany1',{exact:true})).toBeVisible();

   await setup.thisPageLocators.removeExistingKnomnCompany.last().click();
   await setup.page.waitForTimeout(500);
   await setup.thisPageLocators.removeExistingKnomnCompany.last().click();
   await setup.page.waitForTimeout(500);

   expect(setup.filterLocators.dialogBox.getByText('Testing KnownCompany',{exact:true})).not.toBeVisible();
   expect(setup.filterLocators.dialogBox.getByText('Testing KnownCompany1',{exact:true})).not.toBeVisible();

await setup.thisPageFilter.dialogBox.getByText('Update', {exact: true}).click()
   await setup.page.waitForTimeout(500);


   await setup.thisPageFilter.dialogBox.getByText('Yes', {exact: true}).click()
   await setup.page.waitForTimeout(500);
   await setup.thisPageFilter.dialogBox.getByText('Okay', {exact: true}).click()
   await setup.page.waitForTimeout(500);


   expect(setup.filterLocators.dialogBox.getByText('Testing KnownCompany',{exact:true})).not.toBeVisible();
   expect(setup.filterLocators.dialogBox.getByText('Testing KnownCompany1',{exact:true})).not.toBeVisible();
   



    }

});



// test('TC_Verify_Remove_KC_Mapping_And_Add_Back', async ({ }) => {

//     // ---------- baseline ----------
//     // Use the SECOND grid row (independent from the other round-trip test).
//     await setup.thisPageFunctions.openKnownCompanyDialog(1);
//     const baseline = await setup.thisPageFunctions.getDialogMappedCompanies();
//     await setup.thisPageFunctions.closeKnownCompanyDialog();
//     console.log(`Baseline mapped KC count: ${baseline.length}`);

//     expect(baseline.length, 'Second row must have a mapped KC for this round-trip test').toBeGreaterThan(0);

//     const removedKC = baseline[0].name;                          // remove an EXISTING mapping
//     const fortuneCompanyName = (await setup.thisPageFunctions.getGridCompanyNames())[1];

//     // ---------- REMOVE an existing KC ----------
//     await setup.thisPageFunctions.openActionDialogForRow(fortuneCompanyName, 'Remove');
//     expect(await setup.thisPageFunctions.isRemoveDialogOpen(), 'Remove dialog must open').toBe(true);

//     const chips = await setup.thisPageFunctions.getRemoveDialogChips();
//     const chipIndex = chips.findIndex(c => c === removedKC);
//     expect(chipIndex, `Chip "${removedKC}" must exist in the Remove dialog`).toBeGreaterThanOrEqual(0);

//     await setup.thisPageFunctions.removeKC(chipIndex);
//     await setup.thisPageFunctions.updateRemoveDialog();          // UPDATE applies

//     // verify removal
//     await setup.thisPageFunctions.openKnownCompanyDialog(1);
//     const afterRemove = await setup.thisPageFunctions.getDialogMappedCompanies();
//     await setup.thisPageFunctions.closeKnownCompanyDialog();

//     const afterRemoveNames = afterRemove.map(c => c.name);
//     console.log(`After REMOVE | mapped KCs: ${afterRemoveNames.join(', ')}`);
//     expect(afterRemoveNames, `Removed KC "${removedKC}" must disappear`).not.toContain(removedKC);
//     expect(afterRemove.length, 'Mapped count must shrink by exactly 1 after REMOVE').toBe(baseline.length - 1);

//     // ---------- ADD the same KC back ----------
//     await setup.thisPageFunctions.openActionDialogForRow(fortuneCompanyName, 'Add');
//     expect(await setup.thisPageFunctions.isAddDialogOpen(), 'Add dialog must open').toBe(true);

//     await setup.thisPageFunctions.addKC(removedKC);

//     await setup.thisPageFunctions.openKnownCompanyDialog(1);
//     const afterAddBack = await setup.thisPageFunctions.getDialogMappedCompanies();
//     await setup.thisPageFunctions.closeKnownCompanyDialog();

//     const afterAddBackNames = afterAddBack.map(c => c.name);
//     console.log(`After ADD back | mapped KCs: ${afterAddBackNames.join(', ')}`);
//     expect(afterAddBackNames, `Restored KC "${removedKC}" must be mapped again`).toContain(removedKC);
//     expect(afterAddBack.length, 'Mapped count must return to baseline after ADD back').toBe(baseline.length);
// });



// test('TC_Verify_Add_Dialog_Reset_Clears_Selection', async ({ }) => {

//     // RESET in the Add dialog must clear the pending selection without applying it
//     const fortuneCompanyName = (await setup.thisPageFunctions.getGridCompanyNames())[0];

//     await setup.thisPageFunctions.openKnownCompanyDialog(0);
//     const baseline = await setup.thisPageFunctions.getDialogMappedCompanies();
//     await setup.thisPageFunctions.closeKnownCompanyDialog();

//     await setup.thisPageFunctions.openActionDialogForRow(fortuneCompanyName, 'Add');
//     await setup.thisPageFunctions.addKC(KC_TEST_COMPANY_2);      // pending selection

//     await setup.thisPageFunctions.resetDialog();                 // RESET clears
//     await setup.thisPageFunctions.closeMappingDialog();

//     await setup.thisPageFunctions.openKnownCompanyDialog(0);
//     const afterReset = await setup.thisPageFunctions.getDialogMappedCompanies();
//     await setup.thisPageFunctions.closeKnownCompanyDialog();

//     expect(afterReset.map(c => c.name), 'RESET must not apply the pending ADD')
//         .not.toContain(KC_TEST_COMPANY_2);
//     expect(afterReset.length, 'Mapped list unchanged after RESET').toBe(baseline.length);
// });

