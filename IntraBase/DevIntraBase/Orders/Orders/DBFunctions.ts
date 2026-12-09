import sql from 'mssql';
import { DbConnectionManager } from '../../../Connection/DbConnectionManager';


// Usageof the function in the codebase is commented out, so I am commenting out the import statements to avoid unused import errors. If you want to use the function, you can uncomment the below code and use it in your codebase.
// import {
//     OrdersListDb,
//     OrdersListFilter
// } from './OrdersListDb';

// const filter: OrdersListFilter = {
//     startDate: new Date('2026-12-06T00:00:00'),
//     endDate: new Date('2026-12-08T23:59:59'),

//     // Comma-separated display values
//     paymentInterval: 'Monthly,Yearly',
//     productType: 'Syncfusion,Bold BI',
//     licenseType: 'Retail,Flat',

//     // Comma-separated database IDs
//     orderStatus: '1,2',
//     orderType: '1,9',

//     // Other filters
//     zeroDollarOrderType: 'Community,Extend/Shorten,Others',
//     shownOnlyFortuneCompany: 'No',
//     includeTestOrders: 'No',
//     negativeAdjustmentOrder: 'No',
//     purchaseType: 'Renewal',
//     isExcludeTax: true,
//     includePastUsageOrders: 'No',
//     includeCancelledReturnedOrders: 'Yes'
// };

// const orders = await OrdersListDb.getOrdersList(filter);

// console.log(orders);

export interface OrdersListFilter {
    startDate?: Date | null;
    endDate?: Date | null;
    paymentInterval?: string | null;
    productType?: string | null;
    licenseType?: string | null;
    orderStatus?: string | null;
    zeroDollarOrderType?: string | null;
    shownOnlyFortuneCompany?: string | null;
    includeTestOrders?: string | null;
    orderType?: string | null;
    negativeAdjustmentOrder?: string | null;
    purchaseType?: string | null;
    isExcludeTax?: boolean;
    includePastUsageOrders?: string | null;
    includeCancelledReturnedOrders?: string | null;
}

export interface OrdersListRow {
    Id: number;
    CustomerId: number;
    CustomerName: string | null;
    CustomerEmail: string | null;
    Company: string | null;
    KCId: number;
    KCName: string | null;
    ShipToCountry: string | null;
    OrderId: number;
    OrderNumber: string | null;
    OrderAmount: number;
    AmountWithoutTax: number;
    OrderStatus: string | null;
    OrderDate: Date;
    OrderOn: string;
    PaymentInterval: string | null;
    ProductType: string;
    OrderType: string;
    LicenseType: string;
    TotalAmount: number;
    RevenueAmount: number;
    NetAmount: number;
    NegativeAmount: number;
    CancelledAmount: number;
    ReturnedAmount: number;
    FailureAmount: number;
    FortuneCompanyRank: number;
    IsRenewalOrder: 'Yes' | 'No';
    PaidAmount: number;
    CancelledReturnedAmount: number;
    CancelledReturnedOn: Date | null;
}

const YES_NO = ['Yes', 'No'];
const BLANK_YES_NO = ['', 'Yes', 'No'];

function requireOneOf(
    value: string,
    name: string,
    allowed: string[]
): string {
    if (!allowed.includes(value)) {
        throw new Error(
            `Invalid value for ${name}. Allowed values: ${allowed
                .map((item) => item || "''")
                .join(', ')}.`
        );
    }

    return value;
}

/**
 * mssql sends JavaScript Dates as UTC by default. Re-express the local
 * wall-clock fields as UTC so SQL Server receives the intended date/time.
 */
function toSqlDateTime(value?: Date | null): Date | null {
    if (!value) {
        return null;
    }

    if (Number.isNaN(value.getTime())) {
        throw new Error('Invalid date value supplied.');
    }

    return new Date(Date.UTC(
        value.getFullYear(),
        value.getMonth(),
        value.getDate(),
        value.getHours(),
        value.getMinutes(),
        value.getSeconds(),
        value.getMilliseconds()
    ));
}



const ORDERS_LIST_QUERY = `
SET NOCOUNT ON;

IF OBJECT_ID('tempdb..#OrderData') IS NOT NULL
    DROP TABLE #OrderData;

IF OBJECT_ID('tempdb..#IncludesPriorOrderData') IS NOT NULL
    DROP TABLE #IncludesPriorOrderData;

DECLARE @MinDate DATETIME = '2019-10-01';

DECLARE @currentFortuneYear INT =
(
    SELECT TOP 1 currentYear.Id
    FROM KC_FortuneCompany_Years currentYear
    WHERE currentYear.IsActive = 1
    ORDER BY currentYear.Id DESC
);

DECLARE @OrderStartDate DATETIME =
    ISNULL(@StartDate, @MinDate);

DECLARE @OrderEndDate DATETIME =
    ISNULL(@EndDate, GETDATE());

--------------------- Get order list without prior month cancelled and returned orders -------------------

IF @IncludeCancelledReturnedOrders = 'No'
BEGIN

    ;WITH BaseOrderIds AS
    (
        SELECT o.OrderId
        FROM SL_Orders o
        WHERE o.OrderDate >= @OrderStartDate
          AND o.OrderDate <= @OrderEndDate
    ),
    RenewalOrders AS
    (
        SELECT DISTINCT od.OrderId
        FROM BaseOrderIds bo
        JOIN SL_OrderDetails od
            ON od.OrderId = bo.OrderId
        JOIN SL_SubscriptionProductsMapping s
            ON s.SubscriptionPid = od.ProductID

        UNION

        SELECT DISTINCT ods.OrderId
        FROM BaseOrderIds bo
        JOIN SL_OrderDetails ods
            ON ods.OrderId = bo.OrderId
        JOIN Products p
            ON p.Pid = ods.ProductId
        JOIN SL_Orders o
            ON o.OrderId = ods.OrderId
        WHERE p.ProductCategoryId <> 1
          AND o.OrderSourceId IN (9,11,12,13)
    ),
    GlobalLicenseOrders AS
    (
        SELECT DISTINCT g.OrderId
        FROM BaseOrderIds bo
        JOIN SL_GlobalLicenseClientRepMapping g
            ON g.OrderId = bo.OrderId
        WHERE g.HasGlobal = 1
          AND g.IsActive = 1
    ),
    TeamLicenseOrders AS
    (
        SELECT DISTINCT od.OrderId
        FROM BaseOrderIds bo
        JOIN SL_OrderDetails od
            ON od.OrderId = bo.OrderId
        JOIN Products p
            ON p.Pid = od.ProductID
        WHERE p.ProductOfferID = 4
          AND od.ProductID IN
          (
              8290,8291,8292,8312,8313,8314,
              8319,8320,8321,8322,
              8327,8328,8329,8330,8331,8332
          )
    ),
    FlatLicenseOrders AS
    (
        SELECT DISTINCT od.OrderId
        FROM BaseOrderIds bo
        JOIN SL_OrderDetails od
            ON od.OrderId = bo.OrderId
        JOIN Products p
            ON p.Pid = od.ProductID
        WHERE p.ProductOfferID IN (4,5)
    ),
    CommunityLicenseOrders AS
    (
        SELECT DISTINCT od.OrderId
        FROM BaseOrderIds bo
        JOIN SL_OrderDetails od
            ON od.OrderId = bo.OrderId
        WHERE od.ProductID = 7726
    ),
    DocumentSolutionOrders AS
    (
        SELECT DISTINCT od.OrderId
        FROM BaseOrderIds bo
        JOIN SL_OrderDetails od
            ON od.OrderId = bo.OrderId
        JOIN SL_OrderDocumentDetails d
            ON od.OrderDetailId = d.OrderDetailId

        UNION

        SELECT DISTINCT od.OrderId
        FROM BaseOrderIds bo
        JOIN SL_OrderDetails od
            ON od.OrderId = bo.OrderId
        JOIN SL_UIandDocumentProductSKUs p
            ON od.ProductID = p.ProductID
        WHERE p.IsActive = 1
          AND p.ProductTypeId <> 105
    ),
    EsSdkOrders AS
    (
        SELECT
            od.OrderId,
            MAX(CASE WHEN pt.TypeID = 112 THEN 1 ELSE 0 END)
                AS IsFileManager,
            MAX(CASE WHEN pt.TypeID = 113 THEN 1 ELSE 0 END)
                AS IsDiagram,
            MAX(CASE WHEN pt.TypeID = 114 THEN 1 ELSE 0 END)
                AS IsScheduler,
            MAX(CASE WHEN pt.TypeID = 115 THEN 1 ELSE 0 END)
                AS IsRTE,
            MAX(CASE WHEN pt.TypeID = 116 THEN 1 ELSE 0 END)
                AS IsGantt,
            MAX(CASE WHEN pt.TypeID = 117 THEN 1 ELSE 0 END)
                AS IsGrid,
            MAX(CASE WHEN pt.TypeID = 118 THEN 1 ELSE 0 END)
                AS IsChart
        FROM BaseOrderIds bo
        JOIN SL_OrderDetails od
            ON od.OrderId = bo.OrderId
        JOIN Products p
            ON p.Pid = od.ProductID
        JOIN ProductType pt
            ON pt.TypeID = p.ProductTypeID
        WHERE pt.TypeID IN (112,113,114,115,116,117,118)
        GROUP BY od.OrderId
    ),
    PaymentIntervals AS
    (
        SELECT
            oi.OrderId,
            CASE
                WHEN DATEDIFF(DAY, ld.StartDate, ld.EndDate) <= 0
                    THEN 'Yearly'
                WHEN DATEDIFF(DAY, ld.StartDate, ld.EndDate) <= 62
                    THEN 'Monthly'
                WHEN DATEDIFF(DAY, ld.StartDate, ld.EndDate) <= 153
                    THEN 'Quarterly'
                WHEN DATEDIFF(DAY, ld.StartDate, ld.EndDate) <= 340
                    THEN 'Half-Yearly'
                ELSE 'Yearly'
            END AS PaymentInterval,
            ROW_NUMBER() OVER
            (
                PARTITION BY oi.OrderId
                ORDER BY ld.EndDate DESC
            ) AS rn
        FROM BaseOrderIds bo
        JOIN SL_OrderDetails oi
            ON oi.OrderId = bo.OrderId
        JOIN SL_LicenseDetails ld
            ON oi.OrderDetailId = ld.OrderDetailId
        WHERE ld.IsActive = 1
    ),
    PaymentAmounts AS
    (
        SELECT
            tp.TransactionId,
            SUM
            (
                CASE
                    WHEN tp.PaymentStatus NOT IN ('Refunded','Returned')
                        THEN tp.AmountPaid
                    ELSE 0
                END
            )
            -
            SUM
            (
                CASE
                    WHEN tp.PaymentStatus IN ('Refunded','Returned')
                        THEN tp.AmountPaid
                    ELSE 0
                END
            ) AS PaidAmount
        FROM BaseOrderIds bo
        JOIN SL_Transaction t
            ON t.OrderId = bo.OrderId
        JOIN SL_TransactionPayment tp
            ON tp.TransactionId = t.TransactionId
           AND tp.IsActive = 1
        GROUP BY tp.TransactionId
    ),
    AdjustmentProductOrders AS
    (
        SELECT DISTINCT
            od.OrderId,
            CAST(1 AS BIT) AS HasAdjustmentProduct
        FROM BaseOrderIds bo
        JOIN SL_OrderDetails od
            ON od.OrderId = bo.OrderId
        WHERE od.ProductID IN (7824,8199,8200,8203,8641)
          AND EXISTS
          (
              SELECT 1
              FROM SL_Transaction tr
              WHERE tr.OrderId = od.OrderId
                AND tr.TotalAmount < 0
          )
    ),
    OrderCTE AS
    (
        SELECT
            users.Sid AS CustomerId,
            users.fname AS CustomerName,
            users.uid AS CustomerEmail,
            users.company AS Company,
            CASE
                WHEN kc.CompanyId IS NULL OR kcmapper.IsActive = 0
                    THEN 0
                ELSE kc.CompanyId
            END AS KCId,
            CASE
                WHEN kc.CompanyName IS NULL OR kcmapper.IsActive = 0
                    THEN cusType.Type
                ELSE kc.CompanyName
            END AS KCName,
            shippingAddress.Country AS ShipToCountry,
            orders.OrderId AS OrderId,
            orderMapper.OrderNumber AS OrderNumber,
            CASE
                WHEN orderStatus.OrderStatusId IN (3)
                  OR
                  (
                      orderStatus.OrderStatusId = 4
                      AND trans.TotalAmount < 0
                  )
                    THEN -trans.TotalAmount
                ELSE trans.TotalAmount
            END AS OrderAmount,
            CASE
                WHEN orderStatus.OrderStatusId IN (3)
                  OR
                  (
                      orderStatus.OrderStatusId = 4
                      AND trans.TotalAmount < 0
                  )
                    THEN -(trans.TotalAmount - trans.Tax)
                ELSE trans.TotalAmount - trans.Tax
            END AS AmountWithoutTax,
            orderStatus.Name AS OrderStatus,
            orders.OrderDate AS OrderDate,
            '' AS OrderOn,
            CASE
                WHEN installment.OrderId IS NOT NULL THEN
                    CASE installment.PaymentCycle
                        WHEN 1 THEN 'Monthly'
                        WHEN 2 THEN 'Quarterly'
                        WHEN 3 THEN 'Quarterly'
                        WHEN 4 THEN 'Half-Yearly'
                        ELSE 'Yearly'
                    END
                WHEN bolddetails.tenantId IS NOT NULL
                 AND boldmapper.StripeInvoiceId IS NOT NULL
                 AND boldmapper.StripeInvoiceId != ''
                 AND
                 (
                     orderMapper.OrderNumber LIKE '%BI%'
                     OR orderMapper.OrderNumber LIKE '%BR%'
                     OR orderMapper.OrderNumber LIKE '%BS%'
                     OR orderMapper.OrderNumber LIKE '%BD%'
                 )
                    THEN paymentType.Name
                WHEN orderMapper.OrderNumber LIKE 'CS%'
                 AND paymentinterval.OrderId IS NOT NULL
                    THEN paymentinterval.PaymentInterval
                ELSE 'Yearly'
            END AS PaymentInterval,
            CASE
                WHEN orderMapper.OrderNumber LIKE 'BR%'
                    THEN 'Bold Report'
                WHEN orderMapper.OrderNumber LIKE 'BS%'
                    THEN 'Bold Sign'
                WHEN orderMapper.OrderNumber LIKE 'BI%'
                    THEN 'Bold BI'
                WHEN orderMapper.OrderNumber LIKE 'BD%'
                    THEN 'Bold Desk'
                WHEN orderMapper.OrderNumber LIKE 'CS%'
                    THEN 'Code Studio'
                ELSE 'Syncfusion'
            END AS ProductType,
            CASE orderSource.OrderSourceId
                WHEN 1 THEN 'Web (W)'
                WHEN 4 THEN 'Component Source (C)'
                WHEN 9 THEN 'Bold BI (BI)'
                WHEN 11 THEN 'Bold Reports (BR)'
                WHEN 12 THEN 'Bold Sign (BS)'
                WHEN 13 THEN 'Bold Desk (BD)'
                WHEN 14 THEN 'Code Studio (CS)'
                ELSE 'Offline (S)'
            END AS OrderType,
            CASE
                WHEN orderMapper.OrderNumber LIKE '%BI%'
                  OR orderMapper.OrderNumber LIKE '%BR%'
                  OR orderMapper.OrderNumber LIKE '%BS%'
                  OR orderMapper.OrderNumber LIKE '%BD%'
                    THEN 'Bold'
                WHEN orderMapper.OrderNumber LIKE '%CS%'
                    THEN 'Code Studio'
                WHEN es.IsFileManager = 1
                    THEN 'File Manager SDK'
                WHEN es.IsDiagram = 1
                    THEN 'Diagram SDK'
                WHEN es.IsScheduler = 1
                    THEN 'Scheduler SDK'
                WHEN es.IsRTE = 1
                    THEN 'Rich Text Editor SDK'
                WHEN es.IsGantt = 1
                    THEN 'Gantt SDK'
                WHEN es.IsGrid = 1
                    THEN 'Grid SDK'
                WHEN es.IsChart = 1
                    THEN 'Chart SDK'
                WHEN glo.OrderId IS NOT NULL
                    THEN 'Global'
                WHEN tlo.OrderId IS NOT NULL
                    THEN 'Team License'
                WHEN dlo.OrderId IS NOT NULL
                    THEN 'Document Solutions'
                WHEN flo.OrderId IS NOT NULL
                    THEN 'Flat'
                WHEN clo.OrderId IS NOT NULL
                    THEN 'Community'
                ELSE 'Retail'
            END AS LicenseType,
            CASE
                WHEN orderStatus.OrderStatusId = 3
                  OR
                  (
                      negative.NegativeOrderId IS NULL
                      AND boldnegative.NegativeOrderId IS NULL
                      AND
                      (
                          AP.HasAdjustmentProduct = 1
                          AND orderStatus.OrderStatusId != 4
                      )
                  )
                    THEN 0

                WHEN trans.TotalAmount < 0
                 AND orderStatus.OrderStatusId != 3
                 AND negative.NegativeOrderId IS NULL
                 AND boldnegative.NegativeOrderId IS NULL
                 AND AP.HasAdjustmentProduct = 0
                    THEN -TotalAdjustedAmount.TotalAmountWithoutTax

                WHEN trans.TotalAmount < 0
                 AND
                 (
                     (
                         boldnegative.NegativeOrderId IS NOT NULL
                         AND orderStatus.OrderStatusId = 4
                     )
                     OR
                     (
                         negative.NegativeOrderId IS NOT NULL
                         AND orderStatus.OrderStatusId = 4
                     )
                     OR
                     (
                         AP.HasAdjustmentProduct = 1
                         AND orderStatus.OrderStatusId = 4
                     )
                 )
                    THEN -TotalAdjustedAmount.TotalAmountWithoutTax

                WHEN trans.TotalAmount > 0
                 AND orderStatus.OrderStatusId != 3
                 AND negative.NegativeOrderId IS NULL
                 AND boldnegative.NegativeOrderId IS NULL
                 AND
                 (
                     AP.HasAdjustmentProduct = 0
                     OR AP.HasAdjustmentProduct IS NULL
                 )
                    THEN TotalAdjustedAmount.TotalAmountWithoutTax

                ELSE 0
            END AS TotalAmount,
            CASE
                WHEN orderStatus.OrderStatusId != 3
                 AND orderStatus.OrderStatusId != 4
                 AND orderStatus.OrderStatusId != 6
                 AND trans.TotalAmount > 0
                    THEN TotalAdjustedAmount.TotalAmountWithoutTax
                ELSE 0
            END AS RevenueAmount,
            0 AS NetAmount,
            CASE
                WHEN trans.TotalAmount < 0
                 AND orderStatus.OrderStatusId != 4
                    THEN TotalAdjustedAmount.TotalAmountWithoutTax
                ELSE 0
            END AS NegativeAmount,
            CASE
                WHEN orderStatus.OrderStatusId = 4
                 AND trans.TotalAmount > 0
                    THEN -TotalAdjustedAmount.TotalAmountWithoutTax
                WHEN orderStatus.OrderStatusId = 4
                 AND trans.TotalAmount < 0
                    THEN TotalAdjustedAmount.TotalAmountWithoutTax
                ELSE 0
            END AS CancelledAmount,
            CASE
                WHEN orderStatus.OrderStatusId = 6
                 AND trans.TotalAmount > 0
                    THEN -TotalAdjustedAmount.TotalAmountWithoutTax
                ELSE 0
            END AS ReturnedAmount,
            CASE
                WHEN orderStatus.OrderStatusId = 3
                 AND trans.TotalAmount > 0
                    THEN -TotalAdjustedAmount.TotalAmountWithoutTax
                ELSE 0
            END AS FailureAmount,
            CASE
                WHEN FCompanyYear.Id IS NULL THEN 0
                ELSE FCompanyYear.Rank
            END AS FortuneCompanyRank,
            CASE
                WHEN ro.OrderId IS NOT NULL THEN 'Yes'
                ELSE 'No'
            END AS IsRenewalOrder,
            ISNULL(pa.PaidAmount, 0) AS PaidAmount,
            CASE
                WHEN orderStatus.OrderStatusId = 4
                    THEN
                    (
                        SELECT TOP 1 OrderCancelDate
                        FROM SL_OrderCancel
                        WHERE OrderId = orders.OrderId
                        ORDER BY OrderCancelDate DESC
                    )
                ELSE NULL
            END AS OrderCancelDate,
            CASE
                WHEN orderStatus.OrderStatusId = 6
                    THEN
                    (
                        SELECT TOP 1 ReturnDate
                        FROM SL_OrderReturn orderreturn
                        JOIN SL_OrderDetails orderdetails
                            ON orderreturn.OrderDetailId =
                               orderdetails.OrderDetailId
                        WHERE orderdetails.orderid = orders.OrderId
                        ORDER BY ReturnDate DESC
                    )
                ELSE NULL
            END AS OrderReturnDate,
            TotalAdjustedAmount.TotalAmountWithoutTax
                AS CancelledReturnedAmountBase
        FROM BaseOrderIds bo
        JOIN SL_Orders orders
            ON orders.OrderId = bo.OrderId
        JOIN tblusers users
            ON users.sid = orders.sid
        JOIN CustomerType cusType
            ON users.CustomerTypeId = cusType.Id
        LEFT JOIN KnownCompanyUserMapper kcMapper
            ON users.sid = kcMapper.CustomerId
           AND kcMapper.IsActive = 1
        LEFT JOIN KnownCompanies kc
            ON kcMapper.KnownCompanyId = kc.CompanyId
           AND kc.Isactive = 1
        JOIN SL_OrderIdMapper orderMapper
            ON orders.OrderId = orderMapper.OrderId
        JOIN SL_Transaction trans
            ON orders.OrderId = trans.OrderId
        JOIN SL_OrderProcessing orderProcess
            ON orders.OrderId = orderProcess.OrderId
        JOIN SL_OrderStatus orderStatus
            ON orderProcess.OrderStatusId = orderStatus.OrderStatusId
        LEFT JOIN PaymentAmounts pa
            ON pa.TransactionId = trans.TransactionId
        LEFT JOIN SL_RecurringPaymentOrderDetails installment
            ON orders.OrderId = installment.OrderId
           AND installment.IsActive = 1
        LEFT JOIN Bold_OrderMapper boldMapper
            ON orders.OrderId = boldMapper.OrderId
           AND boldMapper.IsActive = 1
        LEFT JOIN BoldBiTenantdetails boldDetails
            ON boldMapper.tenantid = boldDetails.id
           AND boldDetails.IsActive = 1
        LEFT JOIN Bold_SubscriptionPlans plans
            ON boldDetails.planid = plans.id
           AND plans.IsActive = 1
        LEFT JOIN Bold_PaymentType paymentType
            ON plans.paymenttype = paymentType.id
           AND paymenttype.IsActive = 1
        LEFT JOIN KC_FortuneCompanyKCMapper FCompanyKCMapper
            ON FCompanyKCMapper.KnownCompanyId = kc.CompanyId
           AND FCompanyKCMapper.IsActive = 1
           AND EXISTS
           (
               SELECT 1
               FROM KC_FortuneCompany_YearMapper fcy
               WHERE fcy.FortuneCompanyId =
                     FCompanyKCMapper.FortuneCompanyId
                 AND fcy.YearId = @currentFortuneYear
                 AND fcy.IsActive = 1
           )
        LEFT JOIN KC_FortuneCompany Fcompany
            ON FCompanyKCMapper.FortuneCompanyId = Fcompany.Id
           AND Fcompany.IsActive = 1
        LEFT JOIN KC_FortuneCompany_YearMapper FCompanyYear
            ON FCompany.Id = FCompanyYear.FortuneCompanyId
           AND FCompanyYear.YearId = @currentFortuneYear
           AND FCompanyYear.IsActive = 1
           AND FCompanyYear.Rank > 0
        JOIN SL_AddressDetails shippingAddress
            ON trans.ShipToAddressId = shippingAddress.AddressId
        JOIN SL_OrderSource orderSource
            ON orders.OrderSourceId = orderSource.OrderSourceId
        LEFT JOIN SL_License l
            ON l.OrderId = orders.OrderId
           AND l.ProductID = 7726
        LEFT JOIN SL_LicenseDetails ld
            ON l.LicenseId = ld.LicenseId
        LEFT JOIN SL_OrderDetails od
            ON ld.OrderDetailId = od.OrderDetailId
           AND od.ProductID = 7726
        LEFT JOIN SL_zeroDollarOrders zdo
            ON zdo.zeroDollarOrderId = orders.OrderId
        LEFT JOIN SL_NegativeOrderMapping negative
            ON negative.NegativeOrderId = orderMapper.OrderId
        LEFT JOIN SL_NegativeBoldOrderMapping boldnegative
            ON boldnegative.NegativeOrderId = orderMapper.OrderId
        LEFT JOIN RenewalOrders ro
            ON ro.OrderId = orders.OrderId
        LEFT JOIN GlobalLicenseOrders glo
            ON glo.OrderId = orders.OrderId
        LEFT JOIN TeamLicenseOrders tlo
            ON tlo.OrderId = orders.OrderId
        LEFT JOIN FlatLicenseOrders flo
            ON flo.OrderId = orders.OrderId
        LEFT JOIN CommunityLicenseOrders clo
            ON clo.OrderId = orders.OrderId
        LEFT JOIN DocumentSolutionOrders dlo
            ON dlo.OrderId = orders.OrderId
        LEFT JOIN EsSdkOrders es
            ON es.OrderId = orders.OrderId
        LEFT JOIN PaymentIntervals paymentinterval
            ON paymentinterval.OrderId = orders.OrderId
           AND paymentinterval.rn = 1
        LEFT JOIN AdjustmentProductOrders AP
            ON AP.OrderId = orders.OrderId
        CROSS APPLY
        (
            SELECT
                CASE
                    WHEN @IsExcludeTax = 1
                        THEN trans.TotalAmount - trans.Tax
                    ELSE trans.TotalAmount
                END AS TotalAmountWithoutTax
        ) TotalAdjustedAmount
        WHERE orders.OrderDate >= @OrderStartDate
          AND orders.OrderDate <= @OrderEndDate
          AND
          (
              @OrderStatus = ''
              OR
              (
                  @OrderStatus != ''
                  AND orderProcess.OrderStatusId IN
                  (
                      SELECT value
                      FROM dbo.SplitString(@OrderStatus, ',')
                  )
              )
          )
          AND
          (
              @ShownOnlyFortuneCompany = ''
              OR @ShownOnlyFortuneCompany = 'No'
              OR
              (
                  @ShownOnlyFortuneCompany = 'Yes'
                  AND FCompanyYear.Rank > 0
                  AND FCompanyYear.Rank != ''
              )
          )
          AND
          (
              @NegativeAdjustmentOrder = ''
              OR @NegativeAdjustmentOrder = 'No'
              OR
              (
                  @NegativeAdjustmentOrder = 'Yes'
                  AND
                  (
                      negative.NegativeOrderId IS NOT NULL
                      OR boldnegative.NegativeOrderId IS NOT NULL
                  )
              )
          )
          AND orderSource.isactive = 1
          AND
          (
              @OrderType = ''
              OR
              (
                  @OrderType != ''
                  AND orderSource.OrderSourceId IN
                  (
                      SELECT value
                      FROM dbo.SplitString(@OrderType, ',')
                  )
              )
          )
          AND
          (
              (
                  (
                      @ZeroDollarOrderType IS NULL
                      OR @ZeroDollarOrderType = ''
                  )
                  AND trans.TotalAmount != 0
              )
              OR EXISTS
              (
                  SELECT 1
                  FROM dbo.SplitString(@ZeroDollarOrderType, ',') AS s
                  WHERE s.Value = 'Community'
                    AND ld.LicenseId IS NOT NULL
                    AND l.Sid = users.sid
                    AND orderStatus.OrderStatusId NOT IN (3,4,6)
              )
              OR EXISTS
              (
                  SELECT 1
                  FROM dbo.SplitString(@ZeroDollarOrderType, ',') AS s
                  WHERE s.Value = 'Extend/Shorten'
                    AND zdo.zeroDollarOrderId IS NOT NULL
              )
              OR EXISTS
              (
                  SELECT 1
                  FROM dbo.SplitString(@ZeroDollarOrderType, ',') AS s
                  WHERE s.Value = 'Others'
                    AND trans.TotalAmount = 0
                    AND NOT
                    (
                        ld.LicenseId IS NOT NULL
                        AND l.Sid = users.sid
                        AND orderStatus.OrderStatusId NOT IN (3,4,6)
                    )
                    AND NOT (zdo.zeroDollarOrderId IS NOT NULL)
              )
          )
          AND
          (
              @IncludePastUsageOrders = ''
              OR @IncludePastUsageOrders = 'No'
              OR
              (
                  @IncludePastUsageOrders = 'Yes'
                  AND EXISTS
                  (
                      SELECT 1
                      FROM SL_OrderDetails od2
                      WHERE od2.OrderId = orders.OrderId
                        AND od2.ProductID IN
                        (
                            SELECT p.pid
                            FROM products p
                            WHERE p.productdesc LIKE '%Past Usage%'
                        )
                  )
              )
          )
    )
    SELECT *
    INTO #OrderData
    FROM OrderCTE;

    ;WITH CombinedCTE AS
    (
        SELECT
            od.*,
            CAST(0 AS BIT) AS IsCancelReturnRow,
            CASE
                WHEN
                (
                    OrderCancelDate IS NOT NULL
                    AND YEAR(OrderDate) = YEAR(OrderCancelDate)
                    AND MONTH(OrderDate) = MONTH(OrderCancelDate)
                )
                OR
                (
                    OrderReturnDate IS NOT NULL
                    AND YEAR(OrderDate) = YEAR(OrderReturnDate)
                    AND MONTH(OrderDate) = MONTH(OrderReturnDate)
                )
                    THEN CAST(
                        CancelledReturnedAmountBase AS DECIMAL(18,2)
                    )
                ELSE CAST(0 AS DECIMAL(18,2))
            END AS CancelledReturnedAmount,
            COALESCE(
                OrderCancelDate,
                OrderReturnDate
            ) AS CancelledReturnedOn
        FROM #OrderData od
        WHERE od.OrderDate >= @OrderStartDate
          AND od.OrderDate <= @OrderEndDate
    )
    SELECT
        ROW_NUMBER() OVER
        (
            ORDER BY OrderId, IsCancelReturnRow
        ) AS Id,
        CustomerId,
        CustomerName,
        CustomerEmail,
        Company,
        KCId,
        KCName,
        ShipToCountry,
        OrderId,
        OrderNumber,
        CASE
            WHEN IsCancelReturnRow = 1 THEN 0
            ELSE OrderAmount
        END AS OrderAmount,
        CASE
            WHEN IsCancelReturnRow = 1 THEN 0
            ELSE AmountWithoutTax
        END AS AmountWithoutTax,
        OrderStatus,
        OrderDate,
        OrderOn,
        PaymentInterval,
        ProductType,
        OrderType,
        LicenseType,
        CASE
            WHEN IsCancelReturnRow = 1 THEN 0
            ELSE TotalAmount
        END AS TotalAmount,
        RevenueAmount,
        (
            (
                CASE
                    WHEN IsCancelReturnRow = 1 THEN 0
                    ELSE TotalAmount
                END
            )
            +
            (
                (
                    CASE
                        WHEN CancelledReturnedAmount = 0 THEN 0
                        ELSE CancelledAmount
                    END
                )
                +
                (
                    CASE
                        WHEN CancelledReturnedAmount = 0 THEN 0
                        ELSE ReturnedAmount
                    END
                )
                + NegativeAmount
            )
        ) AS NetAmount,
        NegativeAmount,
        CASE
            WHEN CancelledReturnedAmount = 0 THEN 0
            ELSE CancelledAmount
        END AS CancelledAmount,
        CASE
            WHEN CancelledReturnedAmount = 0 THEN 0
            ELSE ReturnedAmount
        END AS ReturnedAmount,
        FailureAmount,
        FortuneCompanyRank,
        IsRenewalOrder,
        PaidAmount,
        CASE
            WHEN CancelledReturnedAmount > 0
                THEN -CancelledReturnedAmount
            ELSE CancelledReturnedAmount
        END AS CancelledReturnedAmount,
        CancelledReturnedOn
    FROM CombinedCTE
    WHERE
    (
        @IncludeTestOrders = 'Yes'
        OR
        (
            @IncludeTestOrders = 'No'
            AND CustomerEmail NOT LIKE '%@syncfusion.com'
            AND CustomerEmail NOT LIKE '%@sateam.syncfusion.com'
            AND CustomerEmail NOT LIKE '%@arasu-rrk.com'
            AND CustomerEmail NOT LIKE '%@dev360.work'
            AND CustomerEmail NOT LIKE '%@dotfox.in'
            AND CustomerEmail NOT LIKE '%@dev360.uk'
            AND
            (
                Company IS NULL
                OR
                (
                    Company IS NOT NULL
                    AND Company NOT LIKE 'syncfusion'
                )
            )
            AND
            (
                KCId IS NULL
                OR
                (
                    KCId IS NOT NULL
                    AND KCId != 4568
                )
            )
        )
    )
    AND
    (
        @PaymentInterval = ''
        OR
        (
            @PaymentInterval != ''
            AND PaymentInterval IN
            (
                SELECT value
                FROM dbo.SplitString(@PaymentInterval, ',')
            )
        )
    )
    AND
    (
        @ProductType = ''
        OR
        (
            @ProductType != ''
            AND ProductType IN
            (
                SELECT value
                FROM dbo.SplitString(@ProductType, ',')
            )
        )
    )
    AND
    (
        @LicenseType = ''
        OR
        (
            @LicenseType != ''
            AND LicenseType IN
            (
                SELECT value
                FROM dbo.SplitString(@LicenseType, ',')
            )
        )
    )
    AND
    (
        @PurchaseType IS NULL
        OR @PurchaseType = ''
        OR
        (
            @PurchaseType = 'Renewal'
            AND IsRenewalOrder = 'Yes'
        )
        OR
        (
            @PurchaseType = 'Primary'
            AND IsRenewalOrder = 'No'
        )
        OR
        (
            @PurchaseType LIKE '%Renewal%'
            AND @PurchaseType LIKE '%Primary%'
        )
    )
    OPTION (RECOMPILE);

END

--------------------- Order list includes prior month cancelled and returned orders -------------------

ELSE
BEGIN

    ;WITH EventCandidateOrderIds AS
    (
        SELECT o.OrderId
        FROM SL_Orders o
        WHERE o.OrderDate >= @OrderStartDate
          AND o.OrderDate <= @OrderEndDate

        UNION

        SELECT c.OrderId
        FROM SL_OrderCancel c
        WHERE @IncludeCancelledReturnedOrders = 'Yes'
          AND c.IsActive = 1
          AND c.OrderCancelDate >= @OrderStartDate
          AND c.OrderCancelDate <= @OrderEndDate

        UNION

        SELECT od.OrderId
        FROM SL_OrderReturn r
        JOIN SL_OrderDetails od
            ON od.OrderDetailId = r.OrderDetailId
        WHERE @IncludeCancelledReturnedOrders = 'Yes'
          AND r.ReturnDate >= @OrderStartDate
          AND r.ReturnDate <= @OrderEndDate
    ),
    CancelInfo AS
    (
        SELECT
            c.OrderId,
            MAX(c.OrderCancelDate) AS OrderCancelDate
        FROM EventCandidateOrderIds candidate
        JOIN SL_OrderCancel c
            ON c.OrderId = candidate.OrderId
           AND c.IsActive = 1
        GROUP BY c.OrderId
    ),
    ReturnInfo AS
    (
        SELECT
            od.OrderId,
            MAX(r.ReturnDate) AS OrderReturnDate
        FROM EventCandidateOrderIds candidate
        JOIN SL_OrderDetails od
            ON od.OrderId = candidate.OrderId
        JOIN SL_OrderReturn r
            ON r.OrderDetailId = od.OrderDetailId
        GROUP BY od.OrderId
    ),
    RelevantOrderIds AS
    (
        SELECT
            candidate.OrderId,
            ci.OrderCancelDate,
            ri.OrderReturnDate
        FROM EventCandidateOrderIds candidate
        JOIN SL_Orders o
            ON o.OrderId = candidate.OrderId
        OUTER APPLY
        (
            SELECT MAX(cancelled.OrderCancelDate) AS OrderCancelDate
            FROM SL_OrderCancel cancelled
            WHERE cancelled.OrderId = candidate.OrderId
              AND cancelled.IsActive = 1
        ) ci
        OUTER APPLY
        (
            SELECT MAX(returned.ReturnDate) AS OrderReturnDate
            FROM SL_OrderDetails returnedDetail
            JOIN SL_OrderReturn returned
                ON returned.OrderDetailId =
                   returnedDetail.OrderDetailId
            WHERE returnedDetail.OrderId = candidate.OrderId
        ) ri
        WHERE
        (
            o.OrderDate >= @OrderStartDate
            AND o.OrderDate <= @OrderEndDate
        )
        OR
        (
            @IncludeCancelledReturnedOrders = 'Yes'
            AND
            (
                (
                    ci.OrderCancelDate >= @OrderStartDate
                    AND ci.OrderCancelDate <= @OrderEndDate
                    AND
                    (
                        YEAR(o.OrderDate) <> YEAR(ci.OrderCancelDate)
                        OR MONTH(o.OrderDate) <> MONTH(ci.OrderCancelDate)
                    )
                )
                OR
                (
                    ri.OrderReturnDate >= @OrderStartDate
                    AND ri.OrderReturnDate <= @OrderEndDate
                    AND
                    (
                        YEAR(o.OrderDate) <> YEAR(ri.OrderReturnDate)
                        OR MONTH(o.OrderDate) <> MONTH(ri.OrderReturnDate)
                    )
                )
            )
        )
    ),
    RenewalOrders AS
    (
        SELECT DISTINCT od.OrderId
        FROM EventCandidateOrderIds relevant
        JOIN SL_OrderDetails od
            ON od.OrderId = relevant.OrderId
        JOIN SL_SubscriptionProductsMapping s
            ON s.SubscriptionPid = od.ProductID

        UNION

        SELECT DISTINCT ods.OrderId
        FROM EventCandidateOrderIds relevant
        JOIN SL_OrderDetails ods
            ON ods.OrderId = relevant.OrderId
        JOIN Products p
            ON p.Pid = ods.ProductId
        JOIN SL_Orders o
            ON o.OrderId = ods.OrderId
        WHERE p.ProductCategoryId <> 1
          AND o.OrderSourceId IN (9,11,12,13)
    ),
    GlobalLicenseOrders AS
    (
        SELECT DISTINCT g.OrderId
        FROM EventCandidateOrderIds relevant
        JOIN SL_GlobalLicenseClientRepMapping g
            ON g.OrderId = relevant.OrderId
        WHERE g.HasGlobal = 1
          AND g.IsActive = 1
    ),
    TeamLicenseOrders AS
    (
        SELECT DISTINCT od.OrderId
        FROM EventCandidateOrderIds relevant
        JOIN SL_OrderDetails od
            ON od.OrderId = relevant.OrderId
        JOIN Products p
            ON p.Pid = od.ProductID
        WHERE p.ProductOfferID = 4
          AND od.ProductID IN
          (
              8290,8291,8292,8312,8313,8314,
              8319,8320,8321,8322,
              8327,8328,8329,8330,8331,8332
          )
    ),
    FlatLicenseOrders AS
    (
        SELECT DISTINCT od.OrderId
        FROM EventCandidateOrderIds relevant
        JOIN SL_OrderDetails od
            ON od.OrderId = relevant.OrderId
        JOIN Products p
            ON p.Pid = od.ProductID
        WHERE p.ProductOfferID IN (4,5)
    ),
    CommunityLicenseOrders AS
    (
        SELECT DISTINCT od.OrderId
        FROM EventCandidateOrderIds relevant
        JOIN SL_OrderDetails od
            ON od.OrderId = relevant.OrderId
        WHERE od.ProductID = 7726
    ),
    DocumentSolutionOrders AS
    (
        SELECT DISTINCT od.OrderId
        FROM EventCandidateOrderIds relevant
        JOIN SL_OrderDetails od
            ON od.OrderId = relevant.OrderId
        JOIN SL_OrderDocumentDetails d
            ON od.OrderDetailId = d.OrderDetailId

        UNION

        SELECT DISTINCT od.OrderId
        FROM EventCandidateOrderIds relevant
        JOIN SL_OrderDetails od
            ON od.OrderId = relevant.OrderId
        JOIN SL_UIandDocumentProductSKUs p
            ON od.ProductID = p.ProductID
        WHERE p.IsActive = 1
          AND p.ProductTypeId <> 105
    ),
    PaymentIntervals AS
    (
        SELECT
            oi.OrderId,
            CASE
                WHEN DATEDIFF(DAY, ld.StartDate, ld.EndDate) <= 0
                    THEN 'Yearly'
                WHEN DATEDIFF(DAY, ld.StartDate, ld.EndDate) <= 62
                    THEN 'Monthly'
                WHEN DATEDIFF(DAY, ld.StartDate, ld.EndDate) <= 153
                    THEN 'Quarterly'
                WHEN DATEDIFF(DAY, ld.StartDate, ld.EndDate) <= 340
                    THEN 'Half-Yearly'
                ELSE 'Yearly'
            END AS PaymentInterval,
            ROW_NUMBER() OVER
            (
                PARTITION BY oi.OrderId
                ORDER BY ld.EndDate DESC
            ) AS rn
        FROM EventCandidateOrderIds relevant
        JOIN SL_OrderDetails oi
            ON oi.OrderId = relevant.OrderId
        JOIN SL_LicenseDetails ld
            ON oi.OrderDetailId = ld.OrderDetailId
        WHERE ld.IsActive = 1
    ),
    PaymentAmounts AS
    (
        SELECT
            tp.TransactionId,
            SUM
            (
                CASE
                    WHEN tp.PaymentStatus NOT IN ('Refunded','Returned')
                        THEN tp.AmountPaid
                    ELSE 0
                END
            )
            -
            SUM
            (
                CASE
                    WHEN tp.PaymentStatus IN ('Refunded','Returned')
                        THEN tp.AmountPaid
                    ELSE 0
                END
            ) AS PaidAmount
        FROM EventCandidateOrderIds relevant
        JOIN SL_Transaction t
            ON t.OrderId = relevant.OrderId
        JOIN SL_TransactionPayment tp
            ON tp.TransactionId = t.TransactionId
           AND tp.IsActive = 1
        GROUP BY tp.TransactionId
    ),
    AdjustmentProductOrders AS
    (
        SELECT DISTINCT
            od.OrderId,
            CAST(1 AS BIT) AS HasAdjustmentProduct
        FROM EventCandidateOrderIds relevant
        JOIN SL_OrderDetails od
            ON od.OrderId = relevant.OrderId
        JOIN SL_Transaction tr
            ON tr.OrderId = od.OrderId
           AND tr.TotalAmount < 0
        WHERE od.ProductID IN (7824,8199,8200,8203,8641)
    ),
    OrderCTE AS
    (
        SELECT
            users.Sid AS CustomerId,
            users.fname AS CustomerName,
            users.uid AS CustomerEmail,
            users.company AS Company,
            CASE
                WHEN kc.CompanyId IS NULL OR kcmapper.IsActive = 0
                    THEN 0
                ELSE kc.CompanyId
            END AS KCId,
            CASE
                WHEN kc.CompanyName IS NULL OR kcmapper.IsActive = 0
                    THEN cusType.Type
                ELSE kc.CompanyName
            END AS KCName,
            shippingAddress.Country AS ShipToCountry,
            orders.OrderId AS OrderId,
            orderMapper.OrderNumber AS OrderNumber,
            CASE
                WHEN orderStatus.OrderStatusId IN (3)
                  OR
                  (
                      orderStatus.OrderStatusId = 4
                      AND trans.TotalAmount < 0
                  )
                    THEN -trans.TotalAmount
                ELSE trans.TotalAmount
            END AS OrderAmount,
            CASE
                WHEN orderStatus.OrderStatusId IN (3)
                  OR
                  (
                      orderStatus.OrderStatusId = 4
                      AND trans.TotalAmount < 0
                  )
                    THEN -(trans.TotalAmount - trans.Tax)
                ELSE trans.TotalAmount - trans.Tax
            END AS AmountWithoutTax,
            orderStatus.Name AS OrderStatus,
            orders.OrderDate AS OrderDate,
            '' AS OrderOn,
            CASE
                WHEN installment.OrderId IS NOT NULL THEN
                    CASE installment.PaymentCycle
                        WHEN 1 THEN 'Monthly'
                        WHEN 2 THEN 'Quarterly'
                        WHEN 3 THEN 'Quarterly'
                        WHEN 4 THEN 'Half-Yearly'
                        ELSE 'Yearly'
                    END
                WHEN bolddetails.tenantId IS NOT NULL
                 AND boldmapper.StripeInvoiceId IS NOT NULL
                 AND boldmapper.StripeInvoiceId != ''
                 AND
                 (
                     orderMapper.OrderNumber LIKE '%BI%'
                     OR orderMapper.OrderNumber LIKE '%BR%'
                     OR orderMapper.OrderNumber LIKE '%BS%'
                     OR orderMapper.OrderNumber LIKE '%BD%'
                 )
                    THEN paymentType.Name
                WHEN orderMapper.OrderNumber LIKE 'CS%'
                 AND paymentinterval.OrderId IS NOT NULL
                    THEN paymentinterval.PaymentInterval
                ELSE 'Yearly'
            END AS PaymentInterval,
            CASE
                WHEN orderMapper.OrderNumber LIKE 'BR%'
                    THEN 'Bold Report'
                WHEN orderMapper.OrderNumber LIKE 'BS%'
                    THEN 'Bold Sign'
                WHEN orderMapper.OrderNumber LIKE 'BI%'
                    THEN 'Bold BI'
                WHEN orderMapper.OrderNumber LIKE 'BD%'
                    THEN 'Bold Desk'
                WHEN orderMapper.OrderNumber LIKE 'CS%'
                    THEN 'Code Studio'
                ELSE 'Syncfusion'
            END AS ProductType,
            CASE orderSource.OrderSourceId
                WHEN 1 THEN 'Web (W)'
                WHEN 4 THEN 'Component Source (C)'
                WHEN 9 THEN 'Bold BI (BI)'
                WHEN 11 THEN 'Bold Reports (BR)'
                WHEN 12 THEN 'Bold Sign (BS)'
                WHEN 13 THEN 'Bold Desk (BD)'
                WHEN 14 THEN 'Code Studio (CS)'
                ELSE 'Offline (S)'
            END AS OrderType,
            CASE
                WHEN orderMapper.OrderNumber LIKE '%BI%'
                  OR orderMapper.OrderNumber LIKE '%BR%'
                  OR orderMapper.OrderNumber LIKE '%BS%'
                  OR orderMapper.OrderNumber LIKE '%BD%'
                    THEN 'Bold'
                WHEN orderMapper.OrderNumber LIKE '%CS%'
                    THEN 'Code Studio'
                WHEN es.IsFileManager = 1
                    THEN 'File Manager SDK'
                WHEN es.IsDiagram = 1
                    THEN 'Diagram SDK'
                WHEN es.IsScheduler = 1
                    THEN 'Scheduler SDK'
                WHEN es.IsRTE = 1
                    THEN 'Rich Text Editor SDK'
                WHEN es.IsGantt = 1
                    THEN 'Gantt SDK'
                WHEN es.IsGrid = 1
                    THEN 'Grid SDK'
                WHEN es.IsChart = 1
                    THEN 'Chart SDK'
                WHEN glo.OrderId IS NOT NULL
                    THEN 'Global'
                WHEN tlo.OrderId IS NOT NULL
                    THEN 'Team License'
                WHEN dlo.OrderId IS NOT NULL
                    THEN 'Document Solutions'
                WHEN flo.OrderId IS NOT NULL
                    THEN 'Flat'
                WHEN clo.OrderId IS NOT NULL
                    THEN 'Community'
                ELSE 'Retail'
            END AS LicenseType,
            CASE
                WHEN orderStatus.OrderStatusId = 3
                  OR
                  (
                      negative.NegativeOrderId IS NULL
                      AND boldnegative.NegativeOrderId IS NULL
                      AND
                      (
                          AP.HasAdjustmentProduct = 1
                          AND orderStatus.OrderStatusId != 4
                      )
                  )
                    THEN 0

                WHEN trans.TotalAmount < 0
                 AND orderStatus.OrderStatusId != 3
                 AND negative.NegativeOrderId IS NULL
                 AND boldnegative.NegativeOrderId IS NULL
                 AND AP.HasAdjustmentProduct = 0
                    THEN -TotalAdjustedAmount.TotalAmountWithoutTax

                WHEN trans.TotalAmount < 0
                 AND
                 (
                     (
                         boldnegative.NegativeOrderId IS NOT NULL
                         AND orderStatus.OrderStatusId = 4
                     )
                     OR
                     (
                         negative.NegativeOrderId IS NOT NULL
                         AND orderStatus.OrderStatusId = 4
                     )
                     OR
                     (
                         AP.HasAdjustmentProduct = 1
                         AND orderStatus.OrderStatusId = 4
                     )
                 )
                    THEN -TotalAdjustedAmount.TotalAmountWithoutTax

                WHEN trans.TotalAmount > 0
                 AND orderStatus.OrderStatusId != 3
                 AND negative.NegativeOrderId IS NULL
                 AND boldnegative.NegativeOrderId IS NULL
                 AND
                 (
                     AP.HasAdjustmentProduct = 0
                     OR AP.HasAdjustmentProduct IS NULL
                 )
                    THEN TotalAdjustedAmount.TotalAmountWithoutTax

                ELSE 0
            END AS TotalAmount,
            CASE
                WHEN orderStatus.OrderStatusId != 3
                 AND orderStatus.OrderStatusId != 4
                 AND orderStatus.OrderStatusId != 6
                 AND trans.TotalAmount > 0
                    THEN TotalAdjustedAmount.TotalAmountWithoutTax
                ELSE 0
            END AS RevenueAmount,
            0 AS NetAmount,
            CASE
                WHEN trans.TotalAmount < 0
                 AND orderStatus.OrderStatusId != 4
                    THEN TotalAdjustedAmount.TotalAmountWithoutTax
                ELSE 0
            END AS NegativeAmount,
            CASE
                WHEN orderStatus.OrderStatusId = 4
                 AND trans.TotalAmount > 0
                    THEN -TotalAdjustedAmount.TotalAmountWithoutTax
                WHEN orderStatus.OrderStatusId = 4
                 AND trans.TotalAmount < 0
                    THEN TotalAdjustedAmount.TotalAmountWithoutTax
                ELSE 0
            END AS CancelledAmount,
            CASE
                WHEN orderStatus.OrderStatusId = 6
                 AND trans.TotalAmount > 0
                    THEN -TotalAdjustedAmount.TotalAmountWithoutTax
                ELSE 0
            END AS ReturnedAmount,
            CASE
                WHEN orderStatus.OrderStatusId = 3
                 AND trans.TotalAmount > 0
                    THEN -TotalAdjustedAmount.TotalAmountWithoutTax
                ELSE 0
            END AS FailureAmount,
            CASE
                WHEN FCompanyYear.Id IS NULL THEN 0
                ELSE FCompanyYear.Rank
            END AS FortuneCompanyRank,
            CASE
                WHEN ro.OrderId IS NOT NULL THEN 'Yes'
                ELSE 'No'
            END AS IsRenewalOrder,
            ISNULL(pa.PaidAmount, 0) AS PaidAmount,
            relevant.OrderCancelDate AS OrderCancelDate,
            relevant.OrderReturnDate AS OrderReturnDate,
            TotalAdjustedAmount.TotalAmountWithoutTax
                AS CancelledReturnedAmountBase
        FROM RelevantOrderIds relevant
        JOIN SL_Orders orders
            ON orders.OrderId = relevant.OrderId
        JOIN tblusers users
            ON users.sid = orders.sid
        JOIN CustomerType cusType
            ON users.CustomerTypeId = cusType.Id
        LEFT JOIN KnownCompanyUserMapper kcMapper
            ON users.sid = kcMapper.CustomerId
           AND kcMapper.IsActive = 1
        LEFT JOIN KnownCompanies kc
            ON kcMapper.KnownCompanyId = kc.CompanyId
           AND kc.Isactive = 1
        JOIN SL_OrderIdMapper orderMapper
            ON orders.OrderId = orderMapper.OrderId
        JOIN SL_Transaction trans
            ON orders.OrderId = trans.OrderId
        JOIN SL_OrderProcessing orderProcess
            ON orders.OrderId = orderProcess.OrderId
        JOIN SL_OrderStatus orderStatus
            ON orderProcess.OrderStatusId = orderStatus.OrderStatusId
        LEFT JOIN SL_RecurringPaymentOrderDetails installment
            ON orders.OrderId = installment.OrderId
           AND installment.IsActive = 1
        LEFT JOIN Bold_OrderMapper boldMapper
            ON orders.OrderId = boldMapper.OrderId
           AND boldMapper.IsActive = 1
        LEFT JOIN BoldBiTenantdetails boldDetails
            ON boldMapper.tenantid = boldDetails.id
           AND boldDetails.IsActive = 1
        LEFT JOIN Bold_SubscriptionPlans plans
            ON boldDetails.planid = plans.id
           AND plans.IsActive = 1
        LEFT JOIN Bold_PaymentType paymentType
            ON plans.paymenttype = paymentType.id
           AND paymenttype.IsActive = 1
        LEFT JOIN KC_FortuneCompanyKCMapper FCompanyKCMapper
            ON FCompanyKCMapper.KnownCompanyId = kc.CompanyId
           AND FCompanyKCMapper.IsActive = 1
           AND EXISTS
           (
               SELECT 1
               FROM KC_FortuneCompany_YearMapper fcy
               WHERE fcy.FortuneCompanyId =
                     FCompanyKCMapper.FortuneCompanyId
                 AND fcy.YearId = @currentFortuneYear
                 AND fcy.IsActive = 1
           )
        LEFT JOIN KC_FortuneCompany Fcompany
            ON FCompanyKCMapper.FortuneCompanyId = Fcompany.Id
           AND Fcompany.IsActive = 1
        LEFT JOIN KC_FortuneCompany_YearMapper FCompanyYear
            ON FCompany.Id = FCompanyYear.FortuneCompanyId
           AND FCompanyYear.YearId = @currentFortuneYear
           AND FCompanyYear.IsActive = 1
           AND FCompanyYear.Rank > 0
        JOIN SL_AddressDetails shippingAddress
            ON trans.ShipToAddressId = shippingAddress.AddressId
        JOIN SL_OrderSource orderSource
            ON orders.OrderSourceId = orderSource.OrderSourceId
        LEFT JOIN SL_License l
            ON l.OrderId = orders.OrderId
           AND l.ProductID = 7726
        LEFT JOIN SL_LicenseDetails ld
            ON l.LicenseId = ld.LicenseId
        LEFT JOIN SL_OrderDetails od
            ON ld.OrderDetailId = od.OrderDetailId
           AND od.ProductID = 7726
        LEFT JOIN SL_zeroDollarOrders zdo
            ON zdo.zeroDollarOrderId = orders.OrderId
        LEFT JOIN SL_NegativeOrderMapping negative
            ON negative.NegativeOrderId = orderMapper.OrderId
        LEFT JOIN SL_NegativeBoldOrderMapping boldnegative
            ON boldnegative.NegativeOrderId = orderMapper.OrderId
        OUTER APPLY
        (
            SELECT TOP (1) orders.OrderId AS OrderId
            FROM SL_OrderDetails renewalDetail
            WHERE renewalDetail.OrderId = orders.OrderId
              AND
              (
                  EXISTS
                  (
                      SELECT 1
                      FROM SL_SubscriptionProductsMapping subscriptionMap
                      WHERE subscriptionMap.SubscriptionPid =
                            renewalDetail.ProductID
                  )
                  OR
                  (
                      orders.OrderSourceId IN (9,11,12,13)
                      AND EXISTS
                      (
                          SELECT 1
                          FROM Products renewalProduct
                          WHERE renewalProduct.Pid =
                                renewalDetail.ProductID
                            AND renewalProduct.ProductCategoryId <> 1
                      )
                  )
              )
        ) ro
        OUTER APPLY
        (
            SELECT TOP (1) orders.OrderId AS OrderId
            FROM SL_GlobalLicenseClientRepMapping globalMap
            WHERE globalMap.OrderId = orders.OrderId
              AND globalMap.HasGlobal = 1
              AND globalMap.IsActive = 1
        ) glo
        OUTER APPLY
        (
            SELECT TOP (1) orders.OrderId AS OrderId
            FROM SL_OrderDetails teamDetail
            JOIN Products teamProduct
                ON teamProduct.Pid = teamDetail.ProductID
            WHERE teamDetail.OrderId = orders.OrderId
              AND teamProduct.ProductOfferID = 4
              AND teamDetail.ProductID IN
              (
                  8290,8291,8292,8312,8313,8314,
                  8319,8320,8321,8322,
                  8327,8328,8329,8330,8331,8332
              )
        ) tlo
        OUTER APPLY
        (
            SELECT TOP (1) orders.OrderId AS OrderId
            FROM SL_OrderDetails flatDetail
            JOIN Products flatProduct
                ON flatProduct.Pid = flatDetail.ProductID
            WHERE flatDetail.OrderId = orders.OrderId
              AND flatProduct.ProductOfferID IN (4,5)
        ) flo
        OUTER APPLY
        (
            SELECT TOP (1) orders.OrderId AS OrderId
            FROM SL_OrderDetails communityDetail
            WHERE communityDetail.OrderId = orders.OrderId
              AND communityDetail.ProductID = 7726
        ) clo
        OUTER APPLY
        (
            SELECT TOP (1) orders.OrderId AS OrderId
            FROM SL_OrderDetails documentDetail
            WHERE documentDetail.OrderId = orders.OrderId
              AND
              (
                  EXISTS
                  (
                      SELECT 1
                      FROM SL_OrderDocumentDetails documentMap
                      WHERE documentMap.OrderDetailId =
                            documentDetail.OrderDetailId
                  )
                  OR EXISTS
                  (
                      SELECT 1
                      FROM SL_UIandDocumentProductSKUs documentSku
                      WHERE documentSku.ProductID =
                            documentDetail.ProductID
                        AND documentSku.IsActive = 1
                        AND documentSku.ProductTypeId <> 105
                  )
              )
        ) dlo
        OUTER APPLY
        (
            SELECT
                MAX(
                    CASE WHEN pt.TypeID = 112 THEN 1 ELSE 0 END
                ) AS IsFileManager,
                MAX(
                    CASE WHEN pt.TypeID = 113 THEN 1 ELSE 0 END
                ) AS IsDiagram,
                MAX(
                    CASE WHEN pt.TypeID = 114 THEN 1 ELSE 0 END
                ) AS IsScheduler,
                MAX(
                    CASE WHEN pt.TypeID = 115 THEN 1 ELSE 0 END
                ) AS IsRTE,
                MAX(
                    CASE WHEN pt.TypeID = 116 THEN 1 ELSE 0 END
                ) AS IsGantt,
                MAX(
                    CASE WHEN pt.TypeID = 117 THEN 1 ELSE 0 END
                ) AS IsGrid,
                MAX(
                    CASE WHEN pt.TypeID = 118 THEN 1 ELSE 0 END
                ) AS IsChart
            FROM SL_OrderDetails esOrderDetail
            JOIN Products esProduct
                ON esProduct.Pid = esOrderDetail.ProductID
            JOIN ProductType pt
                ON pt.TypeID = esProduct.ProductTypeID
            WHERE esOrderDetail.OrderId = orders.OrderId
              AND pt.TypeID IN (112,113,114,115,116,117,118)
        ) es
        OUTER APPLY
        (
            SELECT TOP (1)
                intervalDetail.OrderId,
                CASE
                    WHEN DATEDIFF(
                        DAY,
                        intervalLicense.StartDate,
                        intervalLicense.EndDate
                    ) <= 0 THEN 'Yearly'
                    WHEN DATEDIFF(
                        DAY,
                        intervalLicense.StartDate,
                        intervalLicense.EndDate
                    ) <= 62 THEN 'Monthly'
                    WHEN DATEDIFF(
                        DAY,
                        intervalLicense.StartDate,
                        intervalLicense.EndDate
                    ) <= 153 THEN 'Quarterly'
                    WHEN DATEDIFF(
                        DAY,
                        intervalLicense.StartDate,
                        intervalLicense.EndDate
                    ) <= 340 THEN 'Half-Yearly'
                    ELSE 'Yearly'
                END AS PaymentInterval
            FROM SL_OrderDetails intervalDetail
            JOIN SL_LicenseDetails intervalLicense
                ON intervalLicense.OrderDetailId =
                   intervalDetail.OrderDetailId
               AND intervalLicense.IsActive = 1
            WHERE intervalDetail.OrderId = orders.OrderId
            ORDER BY intervalLicense.EndDate DESC
        ) paymentinterval
        OUTER APPLY
        (
            SELECT
                SUM
                (
                    CASE
                        WHEN payment.PaymentStatus NOT IN
                            ('Refunded','Returned')
                            THEN payment.AmountPaid
                        ELSE 0
                    END
                )
                -
                SUM
                (
                    CASE
                        WHEN payment.PaymentStatus IN
                            ('Refunded','Returned')
                            THEN payment.AmountPaid
                        ELSE 0
                    END
                ) AS PaidAmount
            FROM SL_TransactionPayment payment
            WHERE payment.TransactionId = trans.TransactionId
              AND payment.IsActive = 1
        ) pa
        OUTER APPLY
        (
            SELECT CAST(1 AS BIT) AS HasAdjustmentProduct
            WHERE EXISTS
            (
                SELECT 1
                FROM SL_OrderDetails adjustmentDetail
                WHERE adjustmentDetail.OrderId = orders.OrderId
                  AND adjustmentDetail.ProductID IN
                  (
                      7824,8199,8200,8203,8641
                  )
            )
            AND EXISTS
            (
                SELECT 1
                FROM SL_Transaction adjustmentTransaction
                WHERE adjustmentTransaction.OrderId = orders.OrderId
                  AND adjustmentTransaction.TotalAmount < 0
            )
        ) AP
        CROSS APPLY
        (
            SELECT
                CASE
                    WHEN @IsExcludeTax = 1
                        THEN trans.TotalAmount - trans.Tax
                    ELSE trans.TotalAmount
                END AS TotalAmountWithoutTax
        ) TotalAdjustedAmount
        WHERE
        (
            (
                orders.OrderDate >= @OrderStartDate
                AND orders.OrderDate <= @OrderEndDate
            )
            OR
            (
                @IncludeCancelledReturnedOrders = 'Yes'
                AND
                (
                    (
                        relevant.OrderCancelDate IS NOT NULL
                        AND relevant.OrderCancelDate >= @OrderStartDate
                        AND relevant.OrderCancelDate <= @OrderEndDate
                        AND
                        (
                            YEAR(orders.OrderDate) <>
                                YEAR(relevant.OrderCancelDate)
                            OR MONTH(orders.OrderDate) <>
                                MONTH(relevant.OrderCancelDate)
                        )
                    )
                    OR
                    (
                        relevant.OrderReturnDate IS NOT NULL
                        AND relevant.OrderReturnDate >= @OrderStartDate
                        AND relevant.OrderReturnDate <= @OrderEndDate
                        AND
                        (
                            YEAR(orders.OrderDate) <>
                                YEAR(relevant.OrderReturnDate)
                            OR MONTH(orders.OrderDate) <>
                                MONTH(relevant.OrderReturnDate)
                        )
                    )
                )
            )
        )
        AND
        (
            @OrderStatus = ''
            OR
            (
                @OrderStatus != ''
                AND orderProcess.OrderStatusId IN
                (
                    SELECT value
                    FROM dbo.SplitString(@OrderStatus, ',')
                )
            )
        )
        AND
        (
            @ShownOnlyFortuneCompany = ''
            OR @ShownOnlyFortuneCompany = 'No'
            OR
            (
                @ShownOnlyFortuneCompany = 'Yes'
                AND FCompanyYear.Rank > 0
                AND FCompanyYear.Rank != ''
            )
        )
        AND
        (
            @NegativeAdjustmentOrder = ''
            OR @NegativeAdjustmentOrder = 'No'
            OR
            (
                @NegativeAdjustmentOrder = 'Yes'
                AND
                (
                    negative.NegativeOrderId IS NOT NULL
                    OR boldnegative.NegativeOrderId IS NOT NULL
                )
            )
        )
        AND orderSource.isactive = 1
        AND
        (
            @OrderType = ''
            OR
            (
                @OrderType != ''
                AND orderSource.OrderSourceId IN
                (
                    SELECT value
                    FROM dbo.SplitString(@OrderType, ',')
                )
            )
        )
        AND
        (
            (
                (
                    @ZeroDollarOrderType IS NULL
                    OR @ZeroDollarOrderType = ''
                )
                AND trans.TotalAmount != 0
            )
            OR EXISTS
            (
                SELECT 1
                FROM dbo.SplitString(@ZeroDollarOrderType, ',') AS s
                WHERE s.Value = 'Community'
                  AND ld.LicenseId IS NOT NULL
                  AND l.Sid = users.sid
                  AND orderStatus.OrderStatusId NOT IN (3,4,6)
            )
            OR EXISTS
            (
                SELECT 1
                FROM dbo.SplitString(@ZeroDollarOrderType, ',') AS s
                WHERE s.Value = 'Extend/Shorten'
                  AND zdo.zeroDollarOrderId IS NOT NULL
            )
            OR EXISTS
            (
                SELECT 1
                FROM dbo.SplitString(@ZeroDollarOrderType, ',') AS s
                WHERE s.Value = 'Others'
                  AND trans.TotalAmount = 0
                  AND NOT
                  (
                      ld.LicenseId IS NOT NULL
                      AND l.Sid = users.sid
                      AND orderStatus.OrderStatusId NOT IN (3,4,6)
                  )
                  AND NOT (zdo.zeroDollarOrderId IS NOT NULL)
            )
        )
        AND
        (
            @IncludePastUsageOrders = ''
            OR @IncludePastUsageOrders = 'No'
            OR
            (
                @IncludePastUsageOrders = 'Yes'
                AND EXISTS
                (
                    SELECT 1
                    FROM SL_OrderDetails od2
                    WHERE od2.OrderId = orders.OrderId
                      AND od2.ProductID IN
                      (
                          SELECT p.pid
                          FROM products p
                          WHERE p.productdesc LIKE '%Past Usage%'
                      )
                )
            )
        )
    )
    SELECT *
    INTO #IncludesPriorOrderData
    FROM OrderCTE;

    ;WITH CombinedCTE AS
    (
        SELECT
            od.*,
            CAST(0 AS BIT) AS IsCancelReturnRow,
            CASE
                WHEN
                (
                    OrderCancelDate IS NOT NULL
                    AND YEAR(OrderDate) = YEAR(OrderCancelDate)
                    AND MONTH(OrderDate) = MONTH(OrderCancelDate)
                )
                OR
                (
                    OrderReturnDate IS NOT NULL
                    AND YEAR(OrderDate) = YEAR(OrderReturnDate)
                    AND MONTH(OrderDate) = MONTH(OrderReturnDate)
                )
                    THEN CAST(
                        CancelledReturnedAmountBase AS DECIMAL(18,2)
                    )
                ELSE CAST(0 AS DECIMAL(18,2))
            END AS CancelledReturnedAmount,
            COALESCE(
                OrderCancelDate,
                OrderReturnDate
            ) AS CancelledReturnedOn
        FROM #IncludesPriorOrderData od
        WHERE od.OrderDate >= @OrderStartDate
          AND od.OrderDate <= @OrderEndDate

        UNION ALL

        SELECT
            od.*,
            CAST(1 AS BIT) AS IsCancelReturnRow,
            CAST(
                CancelledReturnedAmountBase AS DECIMAL(18,2)
            ) AS CancelledReturnedAmount,
            COALESCE(
                OrderCancelDate,
                OrderReturnDate
            ) AS CancelledReturnedOn
        FROM #IncludesPriorOrderData od
        WHERE @IncludeCancelledReturnedOrders = 'Yes'
          AND
          (
              (
                  OrderCancelDate IS NOT NULL
                  AND OrderCancelDate >= @OrderStartDate
                  AND OrderCancelDate <= @OrderEndDate
                  AND
                  (
                      YEAR(OrderDate) <> YEAR(OrderCancelDate)
                      OR MONTH(OrderDate) <> MONTH(OrderCancelDate)
                  )
              )
              OR
              (
                  OrderReturnDate IS NOT NULL
                  AND OrderReturnDate >= @OrderStartDate
                  AND OrderReturnDate <= @OrderEndDate
                  AND
                  (
                      YEAR(OrderDate) <> YEAR(OrderReturnDate)
                      OR MONTH(OrderDate) <> MONTH(OrderReturnDate)
                  )
              )
          )
    )
    SELECT
        ROW_NUMBER() OVER
        (
            ORDER BY OrderId, IsCancelReturnRow
        ) AS Id,
        CustomerId,
        CustomerName,
        CustomerEmail,
        Company,
        KCId,
        KCName,
        ShipToCountry,
        OrderId,
        OrderNumber,
        CASE
            WHEN IsCancelReturnRow = 1 THEN 0
            ELSE OrderAmount
        END AS OrderAmount,
        CASE
            WHEN IsCancelReturnRow = 1 THEN 0
            ELSE AmountWithoutTax
        END AS AmountWithoutTax,
        OrderStatus,
        OrderDate,
        OrderOn,
        PaymentInterval,
        ProductType,
        OrderType,
        LicenseType,
        CASE
            WHEN IsCancelReturnRow = 1 THEN 0
            ELSE TotalAmount
        END AS TotalAmount,
        RevenueAmount,
        (
            (
                CASE
                    WHEN IsCancelReturnRow = 1 THEN 0
                    ELSE TotalAmount
                END
            )
            +
            (
                (
                    CASE
                        WHEN CancelledReturnedAmount = 0 THEN 0
                        ELSE CancelledAmount
                    END
                )
                +
                (
                    CASE
                        WHEN CancelledReturnedAmount = 0 THEN 0
                        ELSE ReturnedAmount
                    END
                )
                + NegativeAmount
            )
        ) AS NetAmount,
        NegativeAmount,
        CASE
            WHEN CancelledReturnedAmount = 0 THEN 0
            ELSE CancelledAmount
        END AS CancelledAmount,
        CASE
            WHEN CancelledReturnedAmount = 0 THEN 0
            ELSE ReturnedAmount
        END AS ReturnedAmount,
        FailureAmount,
        FortuneCompanyRank,
        IsRenewalOrder,
        PaidAmount,
        CASE
            WHEN CancelledReturnedAmount > 0
                THEN -CancelledReturnedAmount
            ELSE CancelledReturnedAmount
        END AS CancelledReturnedAmount,
        CancelledReturnedOn
    FROM CombinedCTE
    WHERE
    (
        @IncludeTestOrders = 'Yes'
        OR
        (
            @IncludeTestOrders = 'No'
            AND CustomerEmail NOT LIKE '%@syncfusion.com'
            AND CustomerEmail NOT LIKE '%@sateam.syncfusion.com'
            AND CustomerEmail NOT LIKE '%@arasu-rrk.com'
            AND CustomerEmail NOT LIKE '%@dev360.work'
            AND CustomerEmail NOT LIKE '%@dotfox.in'
            AND CustomerEmail NOT LIKE '%@dev360.uk'
            AND
            (
                Company IS NULL
                OR
                (
                    Company IS NOT NULL
                    AND Company NOT LIKE 'syncfusion'
                )
            )
            AND
            (
                KCId IS NULL
                OR
                (
                    KCId IS NOT NULL
                    AND KCId != 4568
                )
            )
        )
    )
    AND
    (
        @PaymentInterval = ''
        OR
        (
            @PaymentInterval != ''
            AND PaymentInterval IN
            (
                SELECT value
                FROM dbo.SplitString(@PaymentInterval, ',')
            )
        )
    )
    AND
    (
        @ProductType = ''
        OR
        (
            @ProductType != ''
            AND ProductType IN
            (
                SELECT value
                FROM dbo.SplitString(@ProductType, ',')
            )
        )
    )
    AND
    (
        @LicenseType = ''
        OR
        (
            @LicenseType != ''
            AND LicenseType IN
            (
                SELECT value
                FROM dbo.SplitString(@LicenseType, ',')
            )
        )
    )
    AND
    (
        @PurchaseType IS NULL
        OR @PurchaseType = ''
        OR
        (
            @PurchaseType = 'Renewal'
            AND IsRenewalOrder = 'Yes'
        )
        OR
        (
            @PurchaseType = 'Primary'
            AND IsRenewalOrder = 'No'
        )
        OR
        (
            @PurchaseType LIKE '%Renewal%'
            AND @PurchaseType LIKE '%Primary%'
        )
    )
    OPTION (RECOMPILE);

END;
`;

export class OrdersListDb
{
    public static async getOrdersList(
        filter: OrdersListFilter = {}
    ): Promise<OrdersListRow[]>
    {

        console.log('Fetching orders list with filter');
        const includeCancelledReturnedOrders = requireOneOf(
            filter.includeCancelledReturnedOrders?.trim() || 'No',
            'includeCancelledReturnedOrders',
            YES_NO
        );

        const includeTestOrders = requireOneOf(
            filter.includeTestOrders?.trim() || 'No',
            'includeTestOrders',
            YES_NO
        );

        const includePastUsageOrders = requireOneOf(
            filter.includePastUsageOrders?.trim() ?? '',
            'includePastUsageOrders',
            BLANK_YES_NO
        );

        const negativeAdjustmentOrder = requireOneOf(
            filter.negativeAdjustmentOrder?.trim() ?? '',
            'negativeAdjustmentOrder',
            BLANK_YES_NO
        );

        const shownOnlyFortuneCompany = requireOneOf(
            filter.shownOnlyFortuneCompany?.trim() ?? '',
            'shownOnlyFortuneCompany',
            BLANK_YES_NO
        );

        const connection =
            await DbConnectionManager.getConnection('dev');

        try
        {
            const request = connection.request();

            request.input(
                'StartDate',
                sql.DateTime,
                toSqlDateTime(filter.startDate)
            );

            request.input(
                'EndDate',
                sql.DateTime,
                toSqlDateTime(filter.endDate)
            );

            request.input(
                'PaymentInterval',
                sql.VarChar(sql.MAX),
                filter.paymentInterval?.trim() ?? ''
            );

            request.input(
                'ProductType',
                sql.VarChar(sql.MAX),
                filter.productType?.trim() ?? ''
            );

            request.input(
                'LicenseType',
                sql.VarChar(sql.MAX),
                filter.licenseType?.trim() ?? ''
            );

            request.input(
                'OrderStatus',
                sql.VarChar(sql.MAX),
                filter.orderStatus?.trim() ?? ''
            );

            request.input(
                'ZeroDollarOrderType',
                sql.VarChar(sql.MAX),
                filter.zeroDollarOrderType?.trim() ?? ''
            );

            request.input(
                'ShownOnlyFortuneCompany',
                sql.VarChar(sql.MAX),
                shownOnlyFortuneCompany
            );

            request.input(
                'IncludeTestOrders',
                sql.VarChar(sql.MAX),
                includeTestOrders
            );

            request.input(
                'OrderType',
                sql.VarChar(sql.MAX),
                filter.orderType?.trim() ?? ''
            );

            request.input(
                'NegativeAdjustmentOrder',
                sql.VarChar(50),
                negativeAdjustmentOrder
            );

            request.input(
                'PurchaseType',
                sql.VarChar(100),
                filter.purchaseType?.trim() || null
            );

            request.input(
                'IsExcludeTax',
                sql.Bit,
                filter.isExcludeTax === true ? 1 : 0
            );

            request.input(
                'IncludePastUsageOrders',
                sql.VarChar(50),
                includePastUsageOrders
            );

            request.input(
                'IncludeCancelledReturnedOrders',
                sql.VarChar(50),
                includeCancelledReturnedOrders
            );

            const result = await request.query(ORDERS_LIST_QUERY);

            return result.recordset as OrdersListRow[];
        }
        catch (error)
        {
            console.error(
                'Error while fetching orders list:',
                error
            );

            throw error;
        }
    }
}