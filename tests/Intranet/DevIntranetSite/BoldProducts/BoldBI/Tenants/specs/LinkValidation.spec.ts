
import * as XLSX from 'xlsx';
import * as fs from 'fs';
import * as path from 'path';

import { test, expect, Locator } from '@playwright/test';
import { defaultBrowser } from '../helpers/GlobalSetup';
import { site} from '../Utils/weblink';


let setup: Awaited<ReturnType<typeof defaultBrowser>>;

test.beforeAll(async () => {

    setup = await defaultBrowser();
    await setup.page.goto(site.Dev_BoldBI_TenantDetail);
    await setup.page.locator('.body-section').first().waitFor({ state: 'visible' });
    await setup.page.waitForLoadState('networkidle').catch(() => { });
    await setup.page.waitForTimeout(5000);

});







    /**
     * Validate href without clicking
     */
    async function validateLink(
        locator: Locator,
        expectedUrlContains: string
    ): Promise<void> {

        await expect(locator).toBeVisible({ timeout: 10000 });

        const href = await locator.getAttribute('href');

        expect(
            href,
            'Link href attribute is missing.'
        ).not.toBeNull();

        expect(
            href!,
            `Expected href to contain '${expectedUrlContains}' but found '${href}'`
        ).toContain(expectedUrlContains);
    }

    /**
     * Click link and validate navigation URL
     */
    async function validateLinkNavigation(
        locator: Locator,
        expectedUrlContains: string
    ): Promise<void> {

        await expect(locator).toBeVisible({ timeout: 10000 });

        const target = await locator.getAttribute('target');

        if (target === '_blank') {

            const [newPage] = await Promise.all([
                setup.page.context().waitForEvent('page'),
                locator.click()
            ]);

            await setup.page.waitForTimeout(5000);

            await newPage.waitForLoadState('domcontentloaded');

            expect(
                newPage.url(),
                `Expected URL to contain '${expectedUrlContains}'`
            ).toContain(expectedUrlContains);

            await newPage.close();

        } else {

            await Promise.all([
                setup.page.waitForLoadState('domcontentloaded'),
                locator.click()
            ]);

            expect(
                setup.page.url(),
                `Expected URL to contain '${expectedUrlContains}'`
            ).toContain(expectedUrlContains);
        }
    }

    /**
     * Common reusable method
     * validateNavigation = false -> validate href only
     * validateNavigation = true -> click and validate URL
     */
    async function validateUrl(
        locator: Locator,
        expectedUrlContains: string,
        validateNavigation: boolean = false
    ): Promise<void> {

        if (validateNavigation) {

            await validateLinkNavigation(
                locator,
                expectedUrlContains
            );

        } else {

            await validateLink(
                locator,
                expectedUrlContains
            );
        }
    }







test('TC_verify_CustomerName_ColumnName_LinkValidation',async () => {

        await validateUrl(
            setup.page.locator('//*[@id="gridcollection_content_table"]/tbody/tr[1]/td[1]/a'),
            site.Staging_BoldBI_CustomersDetailPage,true
        );

    }
);

test('TC_verify_TenantName_ColumnName_LinkValidation',async () => {

        await validateUrl(
            setup.page.locator('//*[@id="gridcollection_content_table"]/tbody/tr[1]/td[2]/a'),
            site.Dev_BoldBI_Tenant_Details,true
        );

    }
);


test('TC_verify_CreatedBy_ColumnName_LinkValidation',async () => {

        await validateUrl(
            setup.page.locator('//*[@id="gridcollection_content_table"]/tbody/tr[1]/td[11]/a'),
            site.Staging_BoldBI_CustomersDetailPage,true
        );

    }
);

test('TC_verify_TenantID_ColumnName_LinkValidation',async () => {

        await validateUrl(
            setup.page.locator('//*[@id="gridcollection_content_table"]/tbody/tr[1]/td[12]/a'),
            site.Dev_BoldBI_Tenant_Details,true
        );

    }
);













test('TC_Verify_Action_btn', async ({  }) => {

    await setup.functions.clickAndWait(setup.page.locator('#moreOptions'));

    // Expected URL
    const expectedUrl = 'https://stagingintranet.syncfusion.com/bold/create-tenant';
    // Link button
    const LinkButton =  setup.page.locator('#moreoptions-dialog_dialog-content');

     await validateLink(
            LinkButton,
            expectedUrl
        );



    
});




test('TC_Verify_Create_Ticket_btn', async ({  }) => {

    // Expected URL
    const expectedUrl = 'https://dev-internalsupport.bolddesk.com/create';
    // Button Locator
    const LinkButton = setup.page.locator('#create-ticket-all-btn').nth(0);

    await validateLink(
            LinkButton,
            expectedUrl
        );


});





test('TC_Verify_Exceptionless_btn', async ({  }) => {

    // Expected URL
    const expectedUrl = 'https://exceptionless.syncfusion.com';
    // Button Locator
    const LinkButton = setup.page.locator('body > div.container-wide > nav > ul.navbar-nav.ml-auto > li.nav-item.exceptionless-button > a').nth(0);

    await validateLink(
            LinkButton,
            expectedUrl
        );



});





test('TC_Verify_Help_icon', async ({  }) => {

    // Expected URL
    const expectedUrl = 'https://syncfusion.sharepoint.com/sites/Web-DT';
    // Button Locator
    const LinkButton = setup.page.locator('body > div.container-wide > nav > ul.navbar-nav.ml-auto > li.nav-item.help-doc > a').nth(0);

    await validateLink(
            LinkButton,
            expectedUrl
        );




    
});









// test('TC_verify_Link_verfication_In_BoldBI_TenantList_page', async ({ request }) => {


//   test.setTimeout(100000000);
//   await setup.page.goto(site.Dev_BoldBI_TenantList);
//   await setup.page.waitForTimeout(3000);
//   // await setup.thisPageFilter.setCustomRange('7/21/2026 - 7/21/2026');
//   // await setup.page.waitForTimeout(3000);




  


//   let Index = 0;
//   // let NoOfItems = 0;
//   let customerNameColumnLink: string[] = [];
//   let TenantNameColumnLink: string[] = [];
//   let CreatedByColumnLink: string[] = [];
//   let TenantIDColumnLink: string[] = [];



// let TotalNoOfItem = Number(await setup.page.locator('#record-total').innerText());
//     let total = 0;
//     let ColumnNo = 1;
//     let noOfCells = await setup.page.locator(`//*[@id="gridcollection_content_table"]/tbody/tr/td[${ColumnNo}]`).count();

//    while(TotalNoOfItem >= 0)
//    {
//       noOfCells = await setup.page.locator(`//*[@id="gridcollection_content_table"]/tbody/tr/td[${ColumnNo}]`).count();
//       let n = 0;
//       total += noOfCells;

//       while (noOfCells > n) {
//         customerNameColumnLink[Index] = String(await setup.thisPageLocators.customerNameColumnLink.nth(n).getAttribute('href'));
//         TenantNameColumnLink[Index] = String(await setup.thisPageLocators.TenantNameColumnLink.nth(n).getAttribute('href'));
//         CreatedByColumnLink[Index] = String(await setup.thisPageLocators.CreatedByColumnLink.nth(n).getAttribute('href'));
//         TenantIDColumnLink[Index] = String(await setup.thisPageLocators.TenantIDColumnLink.nth(n).getAttribute('href'));
//         Index++;
//         n++;
//       }


//       await setup.page.locator('//*[@id="gridcollection"]/div[6]/div[3]/div[6]').click();
//       await setup.page.waitForTimeout(3000)

//       TotalNoOfItem = TotalNoOfItem - 50

//     }


//   const COMPANY_DOMAIN = 'syncfusion.com';

//   const category = (status: number | 'ERROR') => {
//     if (status === 'ERROR') return 'ERROR';
//     if (status >= 200 && status < 300) return '2XX';
//     if (status >= 300 && status < 400) return '3XX';
//     if (status >= 400 && status < 500) return '4XX';
//     return '5XX';
//   };

//   const linkType = (url: string) =>
//     url.includes(COMPANY_DOMAIN) ? 'Internal' : 'External';

//   const httpsCheck = (url: string) =>
//     url.startsWith('https') ? 'Yes' : 'No';

//   const broken = (status: number | 'ERROR') =>
//     status === 'ERROR' || status >= 400 ? 'Yes' : 'No';


//   const PageType = (url: string) =>
//     url.includes('https://dev-intranetweb') ? 'core dev site' :
//       url.includes('https://stagingintranet') ? 'MVC Staging site' :
//         url.includes('https://intranetweb.') ? 'core dev site' :
//           url.includes('https://intranet.') ? 'MVC Staging site' : 'Unknown';

//   // =========================
//   // 4. VALIDATE ONE COLUMN
//   // =========================
//   // Each row is a NAMED OBJECT so the html-report JSON has the right shape
//   // for the dashboard. The Excel sheets are derived from these objects
//   // using XLSX.utils.json_to_sheet (no duplicate validation).
//   const validate = async (links: string[]) => {
//     const rows: {
//       link: string;
//       statusCode: string | number;
//       category: string;
//       linkType: string;
//       https: string;
//       broken: string;
//       pageType: string;
//     }[] = [];
//     for (const link of links) {
//       try {
//         const res = await request.get(link, { timeout: 15000 });
//         const status = res.status();
//         rows.push({
//           link,
//           statusCode: status,
//           category: category(status),
//           linkType: linkType(link),
//           https: httpsCheck(link),
//           broken: broken(status),
//           pageType: PageType(link)
//         });
//       } catch {
//         rows.push({
//           link,
//           statusCode: 'ERROR',
//           category: 'ERROR',
//           linkType: linkType(link),
//           https: httpsCheck(link),
//           broken: 'Yes',
//           pageType: PageType(link)
//         });
//       }
//     }
//     return rows;
//   };

//   // Validate each column ONCE; reuse the same rows for the Excel sheets
//   // and for the html-report JSON so we don't double the network traffic.
//   const validatedCustomer = await validate(customerNameColumnLink);
//   const validatedTenant   = await validate(TenantNameColumnLink);
//   const validatedCreated  = await validate(CreatedByColumnLink);
//   const validatedTenantId = await validate(TenantIDColumnLink);

//   // =========================
//   // 5. CREATE EXCEL
//   // =========================
//   const workbook = XLSX.utils.book_new();

//   // json_to_sheet respects the keys of the first object as the header row,
//   // so the column order in the Excel matches the object key order above:
//   //   Link | Status Code | Category | Link Type | HTTPS | Broken Link | Page Type
//   XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(validatedCustomer), 'Column_1');
//   XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(validatedTenant),   'Column_2');
//   XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(validatedCreated),  'Column_3');
//   XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(validatedTenantId), 'Column_4');

//   const now = new Date().toISOString().replace(/[:.]/g, '-');
//   XLSX.writeFile(workbook, `Link_Status_Report_${now}.xlsx`);



//   // =========================
//   // 6. PERSIST FOR HTML REPORT
//   // =========================
//   // Persist the SAME objects (with an extra `column` field tagging the
//   // source) so the dashboard's LinkValidation page can render every link
//   // collected from the tenants grid.
//   function withColumn(rows: typeof validatedCustomer, name: string) {
//     return rows.map(r => Object.assign({}, r, { column: name }));
//   }
//   const linkReport = {
//     page: 'Tenants',
//     module: 'LinkValidation',
//     generatedAt: new Date().toISOString(),
//     columns: [
//       { name: 'Customer Name', links: customerNameColumnLink, rows: withColumn(validatedCustomer, 'Customer Name') },
//       { name: 'Tenant Name',   links: TenantNameColumnLink,  rows: withColumn(validatedTenant,   'Tenant Name') },
//       { name: 'Created By',    links: CreatedByColumnLink,   rows: withColumn(validatedCreated,  'Created By') },
//       { name: 'Tenant ID',     links: TenantIDColumnLink,    rows: withColumn(validatedTenantId, 'Tenant ID') }
//     ]
//   };
//   const reportJsonPath = path.resolve(process.cwd(), 'html-report', 'link-validation-report.json');
//   fs.mkdirSync(path.dirname(reportJsonPath), { recursive: true });
//   fs.writeFileSync(reportJsonPath, JSON.stringify(linkReport, null, 2), 'utf-8');

//   await setup.page.close();
//   await setup.browser.close();

// })
































