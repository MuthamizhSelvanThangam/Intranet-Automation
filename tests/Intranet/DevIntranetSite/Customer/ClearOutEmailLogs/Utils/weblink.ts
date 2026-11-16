import { SiteUrls } from '../../../../../../Config/SiteUrls';

export const site = {
    // Base URLs come from Config/SiteUrls.ts (single source of truth)
    StagingSite: SiteUrls.StagingSite,
    DevSite: SiteUrls.DevSite,
    IntranetWeb: SiteUrls.IntranetWeb,
    Intranet: SiteUrls.Intranet,

    // ClearOut Email Logs
    // TODO: confirm exact URL with the dev team (pattern follows other Intranet pages)
    Dev_ClearOutEmailLogs: 'https://dev-intranetweb.syncfusion.com/clearout-logs',
}
