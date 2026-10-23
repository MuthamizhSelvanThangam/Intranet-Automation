import { test, expect, BrowserContext, Page, chromium } from '@playwright/test';
import * as path from 'path';
import { GridLocators } from '../../../../../../../Common/CommonLocators/gridLocators';
import { CommonPaginationLocators } from '../../../../../../../Common/CommonLocators/paginationLocators';
import { CommonFunctions } from '../../../../../../../Common/CommonFunctions/commonFunctions';
import { CommonPaginationFunctions } from '../../../../../../../Common/CommonFunctions/paginationFunctions';
import { CommonFilterLocators} from '../../../../../../../Common/CommonLocators/filterLocators'
import { ThisPageFilter } from '../helpers/filter'
import { ThisPageTab } from '../helpers/tab';
import { ThisPageFunctions } from '../Utils/functions';
import { site} from '../Utils/weblink';
import { ThisPageLocators } from '../helpers/btn&more';



export async function defaultBrowser() {
  const browser = await chromium.launchPersistentContext(path.resolve('Downloads', 'TemporaryDownloads', 'BrowserProfile'), { headless: false, channel: 'msedge', ignoreHTTPSErrors: true });
  const page = await browser.newPage();
  const Testtime = test.setTimeout(900000);
  const gridLocators = new GridLocators(page);
  const paginationFunctions = new CommonPaginationFunctions(page);
  const paginationLocators = new CommonPaginationLocators(page);
  const filterLocators = new CommonFilterLocators(page);
  const functions = new CommonFunctions(page, filterLocators, paginationLocators, gridLocators);

  const thisPageFilter = new ThisPageFilter(page);
  const thisPageTab = new ThisPageTab(page);
  const thisPageLocators = new ThisPageLocators(page);
  const thisPageFunctions = new ThisPageFunctions(page, thisPageFilter, paginationLocators, thisPageLocators, thisPageTab, gridLocators, functions);
  return {browser, page, Testtime, gridLocators,paginationFunctions, paginationLocators, filterLocators, functions, thisPageFilter, thisPageTab, thisPageLocators, thisPageFunctions};
}
