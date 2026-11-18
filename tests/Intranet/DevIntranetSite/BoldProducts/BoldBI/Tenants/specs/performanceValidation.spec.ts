import { test, expect, Locator, Page } from '@playwright/test';
import { defaultBrowser } from '../helpers/GlobalSetup';
import { site } from '../Utils/weblink';

let setup: Awaited<ReturnType<typeof defaultBrowser>>;

const BUDGET_MS = 5000;

// ---- helpers -------------------------------------------------------------

export async function waitForGridReady(page: Page, timeout = 30000): Promise<void> {
    await page.waitForFunction(
        () => document.querySelectorAll('#gridcollection_content_table tbody tr td').length > 0,
        { timeout, polling: 250 }
    );
}

async function perfCheck(
    actionName: string,
    budgetMs: number,
    action: () => Promise<void>
): Promise<number> {
    const start = Date.now();
    await action();
    const ms = Date.now() - start;

    const status = ms <= budgetMs ? 'PASS' : 'FAIL';
    console.log(`[perf] ${status} | ${actionName} | took ${(ms / 1000).toFixed(2)}s (${ms}ms) | budget ${budgetMs}ms`);

    expect(ms, `${actionName} took ${ms}ms — performance budget is ${budgetMs}ms`).toBeLessThan(budgetMs);

    return ms;
}

/** Apply Last-90-Days (shared setup) — OUTSIDE any measurement. */
async function applyLast90DaysFilter() {
    await setup.functions.clickAndWait(setup.thisPageFilter.filterBtn);
    await setup.functions.clickAndWait(setup.thisPageFilter.calendarIcon);
    await setup.page.locator('Last90Days_8').click();
    await setup.functions.clickAndWait(setup.thisPageFilter.closeMoreFilterDialog.first());
    await waitForGridReady(setup.page);
}

// ---- lifecycle ------------------------------------------------------------

test.beforeAll(async () => {
    setup = await defaultBrowser();
    await setup.page.goto(site.Dev_BoldBI_TenantDetail);
    await setup.page.locator('.body-section').first().waitFor({ state: 'visible' });
    await setup.page.waitForLoadState('networkidle').catch(() => { });
    await setup.page.waitForTimeout(5000);
});

test.afterEach(async () => {
    const isAllTab = await setup.page.locator('.e-active').getByText('All').isVisible().catch(() => false);
    if (!isAllTab) await setup.functions.clickAndWait(setup.thisPageTab.AllTab);

    const onFirst = await setup.page.locator('.e-currentitem').first().getByText('1').isVisible().catch(() => false);
    if (!onFirst) await setup.functions.navigateToFirstPage();

    await setup.functions.fullReload();
});

test.afterAll(async () => {
    await setup.page.close();
    await setup.browser.close();
});

// 1. PAGE LOAD — measures only navigation + grid render, on the SAME browser
test('Page Loading Performance', async () => {
    await perfCheck('Page Loading', BUDGET_MS, async () => {
        await setup.page.goto(site.Dev_BoldBI_TenantDetail, { waitUntil: 'domcontentloaded' });
        await waitForGridReady(setup.page);
    });
});

// 2. REFRESH
test('Refresh Performance', async () => {
    await perfCheck('Refresh button', BUDGET_MS, async () => {
        await setup.thisPageLocators.refreshBtn.click();
        await waitForGridReady(setup.page);
    });
});

// 3. DATE FILTER — close dialog FIRST, then wait for the grid
test('Created On Filter Performance', async () => {
    await perfCheck('Created On Last-90-Days apply', BUDGET_MS, async () => {
        await setup.functions.clickAndWait(setup.thisPageFilter.filterBtn);
        await setup.functions.clickAndWait(setup.thisPageFilter.calendarIcon);
        await setup.page.locator('Last90Days_8').click();
        await setup.functions.clickAndWait(setup.thisPageFilter.closeMoreFilterDialog.first());
        await waitForGridReady(setup.page);
    });
});

// 4. PAGINATION — filter setup outside; Previous test navigates to page 2 first
test('Next Page Performance', async () => {
    await applyLast90DaysFilter();
    await perfCheck('Next Page', BUDGET_MS, async () => {
        await setup.paginationLocators.NextPageBtn.click();
        await setup.page.waitForFunction(
            () => document.querySelector('.e-currentitem')?.textContent?.trim() !== '1',
            { timeout: 30000, polling: 250 }
        );
    });
});

test('Previous Page Performance', async () => {
    await applyLast90DaysFilter();
    await setup.paginationLocators.NextPageBtn.click();
    await setup.page.waitForFunction(
        () => document.querySelector('.e-currentitem')?.textContent?.trim() !== '1',
        { timeout: 30000, polling: 250 }
    );

    await perfCheck('Previous Page', BUDGET_MS, async () => {
        await setup.paginationLocators.PreviousPageBtn.click();
        await setup.page.waitForFunction(
            () => document.querySelector('.e-currentitem')?.textContent?.trim() === '1',
            { timeout: 30000, polling: 250 }
        );
    });
});

// 5. TABS — wait for the ACTIVE TAB to change, not just any rows
const tabTests: [string, Locator][] = [];
// (built after setup exists in beforeAll; declared here for structure)

test('Trial Tab Performance', async () => {
    await perfCheck('Trial Tab', BUDGET_MS, async () => {
        await setup.thisPageTab.TrialTab.click();
        await setup.page.waitForFunction(
            () => document.querySelector('.e-active')?.textContent?.includes('Trial') ?? false,
            { timeout: 30000, polling: 250 }
        );
        await waitForGridReady(setup.page);
    });
});

test('Active Tab Performance', async () => {
    await perfCheck('Active Tab', BUDGET_MS, async () => {
        await setup.thisPageTab.ActiveTab.click();
        await setup.page.waitForFunction(
            () => document.querySelector('.e-active')?.textContent?.includes('Active') ?? false,
            { timeout: 30000, polling: 250 }
        );
        await waitForGridReady(setup.page);
    });
});

test('Suspended Tab Performance', async () => {
    await perfCheck('Suspended Tab', BUDGET_MS, async () => {
        await setup.thisPageTab.SuspendedTab.click();
        await setup.page.waitForFunction(
            () => document.querySelector('.e-active')?.textContent?.includes('Suspended') ?? false,
            { timeout: 30000, polling: 250 }
        );
        await waitForGridReady(setup.page);
    });
});

test('Deleted Tab Performance', async () => {
    await perfCheck('Deleted Tab', BUDGET_MS, async () => {
        await setup.thisPageTab.DeletedTab.click();
        await setup.page.waitForFunction(
            () => document.querySelector('.e-active')?.textContent?.includes('Deleted') ?? false,
            { timeout: 30000, polling: 250 }
        );
        await waitForGridReady(setup.page);
    });
});

test('All Tab Performance', async () => {
    await perfCheck('All Tab', BUDGET_MS, async () => {
        await setup.thisPageTab.AllTab.click();
        await setup.page.waitForFunction(
            () => document.querySelector('.e-active')?.textContent?.trim() === 'All',
            { timeout: 30000, polling: 250 }
        );
        await waitForGridReady(setup.page);
    });
});



// 6. GRID SEARCH
test('Grid Search Performance', async () => {
    const searchTerm = (await setup.page
        .locator('//*[@id="gridcollection_content_table"]/tbody/tr[1]/td[1]')
        .innerText()).split('\n')[0].trim();

    await perfCheck('Grid search', BUDGET_MS, async () => {
        await setup.page.locator('#gridcollection_searchbar').fill(searchTerm);
        await setup.page.keyboard.press('Enter');
        await waitForGridReady(setup.page);
    });

    // cleanup outside the measurement
    await setup.page.locator('#gridcollection_searchbar').fill('');
    await setup.page.keyboard.press('Enter');
    await waitForGridReady(setup.page);
});




// 7. Dropdown filter
    test('Producat Type Filter Performance', async () => {
       await setup.functions.clickAndWait(setup.thisPageFilter.filterBtn)
            await setup.functions.clickAndWait(
                setup.thisPageFilter.OpenDropdown.nth(0)
            );
    await perfCheck(
        'Product Type Filter Performance',
        5000,
        async () => {
            await setup.page.keyboard.press('ArrowDown');
            await setup.page.keyboard.press('Space');

            await setup.page
                .locator('#morefilters-dialog_title')
                .first()
                .click();

            await waitForGridReady(setup.page);
        }
    );
});
test('Provision Type Filter Performance', async () => {

    await setup.functions.clickAndWait(
        setup.thisPageFilter.filterBtn
    );

    await setup.functions.clickAndWait(
        setup.thisPageFilter.OpenDropdown.nth(1)
    );

    await perfCheck(
        'Provision Type Filter Performance',
        5000,
        async () => {

            await setup.page.keyboard.press('ArrowDown');
            await setup.page.keyboard.press('Space');

            await setup.page
                .locator('#morefilters-dialog_title')
                .first()
                .click();

            await waitForGridReady(setup.page);
        }
    );
});

test('Plan Filter Performance', async () => {

    await setup.functions.clickAndWait(
        setup.thisPageFilter.filterBtn
    );

    await setup.functions.clickAndWait(
        setup.thisPageFilter.OpenDropdown.nth(2)
    );

    await perfCheck(
        'Plan Filter Performance',
        5000,
        async () => {

            await setup.page.keyboard.press('ArrowDown');
            await setup.page.keyboard.press('Space');

            await setup.page
                .locator('#morefilters-dialog_title')
                .first()
                .click();

            await waitForGridReady(setup.page);
        }
    );
});

test('Payment Interval Filter Performance', async () => {

    await setup.functions.clickAndWait(
        setup.thisPageFilter.filterBtn
    );

    await setup.functions.clickAndWait(
        setup.thisPageFilter.OpenDropdown.nth(3)
    );

    await perfCheck(
        'Payment Interval Filter Performance',
        5000,
        async () => {

            await setup.page.keyboard.press('ArrowDown');
            await setup.page.keyboard.press('Space');

            await setup.page
                .locator('#morefilters-dialog_title')
                .first()
                .click();

            await waitForGridReady(setup.page);
        }
    );
});

test('Tenant Status Filter Performance', async () => {

    await setup.functions.clickAndWait(
        setup.thisPageFilter.filterBtn
    );

    await setup.functions.clickAndWait(
        setup.thisPageFilter.OpenDropdown.nth(4)
    );

    await perfCheck(
        'Tenant Status Filter Performance',
        5000,
        async () => {

            await setup.page.keyboard.press('ArrowDown');
            await setup.page.keyboard.press('Space');

            await setup.page
                .locator('#morefilters-dialog_title')
                .first()
                .click();

            await waitForGridReady(setup.page);
        }
    );
});

test('Service Type Filter Performance', async () => {

    await setup.functions.clickAndWait(
        setup.thisPageFilter.filterBtn
    );

    await setup.functions.clickAndWait(
        setup.thisPageFilter.OpenDropdown.nth(5)
    );

    await perfCheck(
        'Service Type Filter Performance',
        5000,
        async () => {

            await setup.page.keyboard.press('ArrowDown');
            await setup.page.keyboard.press('Space');

            await setup.page
                .locator('#morefilters-dialog_title')
                .first()
                .click();

            await waitForGridReady(setup.page);
        }
    );
});






// 8. sorting
test('Sort Option Performance', async () => {

    for (let columnIndex = 0; columnIndex < 12; columnIndex++) {

        await perfCheck(
            `Column ${columnIndex + 1} Ascending Sort Performance`,
            5000,
            async () => {

                await setup.gridLocators.columnHeader
                    .nth(columnIndex)
                    .click();

                await waitForGridReady(setup.page);
            }
        );

        await perfCheck(
            `Column ${columnIndex + 1} Descending Sort Performance`,
            5000,
            async () => {

                await setup.gridLocators.columnHeader
                    .nth(columnIndex)
                    .click();

                await waitForGridReady(setup.page);
            }
        );

        console.log(
            `Completed sorting performance validation for Column ${columnIndex + 1}`
        );
    }

});










// import { test, expect, Locator, Page,chromium } from '@playwright/test';
// import { defaultBrowser } from '../helpers/GlobalSetup';
// import { site } from '../Utils/weblink';

// let setup: Awaited<ReturnType<typeof defaultBrowser>>;

// /**
// /**
//  * perfCheck — wrap ANY action: measures time, validates budget, logs result.
//  *
//  * Usage:
//  *   await perfCheck('Sort Customer Name asc', 5000, async () => {
//  *       await setup.gridLocators.columnHeader.nth(0).click();
//  *       await waitForGridReady();
//  *   });
//  */




// export async function waitForGridReady(page: Page, timeout = 30000): Promise<void> {
//     await page.waitForFunction(
//         () => document.querySelectorAll('#gridcollection_content_table tbody tr td').length > 0,
//         { timeout, polling: 250 }
//     );
// }

// async function perfCheck(
//     actionName: string,
//     budgetMs: number,
//     action: () => Promise<void>
// ): Promise<number> {
//     const start = Date.now();
//     await action();
//     const ms = Date.now() - start;

//     const status = ms <= budgetMs ? 'PASS' : 'FAIL';
//     console.log(
//         `[perf] ${status} | ${actionName} | took ${(ms / 1000).toFixed(2)}s (${ms}ms) | budget ${budgetMs}ms`
//     );

//     expect(
//         ms,
//         `${actionName} took ${ms}ms — performance budget is ${budgetMs}ms`
//     ).toBeLessThan(budgetMs);

//     return ms;
// }



// test.beforeAll(async () => {

//     setup = await defaultBrowser();
//     await setup.page.goto(site.Dev_BoldBI_TenantDetail);
//     await setup.page.locator('.body-section').first().waitFor({ state: 'visible' });
//     await setup.page.waitForLoadState('networkidle').catch(() => { });
//     await setup.page.waitForTimeout(5000);

// });


// test.afterEach(async () => {


//     const isAllTab = await setup.page.locator('.e-active').getByText('All').isVisible();

//         if (!isAllTab) {
//             await setup.functions.clickAndWait(setup.thisPageTab.AllTab);
//             await setup.functions.waitForProcessing();
//         }

//     const isFirstPage = await setup.page.locator('.e-currentitem').first().getByText('1').isVisible();

//         if (!isFirstPage) {
//             await setup.functions.navigateToFirstPage();
//         }

//     await setup.functions.fullReload();

// });


// test.afterAll(async () => {
//     await setup.page.close();
//     await setup.browser.close();
// });




// test('Page Loading Performance', async ({ page }) => {

//         await perfCheck('Page Loading Performance', 5000, async () => {
//         await chromium.launchPersistentContext('', { headless: false, channel: 'msedge', ignoreHTTPSErrors: true, });
//         await page.goto(site.Dev_BoldBI_TenantList);
//         await waitForGridReady(setup.page);

//     })

// });



//     test('Refresh Performance', async () => {

//         await perfCheck('Refresh Button', 5000, async () => {
//             await setup.thisPageLocators.refreshBtn.click();
//             await waitForGridReady(setup.page);
//         });

//     });


//     test('Created On FIlter Performance', async () => {

//         await perfCheck('Open Filter Panel', 5000, async () => {

//             await setup.thisPageFilter.filterBtn.click();
//             await setup.thisPageFilter.calendarIcon.click();
//             await setup.page.locator('Last90Days_8').click();
//             await waitForGridReady(setup.page);
//             await setup.thisPageFilter.closeMoreFilterDialog.first().click();
//         });

//     })

//     test('Next Page Performance', async () => {

//         await perfCheck('Next Page', 5000, async () => {

//             await setup.thisPageFilter.filterBtn.click();
//             await setup.thisPageFilter.calendarIcon.click();
//             await setup.page.locator('Last90Days_8').click();
//             await setup.thisPageFilter.closeMoreFilterDialog.first().click();
//             await setup.paginationLocators.NextPageBtn.click();
//             await waitForGridReady(setup.page);
//         });

//     });

//     test('Previous Page Performance', async () => {

//             await setup.thisPageFilter.filterBtn.click();
//             await setup.thisPageFilter.calendarIcon.click();
//             await setup.page.locator('Last90Days_8').click();
//             await setup.thisPageFilter.closeMoreFilterDialog.first().click();

//         await perfCheck('Previous Page', 5000, async () => {
            
//             await setup.paginationLocators.PreviousPageBtn.click();
//             await waitForGridReady(setup.page);
//         });

//     });

    

//     test('Trial Tab Performance', async () => {

//         await perfCheck('Trial Tab', 5000, async () => {

//             await setup.thisPageTab.TrialTab.click();

//             await waitForGridReady(setup.page);

//         });

//     });

//     test('Active Tab Performance', async () => {

//         await perfCheck('Active Tab', 5000, async () => {

//             await setup.thisPageTab.ActiveTab.click();

//             await waitForGridReady(setup.page);

//         });

//     });

//     test('Suspended Tab Performance', async () => {

//         await perfCheck('Suspended Tab', 5000, async () => {

//             await setup.thisPageTab.SuspendedTab.click();

//             await waitForGridReady(setup.page);

//         });

//     });

//     test('Deleted Tab Performance', async () => {

//         await perfCheck('Deleted Tab', 5000, async () => {

//             await setup.thisPageTab.DeletedTab.click();

//             await waitForGridReady(setup.page);

//         });

//     });

//     test('All Tab Performance', async () => {

//         await perfCheck('All Tab', 5000, async () => {

//             await setup.thisPageTab.AllTab.click();

//             await waitForGridReady(setup.page);

//         });

//     });


//     test('Product Type Filter Performance', async () => {

//     await perfCheck(
//         'Product Type Filter Performance',
//         5000,
//         async () => {

//             await setup.functions.clickAndWait(setup.thisPageFilter.filterBtn)
//             await setup.functions.clickAndWait(
//                 setup.thisPageFilter.OpenDropdown.nth(0)
//             );

//             await setup.page.keyboard.press('ArrowDown');
//             await setup.page.keyboard.press('Space');

//             await setup.page
//                 .locator('#morefilters-dialog_title')
//                 .first()
//                 .click();

//             await waitForGridReady(setup.page);
//         }
//     );
// });

// test('Provision Type Filter Performance', async () => {

//     await perfCheck(
//         'Provision Type Filter Performance',
//         5000,
//         async () => {

//             await setup.functions.clickAndWait(setup.thisPageFilter.filterBtn)
//             await setup.functions.clickAndWait(
//                 setup.thisPageFilter.OpenDropdown.nth(1)
//             );

//             await setup.page.keyboard.press('ArrowDown');
//             await setup.page.keyboard.press('Space');

//             await setup.page
//                 .locator('#morefilters-dialog_title')
//                 .first()
//                 .click();

//             await waitForGridReady(setup.page);
//         }
//     );
// });

// test('Plan Filter Performance', async () => {

//     await perfCheck(
//         'Plan Filter Performance',
//         5000,
//         async () => {

//             await setup.functions.clickAndWait(setup.thisPageFilter.filterBtn)
//             await setup.functions.clickAndWait(
//                 setup.thisPageFilter.OpenDropdown.nth(2)
//             );

//             await setup.page.keyboard.press('ArrowDown');
//             await setup.page.keyboard.press('Space');

//             await setup.page
//                 .locator('#morefilters-dialog_title')
//                 .first()
//                 .click();

//             await waitForGridReady(setup.page);
//         }
//     );
// });

// test('Payment Interval Filter Performance', async () => {

//     await perfCheck(
//         'Payment Interval Filter Performance',
//         5000,
//         async () => {

//             await setup.functions.clickAndWait(setup.thisPageFilter.filterBtn)
//             await setup.functions.clickAndWait(
//                 setup.thisPageFilter.OpenDropdown.nth(3)
//             );

//             await setup.page.keyboard.press('ArrowDown');
//             await setup.page.keyboard.press('Space');

//             await setup.page
//                 .locator('#morefilters-dialog_title')
//                 .first()
//                 .click();

//             await waitForGridReady(setup.page);
//         }
//     );
// });

// test('Tenant Status Filter Performance', async () => {

//     await perfCheck(
//         'Tenant Status Filter Performance',
//         5000,
//         async () => {

//             await setup.functions.clickAndWait(setup.thisPageFilter.filterBtn)
//             await setup.functions.clickAndWait(
//                 setup.thisPageFilter.OpenDropdown.nth(4)
//             );

//             await setup.page.keyboard.press('ArrowDown');
//             await setup.page.keyboard.press('Space');

//             await setup.page
//                 .locator('#morefilters-dialog_title')
//                 .first()
//                 .click();

//             await waitForGridReady(setup.page);
//         }
//     );
// });

// test('Service Type Filter Performance', async () => {

//     await perfCheck(
//         'Service Type Filter Performance',
//         5000,
//         async () => {

//             await setup.functions.clickAndWait(setup.thisPageFilter.filterBtn)
//             await setup.functions.clickAndWait(
//                 setup.thisPageFilter.OpenDropdown.nth(5)
//             );

//             await setup.page.keyboard.press('ArrowDown');
//             await setup.page.keyboard.press('Space');

//             await setup.page.locator('#morefilters-dialog_title').first().click();

//             await waitForGridReady(setup.page);
//         }
//     );
// });













































// // test('Performance testing', async () => {


// //     setup = await defaultBrowser();
// //         await setup.page.goto(site.Dev_BoldBI_TenantDetail);
// //         await setup.page.locator('.body-section').first().waitFor({ state: 'visible' });
// //         await setup.page.waitForLoadState('networkidle').catch(() => { });
// //         await setup.page.waitForTimeout(5000);


// //         //    await perfCheck('Page load', 5000, async()=>
// //     //     {
// //     //         setup = await defaultBrowser();
// //     //         await setup.page.goto(site.Dev_BoldBI_TenantList);
// //     //         await waitForGridReady(setup.page);
// //     //     })


// // await perfCheck('Refresh button performace', 5000, async () => {
// //        await setup.thisPageFilter.filterBtn.click();
// //         await setup.thisPageFilter.calendarIcon.click();
// //         await setup.page.waitForTimeout(200);
// //         await setup.page.locator('Last90Days_8').click();
// //         await waitForGridReady(setup.page);
// //         await setup.thisPageFilter.closeMoreFilterDialog.nth(0).click();
// //         await setup.page.waitForTimeout(1000);
// // })


// // await perfCheck('Next Page button performace', 5000, async () => {
// //         await setup.paginationLocators.NextPageBtn.click();
// //         await waitForGridReady(setup.page);
// //     })


// //     await perfCheck('Previous Page button performace', 5000, async () => {
// //         await setup.paginationLocators.PreviousPageBtn.click();
// //         await waitForGridReady(setup.page);
// //     })




// //     await perfCheck('Refresh button performace', 5000, async () => {
// //         await setup.thisPageLocators.refreshBtn.click()
// //         await waitForGridReady(setup.page);
// //     })



// //     await perfCheck('Trial Tab performace', 5000, async () => {
// //         await setup.thisPageTab.TrialTab.click()
// //         await waitForGridReady(setup.page);
// //     })



// //         await perfCheck('Active Tab performace', 5000, async () => {
// //         await setup.thisPageTab.ActiveTab.click()
// //         await waitForGridReady(setup.page);
// //  })

// //         await perfCheck('Suspended Tab performace', 5000, async () => {
// //         await setup.thisPageTab.SuspendedTab.click()
// //         await waitForGridReady(setup.page);
// //  })

// //         await perfCheck('Deleted Tab performace', 5000, async () => {
// //         await setup.thisPageTab.DeletedTab.click()
// //         await waitForGridReady(setup.page);
// //  })

// //         await perfCheck('All Tab performace', 5000, async () => {
// //         await setup.thisPageTab.AllTab.click()
// //         await waitForGridReady(setup.page);
// //  })

// // await perfCheck('All Tab performace', 5000, async () => {
// // // Product Type
// //     await setup.functions.clickAndWait(setup.thisPageFilter.OpenDropdown.nth(0));
// //     await setup.page.waitForTimeout(1000);
// //     await setup.page.keyboard.press('ArrowDown');
// //     await setup.page.keyboard.press('Space');
// //     await setup.page.locator('#morefilters-dialog_title').nth(0).click();
// //         await waitForGridReady(setup.page);
// //  })


// //         await perfCheck('Provision Type Filter performace', 5000, async () => {
// //     // Provision Type
// //     await setup.functions.clickAndWait(setup.thisPageFilter.OpenDropdown.nth(1));
// //     await setup.page.waitForTimeout(1000);
// //     await setup.page.keyboard.press('ArrowDown');
// //     await setup.page.keyboard.press('Space');
// //     await setup.page.locator('#morefilters-dialog_title').nth(0).click();
// //         await waitForGridReady(setup.page);
// //  })



// //         await perfCheck('Plan Filter performace', 5000, async () => {
// //     // Plan
// //     await setup.functions.clickAndWait(setup.thisPageFilter.OpenDropdown.nth(2));
// //     await setup.page.waitForTimeout(1000);
// //     await setup.page.keyboard.press('ArrowDown');
// //     await setup.page.keyboard.press('Space');
// //     await setup.page.locator('#morefilters-dialog_title').nth(0).click();
// //         await waitForGridReady(setup.page);
// //  })



// //         await perfCheck('Payment Interval Filter performace', 5000, async () => {
// //     // Payment Interval
// //     await setup.functions.clickAndWait(setup.thisPageFilter.OpenDropdown.nth(3));
// //     await setup.page.waitForTimeout(1000);
// //     await setup.page.keyboard.press('ArrowDown');
// //     await setup.page.keyboard.press('Space');
// //     await setup.page.locator('#morefilters-dialog_title').nth(0).click();
// //         await waitForGridReady(setup.page);
// //  })



// //         await perfCheck('Tenant Status Filter performace', 5000, async () => {
// //     // Tenant Status
// //     await setup.functions.clickAndWait(setup.thisPageFilter.OpenDropdown.nth(4));
// //     await setup.page.waitForTimeout(1000);
// //     await setup.page.keyboard.press('ArrowDown');
// //     await setup.page.keyboard.press('Space');
// //     await setup.page.locator('#morefilters-dialog_title').nth(0).click();
// //         await waitForGridReady(setup.page);
// //  })



// //         await perfCheck('Service Type Filter performace', 5000, async () => {
// //     // Service Type
// //     await setup.functions.clickAndWait(setup.thisPageFilter.OpenDropdown.nth(5));
// //     await setup.page.waitForTimeout(1000);
// //     await setup.page.keyboard.press('ArrowDown');
// //     await setup.page.keyboard.press('Space');
// //     await setup.page.locator('#morefilters-dialog_title').nth(0).click();
// //         await waitForGridReady(setup.page);
// //  })


// // })






