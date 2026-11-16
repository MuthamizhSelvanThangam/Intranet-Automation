import { Page } from '@playwright/test';
import { PageActions } from '../../../../../../Common/PageActions';
import { CommonFunctions } from '../../../../../../Common/CommonFunctions/commonFunctions';
import { CommonPaginationLocators } from '../../../../../../Common/CommonLocators/paginationLocators';
import { GridLocators } from '../../../../../../Common/CommonLocators/gridLocators';
import { ThisPageFilter } from '../helpers/Filter';
import { ThisPageLocators } from '../helpers/Other';

/**
 * functions.ts - actions that ONLY the PAGE_NAME page needs.
 *
 * Already inherited from PageActions (do NOT rewrite them here):
 *   clickAndWait, hoverAndWait, waitForProcessing,
 *   navigateToFirstPage, fullReload, simpleReload
 *
 * Already available in `common` (CommonFunctions):
 *   dataContainsInColumn(columnNo, array) ... and more - check Common/ first.
 */
export class ThisPageFunctions extends PageActions {

    constructor(
        page: Page,
        private filter: ThisPageFilter,
        private pagination: CommonPaginationLocators,
        private locators: ThisPageLocators,
        private grid: GridLocators,
        private common: CommonFunctions,
    ) {
        super(page, pagination.FirstPageBtn);   // must stay the first line
    }

    /** Example page action - replace or delete. */
    async getGridRowCount(): Promise<number> {
        return await this.page.locator('//*[@id="gridcollection_content_table"]/tbody/tr').count();
    }
}
