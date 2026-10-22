// browserSetup.ts
import { chromium, BrowserContext, Page, test , Browser } from '@playwright/test';
import * as path from 'path';
import tableGrid from '../helpers/table'
import Pagination from '../helpers/pagination'
import Filter from '../helpers/filter'
import Tab from '../helpers/tab'
import MoreLocators from '../helpers/btn&more'
import  Functions from '../Utils/functions'



export async function defaultBrowser() {
  const browser = await chromium.launchPersistentContext(path.resolve('Downloads', 'TemporaryDownloads', 'BrowserProfile'), { headless: false, channel: 'msedge', ignoreHTTPSErrors: true });
  const page = await browser.newPage();
  const Testtime = test.setTimeout(900000);
  const table = new tableGrid(page);
  const filter = new Filter(page);
  const tab = new Tab(page);
  const pagination = new Pagination(page);
  const moreLocators = new MoreLocators(page);
  const functions = new Functions(page, filter, pagination, moreLocators, tab, table);
  return {browser, page, Testtime, table, filter, tab, pagination, moreLocators, functions};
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
