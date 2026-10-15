import { Page } from '@playwright/test';
import { CommonPaginationLocators } from '../CommonLocators/paginationLocators';

export class CommonPaginationFunctions {

    page: Page;
    pagination: CommonPaginationLocators;

    constructor(page: Page) {

        this.page = page;
        this.pagination = new CommonPaginationLocators(page);
    }

    // Navigate to first page
    async navigateToFirstPage(): Promise<void> {

        await this.pagination.FirstPageBtn.waitFor({ state: 'visible' });
        await this.pagination.FirstPageBtn.click();
        await this.page.waitForTimeout(500);
        await this.page.waitForLoadState('networkidle').catch(() => { });
        await this.page.waitForTimeout(5000);

    }


        // Navigate to Last page
        async navigateToLastPage(): Promise<void> {
        await this.pagination.LastPageBtn.waitFor({ state: 'visible' });
        await this.pagination.LastPageBtn.click();
        await this.page.waitForTimeout(500);
        await this.page.waitForLoadState('networkidle').catch(() => { });
        await this.page.waitForTimeout(5000);
    }


    // Navigate to Next page
    async navigateToNextPage(): Promise<void> {

        await this.pagination.NextPageBtn.waitFor({ state: 'visible' });
        await this.pagination.FirstPageBtn.click();
        await this.page.waitForTimeout(500);
        await this.page.waitForLoadState('networkidle').catch(() => { });
        await this.page.waitForTimeout(5000);

    }


        // Navigate to Last page
    async navigateToPreviousPage(): Promise<void> {

        await this.pagination.PreviousPageBtn.waitFor({ state: 'visible' });
        await this.pagination.LastPageBtn.click();
        await this.page.waitForTimeout(500);
        await this.page.waitForLoadState('networkidle').catch(() => { });
        await this.page.waitForTimeout(5000);
    }


}
