import { chromium, test } from '@playwright/test';
import * as path from 'path';
import { GridLocators } from './CommonLocators/gridLocators';
import { CommonPaginationLocators } from './CommonLocators/paginationLocators';
import { CommonFilterLocators } from './CommonLocators/filterLocators';
import { CommonFunctions } from './CommonFunctions/commonFunctions';
import { CommonPaginationFunctions } from './CommonFunctions/paginationFunctions';
import {
  connectedContext,
  connectToEdge,
  isCdpMode,
  sharedCdpContext,
} from './EdgeSession';

/**
 * PageFactory.ts
 * ----------------------------------------------------------------------------
 * The ONE place that does the setup work every page needs.
 *
 * Browser modes:
 *   default — existing local Edge persistent profile.
 *   CDP     — set EDGE_CDP_URL; connects to the already-authenticated Edge
 *             (default endpoint http://127.0.0.1:9222) and reuses its tab.
 *             The main Edge is never closed.
 *
 * Existing tests keep using `browser`, `page`, and the same page objects.
 */

const browserOptions = { channel: 'msedge' as const, ignoreHTTPSErrors: true };

export async function createCommonPage() {
  let browser;
  let page;

  if (isCdpMode()) {
    const cdpBrowser = await connectToEdge();
    const context = connectedContext(cdpBrowser);

    // Use a dedicated test tab in the authenticated Edge context. Do not
    // reuse or navigate the user's current tab; globalSetup validates SSO.
    page = await context.newPage();
    browser = sharedCdpContext(context);
  } else {
    const context = await chromium.launchPersistentContext(
      path.resolve('Downloads', 'TemporaryDownloads', 'BrowserProfile'),
      { ...browserOptions, headless: false },
    );
    browser = context;
    page = await context.newPage();
  }

  const Testtime = test.setTimeout(900000);

  const gridLocators = new GridLocators(page);
  const paginationLocators = new CommonPaginationLocators(page);
  const paginationFunctions = new CommonPaginationFunctions(page);
  const filterLocators = new CommonFilterLocators(page);
  const functions = new CommonFunctions(page, filterLocators, paginationLocators, gridLocators);

  return { browser, page, Testtime, gridLocators, paginationLocators, paginationFunctions, filterLocators, functions };
}
