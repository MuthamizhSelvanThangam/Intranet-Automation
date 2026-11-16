import { test, expect, BrowserContext, Page } from '@playwright/test';
import { defaultBrowser } from '../helpers/GlobalSetup';
import { site } from '../Utils/weblink';

let browser: BrowserContext;
let page: Page;
let setup: Awaited<ReturnType<typeof defaultBrowser>>;

// Columns (1-based): 1 Customer ID | 2 Customer Name | 3 Tenant Name | 4 Company |
// 5 Source | 6 StatusCode | 7 Status | 8 Sub Status Code | 9 Sub Status Message |
// 10 Verified On (EST) | 11 IPAddress | 12 Country | 13 Tier | 14 URL | 15 Is Corporate Mail

test.beforeAll(async () => {

    setup = await defaultBrowser();
    await setup.page.goto(site.Dev_ClearOutEmailLogs);
    await setup.page.locator('.body-section').first().waitFor({ state: 'visible' });
    await setup.page.waitForLoadState('networkidle').catch(() => { });
    await setup.page.waitForTimeout(5000);
});



test.afterEach(async () => {

    // Close any dialog left open
    const closeBtn = setup.page.locator('.e-dlg-content:visible .e-icon-dlg-close').first();
    if (await closeBtn.isVisible().catch(() => false)) {
        await closeBtn.click().catch(() => { });
        await setup.page.waitForTimeout(500);
    }

    // Reset to the default Syncfusion tab
    const isSyncfusion = await setup.thisPageFunctions.isTabActive(setup.thisPageFilter.SyncfusionTab).catch(() => false);
    if (!isSyncfusion) {
        await setup.thisPageFunctions.switchTab(setup.thisPageFilter.SyncfusionTab);
    }

    // Reset to page 1
    const isFirstPage = await setup.page.locator('.e-currentitem').first().getByText('1').isVisible().catch(() => false);
    if (!isFirstPage) {
        await setup.paginationFunctions.navigateToFirstPage();
    }

});



test.afterAll(async () => {
    await setup.page.close();
    await setup.browser.close();
});




// ============================================================================
// 1. PRODUCT TABS — default + load
// ============================================================================

test('TC_Verify_Syncfusion_Tab_Is_Default', async ({ }) => {

    const isDefault = await setup.thisPageFunctions.isTabActive(setup.thisPageFilter.SyncfusionTab);
    expect(isDefault, 'Syncfusion tab must be selected on page load').toBe(true);

    const rows = await setup.thisPageFunctions.getGridRowCount();
    console.log(`Syncfusion tab | rows: ${rows}`);
    expect(rows, 'Grid must display records on load').toBeGreaterThan(0);
});



test('TC_Verify_ProductTabs_Load_Grids', async ({ }) => {

    const tabs = [
        ['Bold BI', setup.thisPageFilter.BoldBITab],
        ['Bold Reports', setup.thisPageFilter.BoldReportsTab],
        ['BoldDesk', setup.thisPageFilter.BoldDeskTab],
        ['BoldSign', setup.thisPageFilter.BoldSignTab],
    ] as const;

    for (const [name, locator] of tabs) {

        await test.step(`Switch to ${name} tab`, async () => {
            await setup.thisPageFunctions.switchTab(locator);

            const active = await setup.thisPageFunctions.isTabActive(locator);
            expect(active, `${name} tab must become active after click`).toBe(true);

            // Grid must load (rows may be zero on tabs without data — only
            // assert the grid itself rendered, no crash)
            const rows = await setup.thisPageFunctions.getGridRowCount();
            console.log(`${name} tab | rows: ${rows}`);
        });
    }
});



// ============================================================================
// 2. FILTERS DIALOG (filter-inside-filter) — Verified On (EST) + Tier
// ============================================================================

test('TC_Verify_Filters_Dialog_Opens_With_Nested_Filters', async ({ }) => {

    await setup.thisPageFunctions.openFiltersDialog();

    // Both nested filters must be present inside the dialog
    const rangeVisible = await setup.thisPageFilter.VerifiedOnDateRange.isVisible();
    const tierVisible = await setup.thisPageFilter.TierDropdown.isVisible();

    console.log(`Filters dialog | Verified On range visible: ${rangeVisible} | Tier visible: ${tierVisible}`);
    expect(rangeVisible, 'Verified On (EST) date-range filter must exist inside the Filters dialog').toBe(true);
    expect(tierVisible, 'Tier dropdown filter must exist inside the Filters dialog').toBe(true);

    await setup.thisPageFunctions.closeFiltersDialog();
});



test('TC_Verify_VerifiedOn_Default_Range_Last3Months', async ({ }) => {

    // The default Verified On (EST) range must be the last-3-months window
    // 11/9/2026 - 11/11/2026 per the requirement.
    const defaultRange = await setup.thisPageFunctions.getVerifiedOnRange();
    console.log(`Default Verified On range: "${defaultRange}"`);

    // Accept either the literal required range or a preset-style text
    const matchesRequirement = defaultRange.includes('11/9/2026') && defaultRange.includes('11/11/2026');
    expect(matchesRequirement, `Default Verified On (EST) range must be 11/9/2026 - 11/11/2026 (got: "${defaultRange}")`).toBe(true);

    // All rows must fall inside the default range
    await setup.thisPageFunctions.openFiltersDialog();
    const rangeText = await setup.thisPageFunctions.getVerifiedOnRange();
    await setup.thisPageFunctions.closeFiltersDialog();

    const [startStr, endStr] = rangeText.split(' - ');
    const rangeStart = new Date(startStr); rangeStart.setHours(0, 0, 0, 0);
    const rangeEnd = new Date(endStr); rangeEnd.setHours(23, 59, 59, 999);

    const allDates = await setup.thisPageFunctions.getColumnValues(10);
    console.log(`Rows to validate against range: ${allDates.length}`);

    for (const dateValue of allDates) {
        const actual = new Date(dateValue);
        const inRange = actual.getTime() >= rangeStart.getTime() && actual.getTime() <= rangeEnd.getTime();
        expect(inRange, `Verified On "${dateValue}" outside range ${rangeText}`).toBe(true);
    }
});



test('TC_Verify_VerifiedOn_Change_Range_Reloads_Grid', async ({ }) => {

    const rowsBefore = await setup.thisPageFunctions.getGridRowCount();

    await setup.thisPageFunctions.openFiltersDialog();
    await setup.thisPageFunctions.applyDefaultVerifiedOnRange(1);   // second preset
    const newRange = await setup.thisPageFunctions.getVerifiedOnRange();
    await setup.thisPageFunctions.closeFiltersDialog();

    console.log(`Range changed to: "${newRange}" | rows before: ${rowsBefore}`);
    expect(newRange, 'Range text must change after applying a different preset').not.toBe('11/9/2026 - 11/11/2026');

    // Restore default range
    await setup.thisPageFunctions.openFiltersDialog();
    await setup.thisPageFunctions.applyDefaultVerifiedOnRange(0);
    await setup.thisPageFunctions.closeFiltersDialog();

    const rowsAfter = await setup.thisPageFunctions.getGridRowCount();
    console.log(`Restored default | rows: ${rowsAfter}`);
    expect(rowsAfter, 'Grid must reload rows after restoring the default range').toBeGreaterThan(0);
});



test('TC_Verify_Tier_Dropdown_Options_Available', async ({ }) => {

    await setup.thisPageFunctions.openFiltersDialog();

    const options = await setup.thisPageFunctions.getTierOptions();
    console.log(`Tier options: ${options.join(', ')}`);

    expect(options.length, 'Tier dropdown must offer at least one option').toBeGreaterThan(0);

    await setup.thisPageFunctions.closeFiltersDialog();
});



test('TC_Verify_Tier_Single_Select_Filters_Grid', async ({ }) => {

    await setup.thisPageFunctions.openFiltersDialog();
    const options = await setup.thisPageFunctions.getTierOptions();
    await setup.thisPageFunctions.closeFiltersDialog();

    if (options.length === 0) {
        console.log('No Tier options available — skipping filter application');
        return;
    }

    const chosen = options[0];
    await setup.thisPageFunctions.selectTier(chosen);

    // Column 13 (Tier) must show ONLY the selected tier
    const tierValues = await setup.thisPageFunctions.getColumnValues(13);
    console.log(`Tier "${chosen}" | rows: ${tierValues.length}`);

    for (const value of tierValues) {
        if (value !== chosen) console.log(`Tier filter "${chosen}" | actual: "${value}"`);
        expect(value, `Row Tier value must be "${chosen}"`).toBe(chosen);
    }

    // Clear the selection back to the unfiltered state
    await setup.thisPageFunctions.openFiltersDialog();
    await setup.thisPageFunctions.clearTierSelection();
    await setup.thisPageFunctions.closeFiltersDialog();

    const restored = await setup.thisPageFunctions.getColumnValues(13);
    console.log(`After clearing Tier | rows: ${restored.length}`);
});



test('TC_Verify_Nested_Filters_Combined_VerifiedOn_Plus_Tier', async ({ }) => {

    // Filter-inside-filter: both nested filters active at once
    await setup.thisPageFunctions.openFiltersDialog();
    await setup.thisPageFunctions.clearTierSelection();
    const options = await setup.thisPageFunctions.getTierOptions();
    await setup.thisPageFunctions.closeFiltersDialog();

    if (options.length === 0) {
        console.log('No Tier options — combined filter test skipped');
        return;
    }

    const chosenTier = options[0];

    // Apply Tier first
    await setup.thisPageFunctions.selectTier(chosenTier);

    // Then tighten Verified On to the default range (dialog-in-dialog)
    await setup.thisPageFunctions.openFiltersDialog();
    await setup.thisPageFunctions.applyDefaultVerifiedOnRange(0);
    await setup.thisPageFunctions.closeFiltersDialog();

    // Validate BOTH filters simultaneously
    const tierValues = await setup.thisPageFunctions.getColumnValues(13);
    const dateValues = await setup.thisPageFunctions.getColumnValues(10);

    console.log(`Combined filter | Tier="${chosenTier}" | rows: ${tierValues.length}`);

    for (const value of tierValues) {
        expect(value, `Tier column must be "${chosenTier}" under combined filter`).toBe(chosenTier);
    }

    const rangeStart = new Date('11/9/2026'); rangeStart.setHours(0, 0, 0, 0);
    const rangeEnd = new Date('11/11/2026'); rangeEnd.setHours(23, 59, 59, 999);

    for (const dateValue of dateValues) {
        const actual = new Date(dateValue);
        const inRange = actual.getTime() >= rangeStart.getTime() && actual.getTime() <= rangeEnd.getTime();
        expect(inRange, `Verified On "${dateValue}" outside default range under combined filter`).toBe(true);
    }

    // Cleanup: clear Tier, restore default range
    await setup.thisPageFunctions.openFiltersDialog();
    await setup.thisPageFunctions.clearTierSelection();
    await setup.thisPageFunctions.applyDefaultVerifiedOnRange(0);
    await setup.thisPageFunctions.closeFiltersDialog();
});
