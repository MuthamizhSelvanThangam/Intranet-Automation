import { SiteUrls } from '../../../../../../Config/SiteUrls';

export const site = {
    // Base URLs come from Config/SiteUrls.ts (single source of truth)
    StagingSite: SiteUrls.StagingSite,
    DevSite: SiteUrls.DevSite,
    IntranetWeb: SiteUrls.IntranetWeb,
    Intranet: SiteUrls.Intranet,

    // New Customer Revenue List  (https://dev-intranetweb.syncfusion.com/customer/newrevenue)
    Dev_NewCustomerRevenueList: `${SiteUrls.DevSite}/customer/newrevenue`,
}
