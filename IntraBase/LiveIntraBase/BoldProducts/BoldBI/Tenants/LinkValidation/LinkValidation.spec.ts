
// import { test, expect } from '@playwright/test';
// import { site } from "../Utils/weblink"
// import { DBDateFormat, defaultBrowser, siteDateFormat } from '../helpers/GlobalSetup'

// import * as XLSX from 'xlsx';
// import * as fs from 'fs';
// import * as path from 'path';




// test('Link verfication', async ({ request }) => {

//   const { page, browser, table, filter, pagination, moreLocators } = await defaultBrowser();
//   test.setTimeout(100000000);
//   await page.goto(site.Dev_BoldBI_TenantList);
//   await page.waitForTimeout(3000);
//   await filter.setCustomRange('7/21/2026 - 7/21/2026');
//   await page.waitForTimeout(3000);




  


//   let Index = 0;
//   // let NoOfItems = 0;
//   let customerNameColumnLink: string[] = [];
//   let TenantNameColumnLink: string[] = [];
//   let CreatedByColumnLink: string[] = [];
//   let TenantIDColumnLink: string[] = [];

//   // while (true) {
//   //   let count = 0;
//   //   NoOfItems += await table.rowCells1.count();
//   //   let attrachedLink: string = String(await moreLocators.customerNameColumnLink.nth(count).getAttribute('href'));

//   //   while (Index < NoOfItems) {
//   //     attrachedLink = String(await moreLocators.customerNameColumnLink.nth(count).getAttribute('href'));
//   //     customerNameColumnLink[Index] = attrachedLink;
//   //     attrachedLink = String(await moreLocators.TenantNameColumnLink.nth(count).getAttribute('href'));
//   //     TenantNameColumnLink[Index] = attrachedLink;
//   //     attrachedLink = String(await moreLocators.CreatedByColumnLink.nth(count).getAttribute('href'));
//   //     CreatedByColumnLink[Index] = attrachedLink;
//   //     attrachedLink = String(await moreLocators.TenantIDColumnLink.nth(count).getAttribute('href'));
//   //     TenantIDColumnLink[Index] = attrachedLink;
//   //     Index++
//   //     count++;
//   //   }

//   //   count = 0;
//   //   await pagination.NextPageBtn.click();
//   //   await page.waitForTimeout(1000);
//   //   let IsNextPageDisabled: boolean = await pagination.IsNextPageDisabled.isVisible();

//   //   if (IsNextPageDisabled === true) {
//   //     NoOfItems += await table.rowCells4.count();
//   //     while (Index < NoOfItems) {
//   //       attrachedLink = String(await moreLocators.customerNameColumnLink.nth(count).getAttribute('href'));
//   //       customerNameColumnLink[Index] = String(await moreLocators.customerNameColumnLink.nth(count).getAttribute('href'));
//   //       attrachedLink = String(await moreLocators.TenantNameColumnLink.nth(count).getAttribute('href'));
//   //       TenantNameColumnLink[Index] = String(await moreLocators.TenantNameColumnLink.nth(count).getAttribute('href'));
//   //       attrachedLink = String(await moreLocators.CreatedByColumnLink.nth(count).getAttribute('href'));
//   //       CreatedByColumnLink[Index] = String(await moreLocators.CreatedByColumnLink.nth(count).getAttribute('href'));
//   //       attrachedLink = String(await moreLocators.TenantIDColumnLink.nth(count).getAttribute('href'));
//   //       TenantIDColumnLink[Index] = attrachedLink;
//   //       Index++
//   //       count++
//   //     }
//   //     break;
//   //   }
//   // }




// let TotalNoOfItem = Number(await page.locator('#record-total').innerText());
//     let total = 0;
//     let ColumnNo = 1;
//     let noOfCells = await page.locator(`//*[@id="gridcollection_content_table"]/tbody/tr/td[${ColumnNo}]`).count();

//    while(TotalNoOfItem >= 0)
//    {
//       noOfCells = await page.locator(`//*[@id="gridcollection_content_table"]/tbody/tr/td[${ColumnNo}]`).count();
//       let n = 0;
//       total += noOfCells;

//       while (noOfCells > n) {
//         customerNameColumnLink[Index] = String(await moreLocators.customerNameColumnLink.nth(n).getAttribute('href'));
//         TenantNameColumnLink[Index] = String(await moreLocators.TenantNameColumnLink.nth(n).getAttribute('href'));
//         CreatedByColumnLink[Index] = String(await moreLocators.CreatedByColumnLink.nth(n).getAttribute('href'));
//         TenantIDColumnLink[Index] = String(await moreLocators.TenantIDColumnLink.nth(n).getAttribute('href'));
//         Index++;
//         n++;
//       }


//       await page.locator('//*[@id="gridcollection"]/div[6]/div[3]/div[6]').click();
//       await page.waitForTimeout(3000)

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

//   await page.close();
//   await browser.close();

// })
