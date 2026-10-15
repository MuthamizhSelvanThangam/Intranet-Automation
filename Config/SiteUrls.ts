/**
 * SiteUrls.ts
 * ----------------------------------------------------------------------------
 * Central registry of all Intranet site URLs grouped by environment.
 *
 * This replaces every scattered `Utils/weblink.ts` copy that previously
 * lived inside individual page folders. Import from here:
 *
 *   import { SiteUrls } from '@Config/SiteUrls';
 */
export const SiteUrls = {
    StagingSite: 'https://stagingintranet.syncfusion.com',
    DevSite: 'https://dev-intranetweb.syncfusion.com',
    IntranetWeb: 'https://intranetweb.syncfusion.com',
    Intranet: 'https://intranet.syncfusion.com',

    // Known Company
    KC_BlueTier: 'https://intranetweb.syncfusion.com/knowncompany/blue-tier',

    // Bold BI
    Dev_BoldBI_TenantList: 'https://dev-intranetweb.syncfusion.com/bold-bi/tenant',
    Dev_BoldBI_TenantDetail: 'https://dev-intranetweb.syncfusion.com/boldhub/bold-bi/tenant',
    Dev_BoldBI_TenantDetailOnPremise: 'https://dev-intranetweb.syncfusion.com/bold/bold-bi/on-premise',

    // Bold Desk
    Dev_BoldDesk_Tenants_Usage: 'https://dev-intranetweb.syncfusion.com/bold/bolddesk/tenants/usage',

    // Bold Reports
    Dev_BoldReport_TenantList: 'https://dev-intranetweb.syncfusion.com/bold-reports/tenant',
    Dev_BoldReport_TenantDetail: 'https://dev-intranetweb.syncfusion.com/bold-reports/tenant',
    Dev_BoldReport_TenantDetailOnPremise: 'https://dev-intranetweb.syncfusion.com/bold-reports/on-premise',

    // Customer
    Staging_CustomersDetailPage: 'https://stagingintranet.syncfusion.com/customer'
} as const;

/**
 * @deprecated Backward-compatibility alias for legacy specs still importing
 * `site` from `Utils/weblink`. New code should import `SiteUrls` directly.
 */
export const site = SiteUrls;

export default SiteUrls;
