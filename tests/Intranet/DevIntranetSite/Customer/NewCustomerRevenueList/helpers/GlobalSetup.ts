// GlobalSetup.ts
// Shared browser + Common objects come from Common/PageFactory.ts.
// This file only adds what is specific to the New Customer Revenue List page.
import { createCommonPage } from '../../../../../../Common/PageFactory';
import { ThisPageFilter } from './Filter';
import { ThisPageLocators } from './Other';
import { ThisPageFunctions } from '../Utils/functions';

export async function defaultBrowser() {
  const { browser, page, Testtime, gridLocators, paginationLocators, paginationFunctions, functions } = await createCommonPage();

  const thisPageFilter = new ThisPageFilter(page);
  const thisPageLocators = new ThisPageLocators(page);
  const thisPageFunctions = new ThisPageFunctions(page, thisPageFilter, paginationLocators, thisPageLocators, gridLocators);

  return { browser, page, Testtime, gridLocators, paginationLocators, paginationFunctions, functions, thisPageFilter, thisPageLocators, thisPageFunctions };
}
