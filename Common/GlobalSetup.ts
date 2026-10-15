import { chromium, FullConfig } from '@playwright/test';

import Functions from './CommonFunctions/commonFunctions';

import { FilterLocators } from './CommonLocators/filterLocators';
import { PaginationLocators } from './CommonLocators/paginationLocators';
import { GridLocators } from './CommonLocators/gridLocators';

async function globalSetup(config: FullConfig) {

    const browser = await chromium.launchPersistentContext('', {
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
    const filter = new FilterLocators(page);
    const pagination = new PaginationLocators(page);
    const grid = new GridLocators(page);

    // Initialize Functions
    const functions = new Functions(page,filter,pagination,grid);
    // await functions.waitForProcessing();
    // console.log('Application launched successfully');

    // Save Session
    await page.context().storageState({path: './storageState.json'});
    await browser.close();
}

export default globalSetup;