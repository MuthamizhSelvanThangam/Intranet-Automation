import { Page, Locator } from "@playwright/test";

/**
 * Other.ts
 * ----------------------------------------------------------------------------
 * New Customer Revenue List — toolbar, summary tiles, grid and link-column locators.
 *
 * Summary tiles (left to right):
 *   1 Total Count            2 Total Revenue
 *   3 NLR Opp Count          4 NLR Opp Revenue
 *   5 DOS General Opp Count  6 DOS General Opp Revenue
 *
 * Grid columns (1-based): see GRID_COLUMNS.
 *
 * NOT under test: the top-right global Search box, Create Ticket, Exceptioless.
 *
 * Locators marked "TODO verify" were not confirmed on the live DOM yet.
 */

export const GRID_COLUMNS = {
    CustomerName: 1,
    Company: 2,
    KnownCompany: 3,
    RevenueType: 4,
    OrderId: 5,
    ShippingCountry: 6,
    Tier: 7,
    Product: 8,
    OrderStatus: 9,
    OrderedDate: 10,
    OpportunityName: 11,
    OppClosedDate: 12,
    Amount: 13,
    Activity: 14,
} as const;

export const GRID_HEADERS = [
    'Customer Name', 'Company', 'Known Company', 'Revenue type', 'Order Id', 'Shipping Country', 'Tier',
    'Product', 'Order Status', 'Ordered Date (EST)', 'Opportunity Name', 'Opportunity Closed Date (EST)', 'Amount', 'Activity',
];

export const TILE_LABELS = [
    'Total Count', 'Total Revenue', 'NLR Opp Count', 'NLR Opp Revenue', 'DOS General Opp Count', 'DOS General Opp Revenue',
];

// TODO verify: which Revenue type values feed the NLR / DOS General tiles (a row shows "Sales NLR - General").
export const NLR_REVENUE_TYPE = /NLR/i;
export const DOS_REVENUE_TYPE = /DOS/i;

export class ThisPageLocators {

    readonly excelExportBtn: Locator;
    readonly InfoBtn: Locator;
    readonly RefreshBtn: Locator;
    readonly GridSearchBar: Locator;
    readonly recordTotal: Locator;
    readonly isNoRecord: Locator;
    readonly gridRows: Locator;
    readonly infoDialog: Locator;

    // Link columns
    readonly CustomerNameLink: Locator;       // col 1
    readonly OrderIdLink: Locator;            // col 5
    readonly OpportunityNameLink: Locator;    // col 11
    readonly ActivityColumnLinks: Locator;    // col 14 ("Activity" and "Page Visit")

    constructor(public page: Page) {

        this.excelExportBtn = page.locator('#gridcollection_excelexport').nth(0);
        this.InfoBtn = page.getByText('Info', { exact: true }).nth(0); // TODO verify
        this.RefreshBtn = page.getByText('Refresh', { exact: true }).nth(0);
        this.GridSearchBar = page.locator('#gridcollection_searchbar').nth(0); // TODO verify
        this.recordTotal = page.locator('#record-total').nth(0);
        this.isNoRecord = page.locator('.e-emptyrow').nth(0);
        this.gridRows = page.locator('//*[@id="gridcollection_content_table"]/tbody/tr');
        this.infoDialog = page.locator('.e-dlg-content:visible, .popover-body').first(); // TODO verify

        this.CustomerNameLink = page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[1]//a');
        this.OrderIdLink = page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[5]//a');
        this.OpportunityNameLink = page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[11]//a');
        this.ActivityColumnLinks = page.locator('//*[@id="gridcollection_content_table"]/tbody/tr/td[14]//a');
    }

    /** Summary tile container (1-based, see header). */
    tile(n: number): Locator {
        return this.page.locator(`//*[@id="main-section"]/div[3]/div/div/div[${n}]`); // TODO verify — same tile pattern as BoldBI Tenants
    }
}
