import { chromium, test } from '@playwright/test';
import * as path from 'path';
import { GridLocators } from './CommonLocators/gridLocators';
import { CommonPaginationLocators } from './CommonLocators/paginationLocators';
import { CommonFilterLocators } from './CommonLocators/filterLocators';
import { CommonFunctions } from './CommonFunctions/commonFunctions';
import { CommonPaginationFunctions } from './CommonFunctions/paginationFunctions';

/**
 * PageFactory.ts
 * ----------------------------------------------------------------------------
 * The ONE place that does the setup work every page needs. Before this file
 * existed, the same lines were copy-pasted into every page's
 * `helpers/GlobalSetup.ts`.
 *
 * What it does (same order the old copies used):
 *   1. Opens Edge with the local persistent profile (no login needed)
 *   2. Opens a new page
 *   3. Applies the 15-minute test timeout
 *   4. Creates the shared Common objects every page uses
 *
 * What it does NOT do: build anything page-specific. Each page's
 * `GlobalSetup.ts` still creates its own filter / locators / functions
 * classes and returns its own set of names, so specs keep working unchanged.
 *
 * Usage inside a page's helpers/GlobalSetup.ts:
 *
 *   export async function defaultBrowser() {
 *     const { browser, page, Testtime, gridLocators, paginationLocators,
 *             paginationFunctions, filterLocators, functions } = await createCommonPage();
 *     const thisPageLocators = new ThisPageLocators(page);
 *     ...
 *     return { browser, page, Testtime, ... };   // keep this page's own names
 *   }
 */
export async function createCommonPage() {

  const browser = await chromium.launchPersistentContext(
    path.resolve('Downloads', 'TemporaryDownloads', 'BrowserProfile'),
    { headless: false, channel: 'msedge', ignoreHTTPSErrors: true },
  );
  const page = await browser.newPage();
  const Testtime = test.setTimeout(900000);

  const gridLocators = new GridLocators(page);
  const paginationLocators = new CommonPaginationLocators(page);
  const paginationFunctions = new CommonPaginationFunctions(page);
  const filterLocators = new CommonFilterLocators(page);
  const functions = new CommonFunctions(page, filterLocators, paginationLocators, gridLocators);

  return { browser, page, Testtime, gridLocators, paginationLocators, paginationFunctions, filterLocators, functions };
}
