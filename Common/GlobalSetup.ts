import { chromium, FullConfig } from '@playwright/test';
import * as path from 'path';

import { CommonFunctions } from './CommonFunctions/commonFunctions';

import { CommonFilterLocators } from './CommonLocators/filterLocators';
import { CommonPaginationLocators } from './CommonLocators/paginationLocators';
import { GridLocators } from './CommonLocators/gridLocators';

async function globalSetup(config: FullConfig) {

    const browser = await chromium.launchPersistentContext(path.resolve('Downloads', 'TemporaryDownloads', 'BrowserProfile'), {
        headless: false,
        channel: 'msedge',
        ignoreHTTPSErrors: true
    });

    const page = await browser.newPage();

    // // Open Home Page
    // await page.goto( 'https://dev-intranetweb.syncfusion.com/dashboard',
    //     {
    //         waitUntil: 'domcontentloaded'
    //     }
    // );

    // Initialize Locators
    const filter = new CommonFilterLocators(page);
    const pagination = new CommonPaginationLocators(page);
    const grid = new GridLocators(page);

    // Initialize Functions
    const functions = new CommonFunctions(page,filter,pagination,grid);
    // await functions.waitForProcessing();
    // console.log('Application launched successfully');

    // Save Session
    await page.context().storageState({path: './storageState.json'});
    await browser.close();
}

export default globalSetup;