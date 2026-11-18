import sql from 'mssql';
import { DbConnectionManager } from '../../../../Connection/DbConnectionManager';

export interface TenantFilter {
    startDate?: Date | null;
    endDate?: Date | null;
    statusName?: string | null;
    customerIds?: string | null;
    productType?: string | null;
    plans?: string | null;
    /**
     * TRUE  -> include internal tenants
     * FALSE -> exclude internal tenants: syncfusion.com emails,
     *          IsInternalTenant = 1, Syncfusion KC 4568,
     *          dev360.work, dotfox.in   (mirrors the SP ELSE branch)
     */
    showInternalTenants?: boolean;
    serviceType?: string | null;
    /** '1' = paid (Price > 0), '0' = free (Price <= 0) */
    type?: string | null;
    paymentInterval?: string | null;
    provisionType?: string | null;
}

export class BoldTenantDb {

    public static async getTenantList(
        filter: TenantFilter = {}
    ) {

        const connection =
            await DbConnectionManager.getConnection('dev');

        try {

            const request = connection.request();

            // ---- Safe Inputs ----
            request.input(
                'StartDate',
                sql.DateTime,
                filter.startDate ?? null
            );

            request.input(
                'EndDate',
                sql.DateTime,
                filter.endDate ?? null
            );

            request.input(
                'StatusName',
                sql.VarChar(150),
                filter.statusName?.trim() ?? ''
            );

            request.input(
                'CustomerIds',
                sql.VarChar(sql.MAX),
                filter.customerIds?.trim() ?? ''
            );

            request.input(
                'ProductType',
                sql.VarChar(sql.MAX),
                filter.productType?.trim() ?? ''
            );

            request.input(
                'Plans',
                sql.VarChar(sql.MAX),
                filter.plans?.trim() ?? ''
            );

            // TRUE -> include internal tenants, FALSE -> exclude them
            request.input(
                'IsSyncfusionTenant',
                sql.Bit,
                filter.showInternalTenants === true ? 1 : 0
            );

            request.input(
                'ServiceType',
                sql.VarChar(sql.MAX),
                filter.serviceType?.trim() ?? ''
            );

            request.input(
                'type',
                sql.VarChar(sql.MAX),
                filter.type?.trim() ?? ''
            );

            request.input(
                'PaymentInterval',
                sql.VarChar(sql.MAX),
                filter.paymentInterval?.trim() ?? ''
            );

            request.input(
                'ProvisionType',
                sql.VarChar(sql.MAX),
                filter.provisionType?.trim() ?? ''
            );

            const query = `
                DECLARE @MinDate DATETIME = '2019-01-01';

                SELECT
                    BoldBiTenantdetails.CustomerId,
                    tenantUser.fname AS CustomerName,
                    tenantUser.uid   AS Email,

                    CASE
                        WHEN KnownCompanies.CompanyName IS NULL
                        THEN CustomerType.Type
                        ELSE KnownCompanies.CompanyName
                    END AS KnownCompany,

                    KnownCompanyUserMapper.KnownCompanyId,

                    BoldBiTenantdetails.TenantName,
                    BoldBiTenantdetails.TenantId,
                    BoldBiTenantdetails.NoOfCreators,
                    BoldBiTenantdetails.NoOfUsers,
                    BoldBiTenantdetails.DataStorage,

                    CASE
                        WHEN BoldBiTenantdetails.FractionalPrice IS NOT NULL
                        THEN BoldBiTenantdetails.Price +
                             BoldBiTenantdetails.FractionalPrice
                        ELSE BoldBiTenantdetails.Price
                    END AS Price,

                    BoldBiTenantdetails.CreatedDate,
                    BoldBiTenantdetails.CreatedBy,
                    createdUser.fname AS CreatedUserName,

                    SubscriptionPlans.PlanName AS SubscriptionPlanName,

                    productType.Type AS ProductType,

                    CASE
                        WHEN supportType.SuppportType IS NULL
                        THEN
                            CASE
                                WHEN BoldBIServiceType.ServiceType IS NULL
                                THEN '-'
                                ELSE BoldBIServiceType.ServiceType
                            END
                        ELSE supportType.SuppportType
                    END AS ServiceType,

                    CASE
                        WHEN pt.Id IS NOT NULL
                        THEN pt.Provision
                        ELSE '-'
                    END AS ProvisionType,

                    tenantstatus.Status,

                    BoldBiTenantdetails.HasFreeTrail,
                    BoldBiTenantdetails.HasMultiTenant,

                    interval.Name AS PaymentInterval,

                    tenantUser.country AS country,
                    tenantUser.company AS company

                FROM BoldBiTenantdetails

                INNER JOIN tblUsers tenantUser
                    ON BoldBiTenantdetails.CustomerId = tenantUser.sid

                INNER JOIN Bold_SubscriptionPlans SubscriptionPlans
                    ON BoldBiTenantdetails.PlanId = SubscriptionPlans.Id
                    AND SubscriptionPlans.IsActive = 1

                LEFT JOIN Bold_ProvisionTypes pt
                    ON SubscriptionPlans.ProvisionTypeId = pt.Id
                    AND pt.IsActive = 1

                INNER JOIN Bold_ProductType productType
                    ON SubscriptionPlans.ProductType = productType.Id

                INNER JOIN Bold_PaymentType interval
                    ON SubscriptionPlans.PaymentType = interval.Id
                    AND interval.IsActive = 1

                LEFT JOIN Bold_ServiceType BoldBIServiceType
                    ON BoldBiTenantdetails.ServiceType = BoldBIServiceType.Id
                    AND BoldBIServiceType.IsActive = 1

                LEFT JOIN BD_CustomerSupportTypeDetails cusupporttype
                    ON BoldBiTenantdetails.CustomerId = cusupporttype.CustomerId
                    AND cusupporttype.IsActive = 1

                LEFT JOIN BoldDesk_SupportType supportType
                    ON cusupporttype.SupportType = supportType.Id
                    AND supportType.IsActive = 1

                LEFT JOIN KnownCompanyUserMapper
                    ON KnownCompanyUserMapper.CustomerId = BoldBiTenantdetails.CustomerId
                    AND KnownCompanyUserMapper.IsActive = 1

                LEFT JOIN KnownCompanies
                    ON KnownCompanyUserMapper.KnownCompanyId = KnownCompanies.CompanyId
                    AND KnownCompanies.IsActive = 1

                INNER JOIN CustomerType
                    ON tenantUser.CustomerTypeId = CustomerType.Id
                    AND CustomerType.IsActive = 1

                INNER JOIN tblUsers createdUser
                    ON createdUser.sid = BoldBiTenantdetails.CreatedBy

                INNER JOIN boldbitenantstatus tenantstatus
                    ON tenantstatus.Id = BoldBiTenantdetails.StatusId
                    AND tenantstatus.IsActive = 1

                WHERE
                    BoldBiTenantdetails.CreatedDate >=
                        ISNULL(@StartDate, @MinDate)

                    AND BoldBiTenantdetails.CreatedDate <=
                        ISNULL(@EndDate, GETDATE())

                    AND BoldBiTenantdetails.IsActive = 1

                    AND (
                        @StatusName = ''
                        OR tenantstatus.Status IN (
                            SELECT value
                            FROM SplitString(@StatusName, ',')
                        )
                    )

                    AND (
                        @Plans = ''
                        OR SubscriptionPlans.PlanName IN (
                            SELECT value
                            FROM SplitString(@Plans, ',')
                        )
                    )

                    AND (
                        @CustomerIds = ''
                        OR CAST(BoldBiTenantdetails.CustomerId AS VARCHAR) IN (
                            SELECT value
                            FROM SplitString(@CustomerIds, ',')
                        )
                    )

                    AND (
                        @ProductType = ''
                        OR CAST(SubscriptionPlans.ProductType AS VARCHAR) IN (
                            SELECT value
                            FROM SplitString(@ProductType, ',')
                        )
                    )

                    AND (
                        @ProvisionType = ''
                        OR CAST(pt.Id AS VARCHAR) IN (
                            SELECT value
                            FROM SplitString(@ProvisionType, ',')
                        )
                    )

                    AND (
                        @PaymentInterval = ''
                        OR CAST(interval.Id AS VARCHAR) IN (
                            SELECT value
                            FROM SplitString(@PaymentInterval, ',')
                        )
                    )

                    AND (
                        @ServiceType = ''
                        OR supportType.Id IN (
                            SELECT value
                            FROM SplitString(@ServiceType, ',')
                        )
                    )

                    -- ========== Show Internal Tenants switch ==========
                    -- TRUE  (@IsSyncfusionTenant = 1): internal tenants INCLUDED
                    -- FALSE (@IsSyncfusionTenant = 0): internal tenants EXCLUDED
                    --      (mirrors the SP ELSE branch: syncfusion.com emails,
                    --       IsInternalTenant = 1, Syncfusion KC 4568,
                    --       dev360.work, dotfox.in)
                    AND (
                        @IsSyncfusionTenant = 1
                        OR (
                            tenantUser.uid NOT LIKE '%@syncfusion.com%'
                            AND (BoldBiTenantdetails.IsInternalTenant IS NULL
                                 OR BoldBiTenantdetails.IsInternalTenant = 0)
                            AND (KnownCompanyUserMapper.KnownCompanyId IS NULL
                                 OR KnownCompanyUserMapper.KnownCompanyId != 4568)
                            AND tenantUser.uid NOT LIKE '%@dev360.work%'
                            AND tenantUser.uid NOT LIKE '%@dotfox.in%'
                        )
                    )

                    -- ========== Paid / Free switch (type) ==========
                    AND (
                        @type = ''
                        OR (@type = '1' AND (
                            CASE
                                WHEN BoldBiTenantdetails.FractionalPrice IS NOT NULL
                                THEN BoldBiTenantdetails.Price +
                                     BoldBiTenantdetails.FractionalPrice
                                ELSE BoldBiTenantdetails.Price
                            END > 0
                        ))
                        OR (@type = '0' AND (
                            CASE
                                WHEN BoldBiTenantdetails.FractionalPrice IS NOT NULL
                                THEN BoldBiTenantdetails.Price +
                                     BoldBiTenantdetails.FractionalPrice
                                ELSE BoldBiTenantdetails.Price
                            END <= 0
                        ))
                    )

                ORDER BY
                    BoldBiTenantdetails.CreatedDate DESC;
            `;

            const result =
                await request.query(query);

            return result.recordset;

        } catch (error) {

            console.error(
                'Error while fetching tenant list:',
                error
            );

            throw error;

        } finally {

            await connection.close();
        }
    }
}