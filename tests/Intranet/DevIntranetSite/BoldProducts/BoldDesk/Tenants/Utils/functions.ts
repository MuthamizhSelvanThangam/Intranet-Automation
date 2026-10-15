import { Page, Locator, expect } from "@playwright/test";
import {GridLocators} from '../../../../../../../Common/CommonLocators/gridLocators'
import { ThisPageFilter } from "../helpers/filter";
import { ThisPageLocators } from "../helpers/btn&more";
import { ThisPageTab } from "../helpers/tab";
import {CommonPaginationLocators} from '../../../../../../../Common/CommonLocators/paginationLocators'
import { CommonFunctions } from "Common/CommonFunctions/commonFunctions";
import { site } from "./weblink";
import * as XLSX from 'xlsx';
import * as path from 'path';
import console from 'console';


export  class ThisPageFunctions {
     constructor(
        private page: Page,
        private filter: ThisPageFilter,
        private paginationLocators: CommonPaginationLocators,
        private thisPageLocators: ThisPageLocators,
        private thisPageTab: ThisPageTab,
        private gridLocators: GridLocators,
        private functions: CommonFunctions
    )  {
    }


    public async waitUtilLoad(): Promise<void> {

    const spinner = this.page.locator('.e-spin-hide').first();

    await spinner.waitFor({
        state: 'hidden',
        timeout: 3000
    });

    await this.page.waitForTimeout(5000);

}




    async dataContainsInColumn(ColumnNo: Number, emptyColumn: string[]) {



        const isFirstPage = await this.page.locator('.e-currentitem').first().getByText('1').isVisible();

        if (!isFirstPage) {
            await this.navigateToFirstPage();
        }

        let totalRecords = Number(
            await this.paginationLocators.totalNoOfItem.innerText()
        );

        while (totalRecords > 0) {

            const rows = await this.page.locator(`//*[@id="gridcollection_content_table"]/tbody/tr/td[${ColumnNo}]`).allInnerTexts();

            emptyColumn.push(...rows);

            totalRecords -= rows.length;

            if (totalRecords <= 0) {
                break;
            }

            await this.clickAndWait(this.paginationLocators.goToNextPageBtn);
            await this.waitUtilLoad();


        }

        await this.navigateToFirstPage();
        await this.waitUtilLoad();


    }






async SiteDataInArray(siteCustomerName: string[] = [], siteTenantId: string[] = [], siteCreatedOn: string[] = [], siteKnownCompany: string[] = [],
        siteCountry: string[] = [], siteStatus: string[] = [], sitePlanName: string[] = [], siteRegion: string[] = [],
        siteSignUpPlatForm: string[] = [], sitePricing: string[] = [], siteIsActiveTenant: string[] = [], siteIsPausedTenant: string[] = [], siteNoOfSign: string[] = [],
        siteNoOfUsers: string[] = [], siteCompany: string[] = [], siteCreatedBy: string[] = []) {
        let TotalNoOfItem = Number(await this.page.locator('#record-total').innerText());
        let total = 0;
        let Index = 0;
        let noOfCells = await this.page.locator(`//*[@id="gridcollection_content_table"]/tbody/tr/td[1]`).count();

        while (TotalNoOfItem >= 0) {
            await this.page.waitForTimeout(4000)
            noOfCells = await this.page.locator(`//*[@id="gridcollection_content_table"]/tbody/tr/td[1]`).count();
            let n = 0;
            total += noOfCells;

            while (noOfCells > n) {
                siteCustomerName[Index] = String(await this.page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[1]').nth(n).innerText());
                siteTenantId[Index] = String(await this.page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[2]').nth(n).innerText());
                siteCreatedOn[Index] = String(await this.page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[3]').nth(n).innerText());
                siteKnownCompany[Index] = String(await this.page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[4]').nth(n).innerText());
                siteCountry[Index] = String(await this.page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[5]').nth(n).innerText());
                siteStatus[Index] = String(await this.page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[6]').nth(n).innerText());
                sitePlanName[Index] = String(await this.page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[7]').nth(n).innerText());
                siteRegion[Index] = String(await this.page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[8]').nth(n).innerText());
                siteSignUpPlatForm[Index] = String(await this.page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[9]').nth(n).innerText());
                sitePricing[Index] = String(await this.page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[10]').nth(n).innerText());
                siteIsActiveTenant[Index] = String(await this.page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[11]').nth(n).innerText());
                siteIsPausedTenant[Index] = String(await this.page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[12]').nth(n).innerText());
                siteNoOfSign[Index] = String(await this.page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[13]').nth(n).innerText());
                siteNoOfUsers[Index] = String(await this.page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[14]').nth(n).innerText());
                siteCompany[Index] = String(await this.page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[15]').nth(n).innerText());
                siteCreatedBy[Index] = String(await this.page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[16]').nth(n).innerText());
                Index++;
                n++;
            }


            await this.page.locator('//*[@id="gridcollection"]/div[6]/div[3]/div[6]').click();
            await this.page.waitForTimeout(5000)

            TotalNoOfItem = TotalNoOfItem - 50

        }

    }






    async dataContainsInAllColumn(ColumnNo: Number, emptyColumn: string[]) {
        let TotalNoOfItem = Number(await this.page.locator('#record-total').innerText());
        let total = 0;
        let Index = 0;
        let noOfCells = await this.page.locator(`//*[@id="gridcollection_content_table"]/tbody/tr/td[${ColumnNo}]`).count();

        while (TotalNoOfItem >= 0) {
            noOfCells = await this.page.locator(`//*[@id="gridcollection_content_table"]/tbody/tr/td[${ColumnNo}]`).count();
            let n = 0;
            total += noOfCells;

            while (noOfCells > n) {
                emptyColumn[Index] = String(await this.page.locator(`//*[@id="gridcollection_content_table"]/tbody/tr[${Index}]`).nth(n).innerText());
                Index++;
                n++;
            }


            await this.page.locator('//*[@id="gridcollection"]/div[6]/div[3]/div[6]').click();
            await this.page.waitForTimeout(5000)

            TotalNoOfItem = TotalNoOfItem - 50

        }


    }

    // Click + 500ms app reaction buffer
    async clickAndWait(locator: Locator): Promise<void> {
        await locator.waitFor({ state: 'visible' });
        await locator.click();
        await this.page.waitForTimeout(500);
    }

    // Hover + 500ms app reaction buffer
    async hoverAndWait(locator: Locator): Promise<void> {
        await locator.waitFor({ state: 'visible' });
        await locator.hover();
        await this.page.waitForTimeout(500);
    }

    // Major operation processing wait
    async waitForProcessing(): Promise<void> {
        await this.page.waitForTimeout(5000);
    }

    // Open a filter dialog, fetch its dropdown options, close dialog
    async fetchFilterOptions(nthFilter: number): Promise<string[]> {

        await this.clickAndWait(this.filter.filterBtn);

        await this.filter.OpenDropdown
            .nth(nthFilter)
            .waitFor({ state: 'visible' });

        await this.filter.OpenDropdown
            .nth(nthFilter)
            .click();

        await this.page.waitForTimeout(500);

        await this.filter.dialogBox
            .nth(1)
            .waitFor({ state: 'visible' });

        const optionsText = await this.filter.dialogBox
            .nth(1)
            .innerText();

        const options = optionsText
            .split('\n')
            .map((x: string) => x.trim());

        await this.clickAndWait(
            this.filter.closeMoreFilterDialog
        );

        await this.filter.dialogBox
            .nth(1)
            .waitFor({ state: 'hidden' });

        await this.waitForProcessing();

        return options;
    }

    // Switch tab
    async switchTab(tabLocator: Locator): Promise<void> {

        await tabLocator.waitFor({ state: 'visible' });

        await tabLocator.click();

        await this.page.waitForTimeout(500);

        await this.page
            .waitForLoadState('networkidle')
            .catch(() => { });

        await this.page.waitForTimeout(2000);
    }


    filterPlanNameFromPlanColumn(PlanColumnData: string[]): string[] {

        const normalizePlan = (value: string) => value.replace(/\s*\((Monthly|Yearly|Half-Yearly|Quarterly|Custom)\)/gi, '').trim();
        PlanColumnData = PlanColumnData.map(value => normalizePlan(value));

        return PlanColumnData
    }


    // Apply dropdown filter
    async applyDropdownFilter(
        nthFilter: number,
        currentOption: string,
        useGetByText: boolean = true
    ): Promise<void> {

        await this.clickAndWait(this.filter.filterBtn);

        await this.filter.FilterPlaceholders
            .nth(nthFilter)
            .waitFor({ state: 'visible' });

        await this.hoverAndWait(
            this.filter.FilterPlaceholders.nth(nthFilter)
        );

        const clearFilter = this.filter.clearFilter.nth(nthFilter);

        if (await clearFilter.isVisible()) {
            await clearFilter.click();
            await this.page.waitForTimeout(5000)
        }

        await this.filter.OpenDropdown.nth(nthFilter).waitFor({ state: 'visible' });

        await this.filter.OpenDropdown.nth(nthFilter).click();

        await this.page.waitForTimeout(500);

        await this.filter.dialogBox.nth(1).waitFor({ state: 'visible' });

        const optionLocator = this.filter.dialogBox.nth(1).getByText(currentOption, {exact: true}).nth(0);

        if (useGetByText) {
            await optionLocator.waitFor({
                state: 'visible'
            });
        }

        await optionLocator.click();

        await this.page.waitForTimeout(500);

        await this.clickAndWait(
            this.filter.closeMoreFilterDialog
        );

        await this.filter.dialogBox
            .nth(1)
            .waitFor({
                state: 'hidden',
                timeout: 5000
            });

        await this.waitForProcessing();
    }

    // Navigate to first page
    async navigateToFirstPage(): Promise<void> {

        await this.paginationLocators.FirstPageBtn
            .waitFor({ state: 'visible' });

        await this.paginationLocators.FirstPageBtn.click();

        await this.page.waitForTimeout(500);

        await this.page
            .waitForLoadState('networkidle')
            .catch(() => { });

        await this.page.waitForTimeout(2000);
    }

    // Full reload
    async fullReload(): Promise<void> {

        await this.page.reload({
            waitUntil: 'networkidle'
        });

        await this.page.waitForTimeout(5000);
    }

    // Simple reload
    async simpleReload(): Promise<void> {

        await this.page.reload();

        await this.page
            .waitForLoadState('networkidle')
            .catch(() => { });

        await this.page.waitForTimeout(2000);
    }



}