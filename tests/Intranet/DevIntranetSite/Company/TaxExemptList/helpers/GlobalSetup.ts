// GlobalSetup.ts
// Shared browser + Common objects come from Common/PageFactory.ts.
// This file only adds what is specific to the TaxExemptList page.
import { createCommonPage } from '../../../../../../Common/PageFactory';
import { ThisPageLocators } from './Other';
import { Functions } from '../Utils/functions';

export async function defaultBrowser() {
  const { browser, page, Testtime, gridLocators, paginationLocators, paginationFunctions, functions } = await createCommonPage();

  const thisPageLocators = new ThisPageLocators(page);
  const thisPageFunctions = new Functions(page, paginationLocators, gridLocators, thisPageLocators, functions);

  // Same keys as before - specs destructure these names.
  return { browser, page, Testtime, gridLocators, paginationLocators, paginationFunctions, functions, thisPageLocators, thisPageFunctions };
}

export async function siteDateFormat(date: Date): Promise<string> {
  const month = date.getMonth() + 1; // months are 0-based
  const day = date.getDate();
  const year = date.getFullYear();
  return `${month}/${day}/${year}`;
}
