/**
 * FinancialReportConstants.ts
 * ----------------------------------------------------------------------------
 * Static lookup data shared across RevenueReports and financial test cases
 * (deferred-revenue schedules, MRR categories, booking types). Centralizing
 * these prevents drift between DB-side constants and the spec assertions.
 */
export const DeferredRevenueCategories = {
    New: 'New',
    Renewal: 'Renewal',
    Upgrade: 'Upgrade',
    Downgrade: 'Downgrade',
    Cancel: 'Cancel'
} as const;

export const MRRCategories = {
    Active: 'Active',
    Trial: 'Trial',
    Suspended: 'Suspended',
    Deleted: 'Deleted',
    Churn: 'Churn'
} as const;

export const BookingTypes = {
    New: 'New',
    Renewal: 'Renewal',
    Upsell: 'Upsell',
    CrossSell: 'Cross Sell',
    Downsell: 'Downsell'
} as const;

export default {
    DeferredRevenueCategories,
    MRRCategories,
    BookingTypes
};
