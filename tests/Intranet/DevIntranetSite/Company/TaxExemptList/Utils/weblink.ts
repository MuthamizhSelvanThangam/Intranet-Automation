import { SiteUrls } from '../../../../../../Config/SiteUrls';

export const site = {
    // Base URLs come from Config/SiteUrls.ts (single source of truth)
    StagingSite: SiteUrls.StagingSite,
    DevSite: SiteUrls.DevSite,
    IntranetWeb: SiteUrls.IntranetWeb,
    Intranet: SiteUrls.Intranet,

    // KC TaxExempt List page
    // TODO: confirm exact URL with the dev team (pattern follows other Intranet pages)
    KC_TaxExemptList: 'https://dev-intranetweb.syncfusion.com/kc/taxexemptlist',
}
