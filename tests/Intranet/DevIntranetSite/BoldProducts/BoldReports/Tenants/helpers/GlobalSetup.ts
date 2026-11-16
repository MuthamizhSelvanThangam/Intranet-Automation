// GlobalSetup.ts
// Shared browser + Common objects come from Common/PageFactory.ts.
// This file only adds what is specific to the BoldReports Tenants page.
import { createCommonPage } from '../../../../../../../Common/PageFactory';
import { ThisPageFilter } from '../helpers/filter'
import { ThisPageTab } from '../helpers/tab';
import { ThisPageFunctions } from '../Utils/functions';
import { ThisPageLocators } from '../helpers/btn&more';

export async function defaultBrowser() {
  const { browser, page, Testtime, gridLocators, paginationLocators, paginationFunctions, filterLocators, functions } = await createCommonPage();

  const thisPageFilter = new ThisPageFilter(page);
  const thisPageTab = new ThisPageTab(page);
  const thisPageLocators = new ThisPageLocators(page);
  const thisPageFunctions = new ThisPageFunctions(page, thisPageFilter, paginationLocators, thisPageLocators, thisPageTab, gridLocators, functions);

  // Same keys as before - specs destructure these names.
  return {browser, page, Testtime, gridLocators,paginationFunctions, paginationLocators, filterLocators, functions, thisPageFilter, thisPageTab, thisPageLocators, thisPageFunctions};
}
