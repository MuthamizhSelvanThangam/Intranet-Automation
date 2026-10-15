// import { Locator, Page } from '@playwright/test';

// export class Functions {
//     constructor(
//         private page: Page,
//         private filter: any,
//         private pagination: any
//     ) { }

//     /* ------------------------------------------------------------------
//      * Reusable synchronization helpers
//      * ------------------------------------------------------------------ */

//     // Click + 500ms app reaction buffer
//     async clickAndWait(locator: Locator): Promise<void> {
//         await locator.waitFor({ state: 'visible' });
//         await locator.click();
//         await this.page.waitForTimeout(500);
//     }

//     // Hover + 500ms app reaction buffer
//     async hoverAndWait(locator: Locator): Promise<void> {
//         await locator.waitFor({ state: 'visible' });
//         await locator.hover();
//         await this.page.waitForTimeout(500);
//     }

//     // Major operation processing wait
//     async waitForProcessing(): Promise<void> {
//         await this.page.waitForTimeout(3000);
//     }

//     // Open a filter dialog, fetch its dropdown options, close dialog
//     async fetchFilterOptions(nthFilter: number): Promise<string[]> {

//         await this.clickAndWait(this.filter.filterBtn);

//         await this.filter.OpenDropdown
//             .nth(nthFilter)
//             .waitFor({ state: 'visible' });

//         await this.filter.OpenDropdown
//             .nth(nthFilter)
//             .click();

//         await this.page.waitForTimeout(500);

//         await this.filter.dialogBox
//             .nth(1)
//             .waitFor({ state: 'visible' });

//         const optionsText = await this.filter.dialogBox
//             .nth(1)
//             .innerText();

//         const options = optionsText
//             .split('\n')
//             .map((x: string) => x.trim());

//         await this.clickAndWait(
//             this.filter.closeMoreFilterDialog
//         );

//         await this.filter.dialogBox
//             .nth(1)
//             .waitFor({ state: 'hidden' });

//         await this.waitForProcessing();

//         return options;
//     }

//     // Switch tab
//     async switchTab(tabLocator: Locator): Promise<void> {

//         await tabLocator.waitFor({ state: 'visible' });

//         await tabLocator.click();

//         await this.page.waitForTimeout(500);

//         await this.page
//             .waitForLoadState('networkidle')
//             .catch(() => { });

//         await this.page.waitForTimeout(2000);
//     }

//     // Apply dropdown filter
//     async applyDropdownFilter(
//         nthFilter: number,
//         currentOption: string,
//         useGetByText: boolean = true
//     ): Promise<void> {

//         await this.clickAndWait(this.filter.filterBtn);

//         await this.filter.FilterPlaceholders
//             .nth(nthFilter)
//             .waitFor({ state: 'visible' });

//         await this.hoverAndWait(
//             this.filter.FilterPlaceholders.nth(nthFilter)
//         );

//         const clearFilter =
//             this.filter.clearFilter.nth(nthFilter);

//         if (await clearFilter.isVisible()) {
//             await clearFilter.click();
//             await this.page.waitForTimeout(500);
//         }

//         await this.filter.OpenDropdown
//             .nth(nthFilter)
//             .waitFor({ state: 'visible' });

//         await this.filter.OpenDropdown
//             .nth(nthFilter)
//             .click();

//         await this.page.waitForTimeout(500);

//         await this.filter.dialogBox
//             .nth(1)
//             .waitFor({ state: 'visible' });

//         const optionLocator =
//             this.filter.dialogBox
//                 .nth(1)
//                 .getByText(currentOption, {
//                     exact: true
//                 });

//         if (useGetByText) {
//             await optionLocator.waitFor({
//                 state: 'visible'
//             });
//         }

//         await optionLocator.click();

//         await this.page.waitForTimeout(500);

//         await this.clickAndWait(
//             this.filter.closeMoreFilterDialog
//         );

//         await this.filter.dialogBox
//             .nth(1)
//             .waitFor({
//                 state: 'hidden',
//                 timeout: 5000
//             });

//         await this.waitForProcessing();
//     }

//     // Navigate to first page
//     async navigateToFirstPage(): Promise<void> {

//         await this.pagination.FirstPageBtn
//             .waitFor({ state: 'visible' });

//         await this.pagination.FirstPageBtn.click();

//         await this.page.waitForTimeout(500);

//         await this.page
//             .waitForLoadState('networkidle')
//             .catch(() => { });

//         await this.page.waitForTimeout(2000);
//     }

//     // Full reload
//     async fullReload(): Promise<void> {

//         await this.page.reload({
//             waitUntil: 'networkidle'
//         });

//         await this.page.waitForTimeout(3000);
//     }

//     // Simple reload
//     async simpleReload(): Promise<void> {

//         await this.page.reload();

//         await this.page
//             .waitForLoadState('networkidle')
//             .catch(() => { });

//         await this.page.waitForTimeout(2000);
//     }
// }