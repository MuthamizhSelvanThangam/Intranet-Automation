import sql from 'mssql';
import { DbConnectionManager } from '../../../../Connection/DbConnectionManager';

/**
 * BoldDeskDb.ts
 * ----------------------------------------------------------------------------
 * BoldDesk Tenants DB queries — mirrors Webdt_BoldDesk_TenantList_V6 as an
 * inline parameterized query (same columns, same IF/ELSE behavior).
 *
 * The internal-tenants switch: @CanIncludeSyncfusionTenant
 *   1 -> INCLUDE internal tenants  (IF branch)
 *   0 -> EXCLUDE internals: syncfusion.com emails, deskdetails.isinternal = 1,
 *        Syncfusion KC 4568       (ELSE branch)
 */

export interface BoldDeskTenantFilter {
    startDate?: Date | null;
    endDate?: Date | null;
    /** TRUE = include internal tenants; FALSE = exclude them (default) */
    canIncludeSyncfusionTenant?: boolean;
    selectedPlans?: string;
    selectedPlanType?: string;
    selectedStatus?: string;
    /** 0 = all payment types */
    paymentType?: number;
    /** TRUE = only custom-price tenants */
    shownOnlyCustomPriceTenant?: boolean;
    region?: string;
    /** TRUE = only HIPAA-compliant tenants */
    showHIPAACompliant?: boolean;
    /** TRUE = only chat-enabled tenants */
    showIsChatEnabled?: boolean;
}

export class BoldDeskDb {

    public static async getTenantList(filter: BoldDeskTenantFilter = {}) {

        const connection = await DbConnectionManager.getConnection('dev');

        try {
            const request = connection.request();

            // ---- Safe Inputs ----
            request.input('StartDate',                  sql.DateTime, filter.startDate ?? null);
            request.input('EndDate',                    sql.DateTime, filter.endDate ?? null);
            request.input('CanIncludeSyncfusionTenant', sql.Bit, filter.canIncludeSyncfusionTenant === true ? 1 : 0);
            request.input('SelectedPlans',              sql.VarChar(sql.MAX), filter.selectedPlans?.trim() ?? '');
            request.input('SelectedPlanType',           sql.VarChar(sql.MAX), filter.selectedPlanType?.trim() ?? '');
            request.input('SelectedStatus',             sql.VarChar(sql.MAX), filter.selectedStatus?.trim() ?? '');
            request.input('PaymentType',                sql.Int,    filter.paymentType ?? 0);
            request.input('ShownOnlyCustomPriceTenant', sql.Bit, filter.shownOnlyCustomPriceTenant === true ? 1 : 0);
            request.input('Region',                     sql.VarChar(sql.MAX), (filter.region ?? '').trim());
            request.input('ShowHIPAACompliant',         sql.Bit, filter.showHIPAACompliant === true ? 1 : 0);
            request.input('ShowIsChatEnabled',          sql.Bit, filter.showIsChatEnabled === true ? 1 : 0);

            // SELECT body shared by both branches (IF / ELSE differ only in
            // the internal-tenant exclusion block of the WHERE clause).
            const selectBody = `
                SELECT DISTINCT
                    BoldBiTenantdetails.Id        AS Id,
                    BoldBiTenantdetails.CustomerId AS CustomerId,
                    users.fname                   AS CustomerName,
                    users.uid                     AS Email,
                    CASE WHEN KnownCompanies.CompanyName IS NULL
                         THEN CustomerType.Type ELSE KnownCompanies.CompanyName
                    END                           AS KnownCompany,
                    users.company                 AS Company,
                    KnownCompanyUserMapper.KnownCompanyId AS KnownCompanyId,
                    BoldBiTenantdetails.TenantId  AS TenantId,
                    BoldBiTenantdetails.TenantName AS DomainName,
                    BoldBiTenantdetails.Price     AS Price,
                    BoldBiTenantdetails.numberofagents + deskdetails.FlatFeeAgents AS Agents,
                    BoldBiTenantdetails.CreatedDate AS CreatedDate,

                    CASE WHEN mapper.OrderId IS NOT NULL
                         THEN (SELECT TOP 1 CONVERT(NVARCHAR(MAX), payment.PaymentDate, 121)
                               FROM Bold_OrderMapper mappers
                               JOIN sl_transaction transactions ON transactions.OrderId = mappers.orderid
                               JOIN SL_TransactionPayment payment ON payment.TransactionId = transactions.TransactionId
                               WHERE mappers.tenantid = mapper.tenantid AND mappers.isactive = 1
                                     AND payment.IsActive = 1
                               ORDER BY payment.PaymentDate DESC)
                         ELSE '' END AS LastPaymentDate,

                    deskdetails.iscustom          AS IsCustom,
                    deskdetails.peragentprice     AS PerAgentPrice,

                    CASE WHEN deskdetails.deletedOn IS NOT NULL
                         THEN CONVERT(NVARCHAR(MAX), deskdetails.deletedOn, 121) ELSE '' END AS DeletedDate,
                    CASE WHEN deskdetails.SuspendedOn IS NOT NULL
                         THEN CONVERT(NVARCHAR(MAX), deskdetails.SuspendedOn, 121) ELSE '' END AS SuspendedDate,

                    BoldBiTenantdetails.CreatedBy AS CreatedBy,
                    createdUser.fname             AS CreatedUserName,
                    SubscriptionPlans.PlanName    AS PlanName,
                    paymentType.Name              AS PaymentInterval,

                    CASE WHEN BoldBiTenantdetails.Price IS NOT NULL AND BoldBiTenantdetails.Price > 0
                              AND BoldBiTenantdetails.numberofagents + deskdetails.FlatFeeAgents > 0
                              AND (((BoldBiTenantdetails.numberofagents + deskdetails.FlatFeeAgents) > 1)
                                   OR paymentType.NoOfMonths > 1)
                         THEN CONVERT(DECIMAL(16,2), (((BoldBiTenantdetails.Price * 1.00)
                              / (BoldBiTenantdetails.numberofagents + deskdetails.FlatFeeAgents))
                              / paymentType.NoOfMonths))
                         ELSE CONVERT(DECIMAL(16,2), BoldBiTenantdetails.Price)
                    END AS PerAgentPriceInPerMonth,

                    SubscriptionPlans.ProductType AS ProductId,
                    productType.Type              AS ProductType,
                    tenantstatus.DisplayName     AS Status,

                    CASE WHEN deskdetails.ActiveDtPayment IS NULL OR deskdetails.ActiveDtPayment = 0
                         THEN 'No' ELSE 'Yes' END AS ActiveDtPayment,

                    CASE WHEN deskdetails.Region IS NULL OR deskdetails.Region = 0
                         THEN '-' ELSE region.Name END AS Region,

                    CASE WHEN mapper.OrderId IS NULL THEN 'Yes' ELSE 'No' END AS IsTrialTenant,

                    CASE WHEN mapper.OrderId IS NULL
                         THEN CASE WHEN BoldBiTenantdetails.TrialEndDate IS NOT NULL
                                    THEN CONVERT(NVARCHAR(MAX), BoldBiTenantdetails.TrialEndDate, 121)
                                    ELSE '' END
                         ELSE (SELECT TOP 1 CONVERT(NVARCHAR(MAX), details.EndDate, 121)
                               FROM Bold_OrderMapper mappers
                               JOIN SL_License license ON license.orderid = mappers.orderid AND mappers.isactive = 1
                               JOIN sl_licensedetails details ON license.licenseid = details.licenseid
                               WHERE mappers.tenantid = mapper.tenantid
                               ORDER BY details.LicenseDetails DESC)
                    END AS NextPaymentDate,

                    users.country,
                    ISNULL(planType.planType, '-') AS PlanType,
                    deskdetails.isHipaaCompliant AS IsHipaaCompliant,
                    ISNULL(deskdetails.IsChatEnabled, 0) AS IsChatEnabled

                FROM BoldBiTenantdetails
                JOIN tblUsers users               ON BoldBiTenantdetails.CustomerId = users.sid
                JOIN Bold_SubscriptionPlans SubscriptionPlans
                    ON BoldBiTenantdetails.PlanId = SubscriptionPlans.Id AND SubscriptionPlans.IsActive = 1
                JOIN Bold_ProductType productType ON SubscriptionPlans.ProductType = productType.Id
                JOIN Bold_PaymentType paymentType ON SubscriptionPlans.paymentType = paymentType.Id
                LEFT JOIN KnownCompanyUserMapper
                    ON KnownCompanyUserMapper.CustomerId = BoldBiTenantdetails.CustomerId AND KnownCompanyUserMapper.IsActive = 1
                LEFT JOIN KnownCompanies
                    ON KnownCompanyUserMapper.KnownCompanyId = KnownCompanies.CompanyId AND KnownCompanies.IsActive = 1
                JOIN CustomerType  ON users.CustomerTypeId = CustomerType.Id AND CustomerType.IsActive = 1
                JOIN tblUsers createdUser ON createdUser.sid = BoldBiTenantdetails.CreatedBy
                JOIN boldbitenantstatus tenantstatus
                    ON tenantstatus.id = BoldBiTenantdetails.statusid AND tenantstatus.IsActive = 1
                JOIN BoldDesk_TenantDetails deskdetails ON BoldBiTenantdetails.id = deskdetails.tenantmappingid
                LEFT JOIN Bold_Ordermapper mapper ON BoldBiTenantdetails.Id = mapper.TenantId AND mapper.IsActive = 1
                LEFT JOIN BoldDesk_Region region ON deskdetails.region = region.Id AND region.isactive = 1
                LEFT JOIN BoldDesk_PlanType planType ON deskdetails.planTypeId = planType.id
                LEFT JOIN BoldDesk_TenantLeadReferral leadreferral ON deskdetails.tenantmappingid = leadreferral.TenantMappingId

                WHERE BoldBiTenantdetails.CreatedDate >= ISNULL(@StartDate, '2022-01-01')
                  AND BoldBiTenantdetails.IsActive = 1
                  AND BoldBiTenantdetails.CreatedDate <= ISNULL(@EndDate, GETDATE())
                  AND SubscriptionPlans.ProductType = 6   -- Bold Desk
                  AND deskdetails.isactive = 1
                  AND (deskdetails.IsPartnerTenant != 1 OR deskdetails.IsPartnerTenant IS NULL)
                  AND (@SelectedPlans = '' OR SubscriptionPlans.PlanName IN (SELECT value FROM dbo.SplitString(@SelectedPlans, ',')))
                  AND (@SelectedPlanType = '' OR planType.PlanType IN (SELECT value FROM dbo.SplitString(@SelectedPlanType, ',')))
                  AND (@SelectedStatus = '' OR tenantstatus.DisplayName IN (SELECT value FROM dbo.SplitString(@SelectedStatus, ',')))
                  AND (@PaymentType = 0 OR @PaymentType = SubscriptionPlans.PaymentType)
                  AND (@ShownOnlyCustomPriceTenant = 0 OR (@ShownOnlyCustomPriceTenant = 1 AND deskdetails.iscustom = 1))
                  AND (@ShowHIPAACompliant = 0 OR (@ShowHIPAACompliant = 1 AND deskdetails.IsHipaaCompliant = 1))
                  AND (@ShowIsChatEnabled = 0 OR (@ShowIsChatEnabled = 1 AND deskdetails.IsChatEnabled = 1))
                  AND (@Region = '' OR region.Name IN (SELECT value FROM dbo.SplitString(@Region, ',')))

                  ORDER BY
                    BoldBiTenantdetails.CreatedDate DESC;
            `;

            // IF branch: internals INCLUDED -> no exclusion block
            // ELSE branch: internals EXCLUDED
            const internalExclusion = `
                  AND users.uid NOT LIKE '%@syncfusion.com%'
                  AND (deskdetails.isinternal IS NULL OR deskdetails.isinternal = 0)
                  AND (KnownCompanyUserMapper.KnownCompanyId IS NULL OR KnownCompanyUserMapper.KnownCompanyId != 4568)
            `;

            const query = `
                ${selectBody}
                ${filter.canIncludeSyncfusionTenant === true ? '' : internalExclusion}
                ORDER BY BoldBiTenantdetails.CreatedDate DESC;
            `;

            const result = await request.query(query);
            return result.recordset;

        } catch (error) {
            console.error('Error while fetching BoldDesk tenant list:', error);
            throw error;
        } finally {
            await connection.close();
        }
    }
}
