// GlobalSetup.ts
// Shared browser + Common objects come from Common/PageFactory.ts.
// This file only adds what is specific to the CustomerList page.
//
// NOTE - CustomerList uses its own key names (kept exactly as before so the
// specs do not change):
//   table                    = the shared GridLocators
//   commonPaginationLocators = the shared CommonPaginationLocators
//   commonPaginationFunctions= the shared CommonPaginationFunctions
//   moreLocators             = the shared CommonFunctions
//   functions                = THIS page's own Functions class
import { createCommonPage } from '../../../../../../Common/PageFactory';
import {ThisPageFilter} from '../helpers/Filter'
import {Tab} from '../helpers/Tab'
import  {Functions} from '../Utils/functions'

export async function defaultBrowser() {
  const common = await createCommonPage();
  const { browser, page, Testtime } = common;

  const table = common.gridLocators;
  const commonPaginationLocators = common.paginationLocators;
  const commonPaginationFunctions = common.paginationFunctions;
  const moreLocators = common.functions;

  const thisPageFilter = new ThisPageFilter(page);
  const tab = new Tab(page);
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
