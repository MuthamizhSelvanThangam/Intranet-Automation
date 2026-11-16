// GlobalSetup.ts
// Shared browser + Common objects come from Common/PageFactory.ts.
// This file only adds what is specific to the Fortune500Companies page.
import { createCommonPage } from '../../../../../../Common/PageFactory';
import { ThisPageFilter } from '../helpers/Filter';
import { Tab } from '../helpers/Tab';
import { ThisPageLocators } from '../helpers/Other';
import { Fortune500CompaniesUtils } from '../Utils/Fortune500CompaniesUtils';

export async function defaultBrowser() {
  const { browser, page, Testtime, gridLocators, paginationLocators, paginationFunctions, filterLocators, functions } = await createCommonPage();

  const thisPageFilter = new ThisPageFilter(page);
  const thisPageTab = new Tab(page);
  const thisPageLocators = new ThisPageLocators(page);
  const thisPageFunctions = new Fortune500CompaniesUtils(page, thisPageFilter, paginationLocators, thisPageLocators, thisPageTab, gridLocators, functions);

  // Same keys as before - specs destructure these names.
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
