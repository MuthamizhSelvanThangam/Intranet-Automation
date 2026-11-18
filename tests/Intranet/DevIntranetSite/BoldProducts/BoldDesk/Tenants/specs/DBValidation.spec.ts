// import { test, expect } from '@playwright/test';
// import { defaultBrowser } from '../helpers/GlobalSetup';
// import { site } from '../Utils/weblink';
// import { BoldDeskDb } from '../../../../../../../IntraBase/DevIntraBase/BoldProducts/BoldDesk/Tenants/DBFuntions';

// let setup: Awaited<ReturnType<typeof defaultBrowser>>;

// /**
//  * DBValidation.spec.ts — BoldDesk Tenants
//  * ----------------------------------------------------------------------------
//  * TC_Verify_Database_Data_migrated_to_Site
//  *
//  * DB columns (BoldDeskDb)        -> SITE column (1-based):
//  *   CustomerName + Email         ->  1 Customer Name  "Name\n(Email)"
//  *   DomainName                   ->  2 Domain Name
//  *   CreatedDate                  ->  3 Created On (EST)
//  *   KnownCompany                 ->  5 Known Company
//  *   country                      ->  6 Country
//  *   IsTrialTenant (Yes/No)       ->  8 Is Trial Tenant
//  *   Status                       ->  9 Status
//  *   PlanName                     -> 10 Plan Name
//  *   PlanType                     -> 11 Plan Type
//  *   Price                        -> 12 Pricing
//  *   Agents                       -> 13 Agents
//  *   ActiveDtPayment (Yes/No)     -> 14 Is Active DT Payment
//  *   Region                       -> 15 Region
//  *   PerAgentPriceInPerMonth      -> 18 Per Agent Price (per month)
//  *   IsCustom (0/1 -> No/Yes)     -> 20 Is Custom Pricing
//  *   LastPaymentDate              -> 30 Last Payment On (EST)
//  *   Company                      -> 31 Company
//  *   CreatedUserName              -> 34 Created By
//  *   TenantId                     -> 35 Tenant Id
//  *
//  * Columns without a direct DB column (Company Sales, No of Tickets, ...)
//  * are not asserted.
//  */

// const norm = (value: string): string => String(value ?? '').replace(/\s+/g, ' ').trim();

// /** DB date -> "M/D/YYYY" prefix so it can be compared with the site's date cell. */
// const datePart = (value: string): string => {
//     const d = new Date(value);
//     if (isNaN(d.getTime())) return '';
//     return `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`;
// };

// /** DB bit 0/1 -> site Yes/No. */
// const bitToYesNo = (v: number | boolean | null | undefined): string =>
//     (v === true || v === 1) ? 'Yes' : 'No';

// /**
//  * Generic positional grid reader: walks all pages and fills the given
//  * arrays with the text of the given 1-based column indexes.
//  * columnMap: output-array-name -> grid column number.
//  */
// async function collectGridColumns(page: any, columnMap: Record<string, number>): Promise<Record<string, string[]>> {

//     const out: Record<string, string[]> = {};
//     for (const key of Object.keys(columnMap)) out[key] = [];

//     let total = Number(await page.locator('#record-total').innerText());
//     let remaining = total;

//     while (remaining > 0) {

//         const rowsOnPage = await page.locator('//*[@id="gridcollection_content_table"]/tbody/tr').count();

//         for (let r = 1; r <= rowsOnPage; r++) {
//             for (const [key, col] of Object.entries(columnMap)) {
//                 out[key].push(norm(String(await page.locator(
//                     `//*[@id="gridcollection_content_table"]/tbody/tr[${r}]/td[${col}]`
//                 ).innerText())));
//             }
//         }

//         const nextDisabled = await page.locator('[aria-label="Go to next page"]:disabled, .e-nextpagedisabled').first().isVisible().catch(() => false);
//         if (nextDisabled) break;

//         remaining -= rowsOnPage;
//         if (remaining <= 0) break;

//         await page.locator('//*[@id="gridcollection"]/div[6]/div[3]/div[6]').click();
//         await page.waitForTimeout(5000);
//     }

//     // back to first page
//     await page.locator('//*[@id="gridcollection"]/div[6]/div[3]/div[1]').click().catch(() => { });
//     await page.waitForTimeout(3000);
//     return out;
// }

// test.beforeAll(async () => {

//     setup = await defaultBrowser();
//     await setup.page.goto(site.Dev_BoldSign_TenantList);
//     await setup.page.locator('.body-section').first().waitFor({ state: 'visible' });
//     await setup.page.waitForLoadState('networkidle').catch(() => { });
//     await setup.page.waitForTimeout(5000);
// });

// test.afterEach(async () => {

//     const isFirstPage = await setup.page.locator('.e-currentitem').first().getByText('1').isVisible().catch(() => false);
//     if (!isFirstPage) {
//         await setup.functions.navigateToFirstPage();
//     }
// });

// test.afterAll(async () => {
//     await setup.page.close();
//     await setup.browser.close();
// });

// test('TC_Verify_Database_Data_migrated_to_Site', async ({ }) => {

//     test.setTimeout(3000000);   // full-dataset walk takes a while

//     const currentDate = new Date();
//     const START_DATE = new Date(currentDate);
//     START_DATE.setDate(START_DATE.getDate() - 29);

//     // ---- DB SIDE ----
//     const data = await BoldDeskDb.getTenantList({
//         startDate: START_DATE,
//         endDate: new Date()
//         // canIncludeSyncfusionTenant omitted -> internal tenants excluded
//     });

//     await setup.thisPageFilter.setCustomRange(`${await setup.functions.siteDateFormat(START_DATE)} - ${await setup.functions.siteDateFormat(currentDate)}`)

//     console.log(`DB rows fetched: ${data.length}`);
//     expect(data.length, 'Database must return BoldDesk tenant rows').toBeGreaterThan(0);

//     // ---- SITE SIDE — collect every column needed for comparison ----
//     const site = await collectGridColumns(setup.page, {
//         customerCell: 1,      // "Name\n(Email)"
//         domainName:   2,      // Domain Name
//         createdOn:    3,      // Created On (EST)
//         knownCompany: 5,      // Known Company
//         country:      6,      // Country
//         isTrial:      8,      // Is Trial Tenant
//         status:       9,      // Status
//         planName:     10,     // Plan Name
//         planType:     11,     // Plan Type
//         pricing:      12,     // Pricing
//         agents:       13,     // Agents
//         isActiveDt:   14,     // Is Active DT Payment
//         region:       15,     // Region
//         perAgentPrice:18,     // Per Agent Price (per month)
//         isCustom:     20,     // Is Custom Pricing
//         lastPaymentOn:30,     // Last Payment On (EST)
//         company:      31,     // Company
//         createdBy:    34,     // Created By
//         tenantId:     35,     // Tenant Id
//     });

//     console.log(`Site rows collected: ${site.customerCell.length}`);
//     expect(site.customerCell.length, 'Site grid must return rows').toBeGreaterThan(0);

//     // Row-count parity: DB and site must agree.
//     expect(site.customerCell.length,
//         `Row-count mismatch | DB: ${data.length} | Site: ${site.customerCell.length} (check date range / filter alignment)`
//     ).toBe(data.length);

//     // ---- ROW-BY-ROW COMPARISON ----
//     for (let i = 0; i < data.length; i++) {

//         await test.step(`Verify DB row ${i + 1}/${data.length} (${norm(data[i].CustomerName)})`, async () => {

//             const row = data[i];

//             // 1. Customer Name + Email (single cell "Name\n(Email)")
//             const cell = site.customerCell[i];
//             const siteName = cell.split('(')[0].replace(/\s+/g, ' ').trim();
//             expect(siteName, `Customer Name Mismatch | Expected: ${row.CustomerName} | Received: ${siteName}`).toBe(norm(String(row.CustomerName)));

//             const siteEmail = cell.match(/\((.*?)\)/)?.[1]?.trim();
//             expect(siteEmail, `Email Mismatch | Expected: ${row.Email} | Received: ${siteEmail}`).toBe(norm(String(row.Email)));

//             // 2. Domain Name
//             expect(site.domainName[i], `Domain Name Mismatch | Expected: ${row.DomainName} | Received: ${site.domainName[i]}`).toContain(norm(String(row.DomainName ?? '')));

//             // 3. Created On (EST) — compare date part
//             const siteCreatedDate = new Date(site.createdOn[i]);
//             const dbCreatedDate = new Date(row.CreatedDate);

//             const uiDate = siteCreatedDate.toLocaleDateString('en-US');
//             const expectedDate = dbCreatedDate.toLocaleDateString('en-US');

//             expect(uiDate,`Created On Mismatch | Expected: ${expectedDate} | Received: ${uiDate}`).toBe(expectedDate);

//             // 5. Known Company
//             expect(site.knownCompany[i], `Known Company Mismatch | Expected: ${row.KnownCompany} | Received: ${site.knownCompany[i]}`).toContain(norm(String(row.KnownCompany ?? '')));

//             // 6. Country
//             expect(site.country[i], `Country Mismatch | Expected: ${row.country} | Received: ${site.country[i]}`).toContain(norm(String(row.country ?? '')));

//             // 8. Is Trial Tenant (Yes/No)
//             expect(site.isTrial[i], `Is Trial Tenant Mismatch | Expected: ${row.IsTrialTenant} | Received: ${site.isTrial[i]}`).toBe(norm(String(row.IsTrialTenant ?? '')));

//             // 9. Status
//             expect(site.status[i], `Status Mismatch | Expected: ${row.Status} | Received: ${site.status[i]}`).toBe(norm(String(row.Status ?? '')));

//             // 10. Plan Name
//             expect(site.planName[i], `Plan Name Mismatch | Expected: ${row.PlanName} | Received: ${site.planName[i]}`).toContain(norm(String(row.PlanName ?? '')));

//             // 11. Plan Type
//             expect(site.planType[i], `Plan Type Mismatch | Expected: ${row.PlanType} | Received: ${site.planType[i]}`).toContain(norm(String(row.PlanType ?? '')));

//             // 12. Pricing (Price)
//             const sitePrice = Number(site.pricing[i].replace(/[$,]/g, ''));
//             expect(sitePrice, `Pricing Mismatch | Expected: ${row.Price} | Received: ${site.pricing[i]}`).toBe(Number(row.Price));

//             // 13. Agents
//             expect(Number(site.agents[i]), `Agents Mismatch | Expected: ${row.Agents} | Received: ${site.agents[i]}`).toBe(Number(row.Agents ?? 0));

//             // 14. Is Active DT Payment (Yes/No)
//             expect(site.isActiveDt[i], `Is Active DT Payment Mismatch | Expected: ${row.ActiveDtPayment} | Received: ${site.isActiveDt[i]}`).toBe(norm(String(row.ActiveDtPayment ?? '')));

//             // 15. Region
//             expect(site.region[i], `Region Mismatch | Expected: ${row.Region} | Received: ${site.region[i]}`).toBe(norm(String(row.Region ?? '')));

//             // 18. Per Agent Price (per month)
//             const sitePerAgent = Number(site.perAgentPrice[i].replace(/[$,]/g, ''));
//             expect(Math.abs(sitePerAgent - Number(row.PerAgentPriceInPerMonth ?? 0)), `Per Agent Price Mismatch | Expected: ${row.PerAgentPriceInPerMonth} | Received: ${site.perAgentPrice[i]}`).toBeLessThan(0.01);

//             // 20. Is Custom Pricing (DB IsCustom is bit -> Yes/No)
//             expect(site.isCustom[i], `Is Custom Pricing Mismatch | Expected: ${bitToYesNo(row.IsCustom)} | Received: ${site.isCustom[i]}`).toBe(bitToYesNo(row.IsCustom));

//             // 30. Last Payment On (EST) — only when DB has a date
//             const lastPay = String(row.LastPaymentDate ?? '').trim();
//             if (lastPay) {
//                 const siteLastDate = datePart(site.lastPaymentOn[i].split(',')[0] + ' ' + site.lastPaymentOn[i].split(',')[1]);
//                 const dbLastDate = datePart(lastPay);
//                 expect(siteLastDate.toLowerCase(), `Last Payment On Mismatch | Expected: ${dbLastDate} | Received: ${site.lastPaymentOn[i]}`).toContain(dbLastDate.toLowerCase());
//             }

//             // 31. Company
//             expect(site.company[i], `Company Mismatch | Expected: ${row.Company} | Received: ${site.company[i]}`).toContain(norm(String(row.Company ?? '')));

//             // 34. Created By
//             expect(site.createdBy[i], `Created By Mismatch | Expected: ${row.CreatedUserName} | Received: ${site.createdBy[i]}`).toContain(norm(String(row.CreatedUserName ?? '')));

//             // 35. Tenant Id
//             expect(site.tenantId[i].toLowerCase(), `Tenant Id Mismatch | Expected: ${row.TenantId} | Received: ${site.tenantId[i]}`).toContain(norm(String(row.TenantId ?? '')).toLowerCase());

//             console.log(`Row ${i + 1}: ${row.CustomerName} OK`);
//         });
//     }

//     console.log(`TC_Verify_Database_Data_migrated_to_Site: all ${data.length} DB rows verified on the site`);
// });
