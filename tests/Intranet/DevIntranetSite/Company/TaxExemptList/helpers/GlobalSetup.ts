// GlobalSetup.ts
import { chromium, BrowserContext, Page, test } from '@playwright/test';
import * as path from 'path';
import { GridLocators } from '../../../../../../Common/CommonLocators/gridLocators';
import { CommonPaginationLocators } from '../../../../../../Common/CommonLocators/paginationLocators';
import { CommonFunctions } from '../../../../../../Common/CommonFunctions/commonFunctions';
import { CommonPaginationFunctions } from '../../../../../../Common/CommonFunctions/paginationFunctions';
import { CommonFilterLocators } from '../../../../../../Common/CommonLocators/filterLocators';
import { ThisPageLocators } from './Other';
import { Functions } from '../Utils/functions';

export async function defaultBrowser() {
  const browser = await chromium.launchPersistentContext(path.resolve('Downloads', 'TemporaryDownloads', 'BrowserProfile'), { headless: false, channel: 'msedge', ignoreHTTPSErrors: true });
  const page = await browser.newPage();
  const Testtime = test.setTimeout(900000);

  const gridLocators = new GridLocators(page);
  const paginationLocators = new CommonPaginationLocators(page);
  const paginationFunctions = new CommonPaginationFunctions(page);
  const filterLocators = new CommonFilterLocators(page);
  const functions = new CommonFunctions(page, filterLocators, paginationLocators, gridLocators);
  const thisPageLocators = new ThisPageLocators(page);
  const thisPageFunctions = new Functions(page, paginationLocators, gridLocators, thisPageLocators, functions);

  return { browser, page, Testtime, gridLocators, paginationLocators, paginationFunctions, functions, thisPageLocators, thisPageFunctions };
}

export async function siteDateFormat(date: Date): Promise<string> {
  const month = date.getMonth() + 1; // months are 0-based
  const day = date.getDate();
  const year = date.getFullYear();
  return `${month}/${day}/${year}`;
}
