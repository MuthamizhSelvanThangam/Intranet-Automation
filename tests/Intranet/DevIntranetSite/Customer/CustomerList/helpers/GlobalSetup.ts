// browserSetup.ts
import { chromium, BrowserContext, Page, test , Browser } from '@playwright/test';
import * as path from 'path';
import {GridLocators} from '../../../../../../Common/CommonLocators/gridLocators'
import {CommonPaginationLocators} from '../../../../../../Common/CommonLocators/paginationLocators'
import {CommonFunctions} from '../../../../../../Common/CommonFunctions/commonFunctions'
import {CommonPaginationFunctions} from '../../../../../../Common/CommonFunctions/paginationFunctions'
import {CommonFilterLocators} from '../../../../../../Common/CommonLocators/filterLocators'
import {ThisPageFilter} from '../helpers/Filter'
import {Tab} from '../helpers/Tab'
import  {Functions} from '../Utils/functions'



export async function defaultBrowser() {
  const browser = await chromium.launchPersistentContext(path.resolve('Downloads', 'TemporaryDownloads', 'BrowserProfile'), { headless: false, channel: 'msedge', ignoreHTTPSErrors: true });
  const page = await browser.newPage();
  const Testtime = test.setTimeout(900000);
  const table = new GridLocators(page);
  const thisPageFilter = new ThisPageFilter(page);
  const filterLocators = new CommonFilterLocators(page);
  const tab = new Tab(page);
  const commonPaginationLocators = new CommonPaginationLocators(page);
  const commonPaginationFunctions = new CommonPaginationFunctions(page);
  const moreLocators = new CommonFunctions(page, filterLocators, commonPaginationLocators, table);
  const functions = new Functions(page, thisPageFilter, commonPaginationLocators, moreLocators, tab, table);
  return {browser, page, Testtime, table, thisPageFilter, tab, commonPaginationLocators, moreLocators, functions, commonPaginationFunctions};
}

 export async function siteDateFormat(date:  Date): Promise<string> {
  const month =  date.getMonth() + 1; // months are 0-based
  const day = date.getDate();
  const year = date.getFullYear();
  // return `${year}-${month}-${day}`;
  return `${month}/${day}/${year}`; 
  
}

 export async function DBDateFormat(date:  Date): Promise<string> {
  const month =  date.getMonth() + 1; // months are 0-based
  const day = date.getDate();
  const year = date.getFullYear();
  return `${month}/${day}/${year}`; 
  
}
