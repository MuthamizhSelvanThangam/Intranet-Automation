import { test, expect } from '@playwright/test';
import { defaultBrowser } from '../helpers/GlobalSetup';
import { site } from '../Utils/weblink';
import { BASE_RANGE, formatSiteDate, parseGridDate, parseRange } from '../Utils/functions';

/**
 * Opp. Closed Date range validation — this page's equivalent of the BoldBI "Created On" filter.
 * These are the only tests that do NOT use 06/01/2020 - 01/31/2027: each moves the range to a
 * preset or a custom range and checks the textbox text plus every row's Opportunity Closed Date.
 * afterEach puts the base range back.
 *
 * Presets: Today | Yesterday | Last 3 Days | This Month | Last Month | Current Year | Custom Range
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


// Expected start and accepted end date(s) of each preset.
// TODO verify: "This Month" and "Current Year" may end today or on the last day of the period; both are accepted.
const now = new Date();
const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
const presets = [
    { name: 'Today', start: today, ends: [today] },
    { name: 'Yesterday', start: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1), ends: [new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1)] },
    { name: 'Last 3 Days', start: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 2), ends: [today] },
    { name: 'This Month', start: new Date(today.getFullYear(), today.getMonth(), 1), ends: [today, new Date(today.getFullYear(), today.getMonth() + 1, 0)] },
    { name: 'Last Month', start: new Date(today.getFullYear(), today.getMonth() - 1, 1), ends: [new Date(today.getFullYear(), today.getMonth(), 0)] },
    { name: 'Current Year', start: new Date(today.getFullYear(), 0, 1), ends: [today, new Date(today.getFullYear(), 11, 31)] },
];


test('TC_Verify_Default_Range_Is_A_Valid_Range', async () => {

    // TODO: assert the exact default once the expected default range is confirmed.
    await setup.page.reload();
    await setup.page.locator('.body-section').first().waitFor({ state: 'visible' });
    await setup.thisPageFunctions.waitGridReady();

    const range = await setup.thisPageFunctions.getAppliedRange();
    console.log(`Default Opp. Closed Date range: ${range}`);

    expect(range).toMatch(/^\d{1,2}\/\d{1,2}\/\d{4} - \d{1,2}\/\d{1,2}\/\d{4}$/);
    const { start, end } = parseRange(range);
    expect(start.getTime()).toBeLessThanOrEqual(end.getTime());

    await setup.thisPageFunctions.expectClosedDatesInRange(range);
});


for (const preset of presets) {

    test(`TC_Verify_OppClosedDate_Range_${preset.name.replace(/\s+/g, '')}`, async () => {

        await setup.thisPageFunctions.openFiltersDialog();
        await setup.thisPageFunctions.clickAndWait(setup.thisPageFilter.calendarIcon);
        await setup.thisPageFunctions.clickAndWait(setup.thisPageFilter.preset(preset.name));
        await setup.thisPageFunctions.applyRangePopupIfOpen();
        const actualRange = await setup.thisPageFunctions.readRangeInDialog();
        await setup.thisPageFunctions.closeFiltersDialog();

        const accepted = preset.ends.map(end => `${formatSiteDate(preset.start)} - ${formatSiteDate(end)}`);
        console.log(`${preset.name} | Actual: ${actualRange} | Accepted: ${accepted.join('  or  ')}`);
        expect(accepted, `Range shown for "${preset.name}"`).toContain(actualRange);

        await setup.thisPageFunctions.expectClosedDatesInRange(actualRange);
    });
}


test('TC_Verify_OppClosedDate_Range_Custom', async () => {

    const customRange = '1/1/2025 - 12/31/2025';

    await setup.thisPageFunctions.setOppClosedRange(customRange);

    expect(await setup.thisPageFunctions.getAppliedRange()).toBe(customRange);
    await setup.thisPageFunctions.expectClosedDatesInRange(customRange);
});


test('TC_Verify_OppClosedDate_Range_Custom_Spanning_Leap_Day', async () => {

    const customRange = '2/28/2024 - 3/1/2024';

    await setup.thisPageFunctions.setOppClosedRange(customRange);

    expect(await setup.thisPageFunctions.getAppliedRange()).toBe(customRange);
    await setup.thisPageFunctions.expectClosedDatesInRange(customRange);
});


test('TC_Verify_Custom_Range_Preset_Opens_Calendar_With_Apply_And_Cancel', async () => {

    await setup.thisPageFunctions.openFiltersDialog();
    await setup.thisPageFunctions.clickAndWait(setup.thisPageFilter.calendarIcon);
    await setup.thisPageFunctions.clickAndWait(setup.thisPageFilter.preset('Custom Range'));

    await expect(setup.thisPageFilter.rangeApplyBtn).toBeVisible();
    await expect(setup.thisPageFilter.rangeCancelBtn).toBeVisible();

    await setup.thisPageFilter.rangeCancelBtn.click();
    await setup.thisPageFunctions.closeFiltersDialog();
});


test('TC_Verify_Cancel_In_Calendar_Keeps_Applied_Range', async () => {

    await setup.thisPageFunctions.openFiltersDialog();
    const before = await setup.thisPageFunctions.readRangeInDialog();

    await setup.thisPageFunctions.clickAndWait(setup.thisPageFilter.calendarIcon);
    await setup.thisPageFunctions.clickAndWait(setup.thisPageFilter.preset('Custom Range'));
    await setup.thisPageFilter.rangeCancelBtn.click();

    expect(await setup.thisPageFunctions.readRangeInDialog()).toBe(before);
    await setup.thisPageFunctions.closeFiltersDialog();
});


test('TC_Verify_Calendar_Header_Shows_Start_End_And_Day_Count', async () => {

    await setup.thisPageFunctions.openFiltersDialog();
    await setup.thisPageFunctions.clickAndWait(setup.thisPageFilter.calendarIcon);

    const { start, end } = parseRange(BASE_RANGE);
    const days = Math.round((Date.UTC(end.getFullYear(), end.getMonth(), end.getDate())
        - Date.UTC(start.getFullYear(), start.getMonth(), start.getDate())) / 86400000) + 1; // 2436 for the base range

    const startText = String(await setup.thisPageFilter.rangeStartLabel.innerText()).trim();
    const endText = String(await setup.thisPageFilter.rangeEndLabel.innerText()).trim();
    const daysText = String(await setup.thisPageFilter.rangeDaysLabel.innerText()).trim();
    console.log(`Calendar header: ${startText} -> ${endText} (${daysText})`);

    expect(parseGridDate(startText).getTime()).toBe(start.getTime());
    expect(parseGridDate(endText).getTime()).toBe(new Date(end.getFullYear(), end.getMonth(), end.getDate()).getTime());
    expect(daysText).toContain(String(days));

    await setup.thisPageFilter.rangeCancelBtn.click();
    await setup.thisPageFunctions.closeFiltersDialog();
});
