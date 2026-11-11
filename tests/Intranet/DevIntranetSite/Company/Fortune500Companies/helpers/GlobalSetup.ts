// browserSetup.ts
import { chromium, BrowserContext, Page, test } from '@playwright/test';
import * as path from 'path';
import { GridLocators } from '../../../../../../Common/CommonLocators/gridLocators';
import { CommonPaginationLocators } from '../../../../../../Common/CommonLocators/paginationLocators';
import { CommonFunctions } from '../../../../../../Common/CommonFunctions/commonFunctions';
import { CommonPaginationFunctions } from '../../../../../../Common/CommonFunctions/paginationFunctions';
import { CommonFilterLocators } from '../../../../../../Common/CommonLocators/filterLocators';
import { ThisPageFilter } from '../helpers/Filter';
import { Tab } from '../helpers/Tab';
import { ThisPageLocators } from '../helpers/Other';
import { Fortune500CompaniesUtils } from '../Utils/Fortune500CompaniesUtils';

export async function defaultBrowser() {
  const browser = await chromium.launchPersistentContext(path.resolve('Downloads', 'TemporaryDownloads', 'BrowserProfile'), { headless: false, channel: 'msedge', ignoreHTTPSErrors: true });
  const page = await browser.newPage();
  const Testtime = test.setTimeout(900000);

  const gridLocators = new GridLocators(page);
  const paginationLocators = new CommonPaginationLocators(page);
  const paginationFunctions = new CommonPaginationFunctions(page);
  const filterLocators = new CommonFilterLocators(page);
  const functions = new CommonFunctions(page, filterLocators, paginationLocators, gridLocators);

  const thisPageFilter = new ThisPageFilter(page);
  const thisPageTab = new Tab(page);
  const thisPageLocators = new ThisPageLocators(page);
  const thisPageFunctions = new Fortune500CompaniesUtils(page, thisPageFilter, paginationLocators, thisPageLocators, thisPageTab, gridLocators, functions);

  return {
    browser, page, Testtime, gridLocators, paginationFunctions, paginationLocators,
    filterLocators, functions, thisPageFilter, thisPageTab, thisPageLocators, thisPageFunctions
  };
}

export async function siteDateFormat(date: Date): Promise<string> {
  const month = date.getMonth() + 1; // months are 0-based
  const day = date.getDate();
  const year = date.getFullYear();
  return `${month}/${day}/${year}`;
}

export async function DBDateFormat(date: Date): Promise<string> {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const year = date.getFullYear();
  return `${month}/${day}/${year}`;
}