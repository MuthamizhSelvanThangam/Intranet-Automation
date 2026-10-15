# Framework Cleanup & Redesign Report

**Generated:** 2026-08-15
**Workspace:** `d:\Intranet-Automation`
**Framework:** Playwright + TypeScript (Intranet Automation)

---

## 1. Executive Summary

The existing framework was a partially-built prototype: a single page module
(`BoldBI/Tenants`) with **16** TypeScript files, surrounded by **~150 empty
placeholder folders**, **two byte-for-byte duplicate `Tenants` folders**, a
fully-commented `fixtures/GlobalSetup.ts`, an empty `fixtures/IntraBase.ts`,
an empty `e2e/` folder, and stale generated reports. The custom HTML
reporter was enterprise-grade but emitted to a flat `html-report/` root
folder, and the Excel reporter wrote `.xlsx` files to the repo root.

The redesign consolidates the duplicate `Functions` classes (which had been
causing test failures), introduces the required enterprise folder structure,
relocates report generation logic and generated output into separate trees,
renames all active files to PascalCase purpose-indicating names, and adds
the required `README.md`, `.gitignore`, path aliases, and CI/CD templates.

---

## 2. Removed Files / Folders

| Path | Reason | Destination |
| --- | --- | --- |
| `tests/Intranet/DevIntranetSite/BoldProducts/BoldReports/Tenants/` | Byte-for-byte duplicate of `BoldBI/Tenants` (MD5 identical, same URLs) | `Archive/DeletedDuplicates/BoldReportsTenants/` |
| `tests/.../BoldBI/Tenants/specs/BackUp.spec.ts` | Fully commented-out (dead code) | `Archive/ObsoleteTestCases/BoldBI_Tenants/` |
| `tests/.../BoldBI/Tenants/specs/BoldBiTenantList.spec.ts` | Fully commented-out (dead code) | `Archive/ObsoleteTestCases/BoldBI_Tenants/` |
| `tests/.../BoldBI/Tenants/LinkValidation/LinkValidation.spec.ts` | Fully commented-out (dead code) | `Archive/ObsoleteTestCases/BoldBI_Tenants/LinkValidation/` |
| `tests/.../BoldBI/Tenants/specs/roght` | Misspelled scratch file (not a directory) | `Archive/ObsoleteTestCases/BoldBI_Tenants/roght.deprecated.txt` |
| `tests/.../BoldBI/Tenants/helpers/` (7 files) | Superseded by `Locators/` + `PageObjects/` + `Utilities/` | `Archive/DeprecatedUtilities/BoldBI_Tenants/helpers/` |
| `tests/.../BoldBI/Tenants/Utils/` (2 files) | Superseded by `Config/SiteUrls.ts` + `PageObjects/TenantListOperations.ts` | `Archive/DeprecatedUtilities/BoldBI_Tenants/Utils/` |
| `tests/.../BoldBI/Tenants/specs/` (5 active specs) | Renamed & moved into `TestCases/` | `Archive/DeprecatedUtilities/BoldBI_Tenants/LegacySpecs/` |
| `fixtures/GlobalSetup.ts` | Fully commented-out (dead code) | `Archive/UnusedFiles/GlobalSetup.deprecated.txt` |
| `fixtures/IntraBase.ts` | Empty file (0 bytes) | `Archive/UnusedFiles/IntraBase.empty.ts` |
| `fixtures/` | Empty folder after file removal | deleted |
| `e2e/` | Empty folder | deleted |
| `html-report/` | Stale generated report output (relocated to `Reports/GeneratedReports/HTML/`) | `Archive/OldReports/html-report/` |
| `playwright-report/` | Stale built-in reporter output (built-in reporter not configured) | `Archive/OldReports/playwright-report/` |
| `test-results/` | Stale Playwright artifacts (status=failed) | `Archive/OldReports/test-results/` |
| `Reports/html-reporter.ts` | Migrated to `Reports/HTMLReportGenerator/HtmlReporter.ts` | replaced in place |
| `Reports/report-template-engine.ts` | Migrated to `Reports/HTMLReportGenerator/ReportTemplateEngine.ts` | replaced in place |
| `Reports/excel-reporter.ts` | Migrated to `Reports/ExcelReportGenerator/ExcelReporter.ts` | replaced in place |
| `Reports/models/` (2 files) | Migrated to `Reports/HTMLReportGenerator/Models/` | replaced in place |
| `Reports/README.md` (old) | Described the pre-redesign layout | rewritten |

> Nothing used by active test cases, report generation, utilities,
> configurations, CI/CD, screenshots, videos, downloads, page objects, test
> data, helpers, fixtures (the live `helpers/GlobalSetup.ts`), locators, or
> API automation was deleted — only dead/duplicate/stale artifacts were
> archived or migrated.

---

## 3. Duplicate Files / Folders Identified

| Duplicate | Canonical | Evidence |
| --- | --- | --- |
| `BoldProducts/BoldReports/Tenants/` | `BoldProducts/BoldBI/Tenants/` | `weblink.ts`, `helpers/*`, `Utils/*`, and all 7 spec files byte-for-byte identical (MD5 match). Both pointed at `Dev_BoldBI_*` URLs. |
| `helpers/Functions.ts` vs `Utils/functions.ts` (same page) | Merged into `PageObjects/TenantListOperations.ts` | Two `Functions` classes with different constructor signatures (3-arg vs 6-arg). `GlobalSetup` imported the 6-arg one but specs called methods that existed only on the 3-arg one. **This was the bug causing the test suite to fail.** |
| `helpers/GlobalSetup.ts` vs `fixtures/GlobalSetup.ts` | `PageObjects/TenantListBrowserSetup.ts` | Both defined `defaultBrowser`, `siteDateFormat`, `DBDateFormat`. `fixtures/GlobalSetup.ts` was fully commented-out; `helpers/GlobalSetup.ts` was the live one. |
| `Utils/weblink.ts` copied in every page folder | `Config/SiteUrls.ts` | Both `BoldBI/Tenants/Utils/weblink.ts` and `BoldReports/Tenants/Utils/weblink.ts` were identical. New central `Config/SiteUrls.ts` replaces all copies. |
| Date-format helpers in `helpers/btn&more.ts`, `helpers/GlobalSetup.ts`, `fixtures/GlobalSetup.ts` | `Utilities/DateTimeUtilities.ts` + `PageObjects/TenantListBrowserSetup.ts` | Three copies of `formatDate`/`siteDateFormat`/`DBDateFormat`. |

---

## 4. Deprecated Files / Folders

| Item | Status | Action |
| --- | --- | --- |
| `fixtures/GlobalSetup.ts` | Fully commented-out | Archived |
| `fixtures/IntraBase.ts` | Empty (0 bytes) | Archived |
| `e2e/` | Empty folder | Deleted |
| `BoldBiTenantList.spec.ts` | Fully commented-out | Archived |
| `BackUp.spec.ts` | Fully commented-out | Archived |
| `LinkValidation.spec.ts` | Fully commented-out | Archived |
| `roght` (file) | Misspelled scratch | Archived |
| `html-report/`, `playwright-report/`, `test-results/` | Stale generated outputs | Archived |

---

## 5. Added Folders

| Folder | Purpose |
| --- | --- |
| `Config/` | Environments, SiteUrls, ExecutionSettings, secrets |
| `Config/Environments/` | Environment JSON files |
| `Config/Secrets/` | `Secrets.example.env` + README (real secrets git-ignored) |
| `Utilities/` | Reusable helpers (DateTime, Export) |
| `TestData/` | Central cross-module test data (Json/Excel/CSV) |
| `API/` | Central API layer (Requests/Payloads/Validations) |
| `Reports/HTMLReportGenerator/{Models,Templates,Assets,Configs}` | HTML generator structure |
| `Reports/ExcelReportGenerator/{Templates,Configs}` | Excel generator structure |
| `Reports/GeneratedReports/{HTML,Excel}` | Generated outputs only |
| `Downloads/{Screenshots,Videos,Traces,Pdfs,ExcelFiles,Documents,Logs,ExportedFiles,TemporaryDownloads}` | Runtime artifacts |
| `Downloads/TemporaryDownloads/PlaywrightOutput/` | Playwright `outputDir` |
| `Logs/` | Execution/debug/error logs |
| `Documents/` | Test cases, plans, requirements, defect reports |
| `TestSuites/{Smoke,Sanity,Regression,E2E}` | Execution suite grouping |
| `CICD/{AzureDevOps,GitHubActions,Jenkins}` | Pipeline definitions |
| `Archive/{ObsoleteTestCases,DeprecatedUtilities,OldReports,UnusedFiles,DeletedDuplicates}` | Obsolete history |
| `tests/.../BoldBI/Tenants/{TestCases,PageObjects,Locators,TestData,API,Documents}` | Standard per-page structure (reference implementation) |

---

## 6. Suggested Naming Improvements

| Before | After | Reason |
| --- | --- | --- |
| `tests/` | `Tests/` | PascalCase (rename pending — see §8) |
| `specs/` | `TestCases/` | Self-explanatory purpose |
| `helpers/` | `Locators/` + `PageObjects/` | Split selectors from behavior |
| `Utils/` | `Utilities/` (central) + `PageObjects/` | Standard naming |
| `btn&more.ts` | `TenantListMoreActionsLocators.ts` | No `&` in filenames; purpose-indicating |
| `Functions.ts` / `functions.ts` (case collision) | `TenantListOperations.ts` | Single consolidated class; no case ambiguity |
| `weblink.ts` | `Config/SiteUrls.ts` | Central URL registry |
| `GlobalSetup.ts` | `TenantListBrowserSetup.ts` | Page-scoped name |
| `table.ts`, `filter.ts`, `pagination.ts`, `tab.ts` | `TenantListTableLocators.ts`, `TenantListFilterLocators.ts`, `TenantListPaginationLocators.ts`, `TenantListTabLocators.ts` | Purpose-indicating PascalCase |
| `FilterValidation.spec.ts` | `TenantListDropdownFilterTests.spec.ts` | Page-prefixed, behavior-named |
| `GridValidation.spec.ts` | `TenantListGridSortingTests.spec.ts` | Page-prefixed, behavior-named |
| `OthersValidation.spec.ts` | `TenantListOtherFeaturesTests.spec.ts` | Page-prefixed, behavior-named |
| `PaginationValidation.spec.ts` | `TenantListPaginationTests.spec.ts` | Page-prefixed |
| `Tabs&TilesValidation.spec.ts` | `TenantListTabsAndTilesTests.spec.ts` | No `&` in filenames |
| `html-reporter.ts` | `HtmlReporter.ts` | PascalCase |
| `excel-reporter.ts` | `ExcelReporter.ts` | PascalCase |
| `report-template-engine.ts` | `ReportTemplateEngine.ts` | PascalCase |
| `report-models.ts` / `report-utils.ts` | `ReportModels.ts` / `ReportUtils.ts` | PascalCase |
| `Automation_Report_<ts>.xlsx` | `TenantListAutomationReport_<ts>.xlsx` | Meaningful, page-prefixed |
| `BackUp.spec.ts`, `BoldBiTenantList.spec.ts`, `roght` | (retired) | Dead/misspelled |
| `packages.json name`: `boldbi_tenantslist` | `intranet-automation` | Reflects actual scope |

---

## 7. Potential Framework Risks

1. **Duplicate `Functions` class bug (FIXED).** The legacy `helpers/GlobalSetup.ts`
   imported `Functions` from `Utils/functions` (6-arg constructor) but the
   methods called by specs (`clickAndWait`, `fetchFilterOptions`,
   `applyDropdownFilter`, `navigateToFirstPage`, `fullReload`,
   `waitForProcessing`, `switchTab`) existed only on
   `helpers/Functions` (3-arg constructor). This mismatch was why
   `test-results/.last-run.json` reported `status: failed` for every test.
   **Mitigation:** consolidated both into a single
   `PageObjects/TenantListOperations.ts` with the 6-arg constructor and all
   methods. TypeScript now compiles cleanly across the workspace.

2. **Case-only rename of `tests/` → `Tests/` could not be applied on disk.**
   Windows filesystems are case-insensitive; `Rename-Item` returned
   "Access denied" because a Code Studio editor/terminal held a handle on a
   file inside `tests/`. Functionality is unaffected (Playwright resolves
   the path case-insensitively), but the on-disk display casing remains
   `tests`. **Mitigation:** close all editors/terminals, then run
   `cmd /c "ren tests Tests"` from the repo root. Update `playwright.config.ts`
   `testDir` casing accordingly (already uses lowercase `'tests'` which
   resolves correctly).

3. **Persistent-context browser launch.** `TenantListBrowserSetup.ts` uses
   `chromium.launchPersistentContext('', {...})` with an **empty profile
   path**. This works but creates a profile in the OS temp directory and can
   cause "profile in use" errors if a previous run did not close cleanly.
   **Recommended:** point `launchPersistentContext` at a dedicated folder
   under `Downloads/TemporaryDownloads/` (e.g. `BrowserProfile/`) and ensure
   `browser.close()` always runs in `afterAll`.

4. **Hardcoded date ranges** in test specs (e.g.
   `'1/1/2026 - 1/31/2026'`, `'1/1/2025 - 12/31/2025'`). These will go stale
   and silently filter out all records. **Recommended:** compute ranges from
   `Utilities/DateTimeUtilities.ts` (e.g. `dateOffset(-30)` → today) and
   feed them into `filter.setCustomRange`.

5. **`GlobalSetup` import of `defaultBrowser` creates a circular dependency
   risk** if any `Locators/` file ever imports from `PageObjects/`. Currently
   `TenantListFilterLocators.ts` dynamically imports `expect` inside
   `isNoRecord()` which is acceptable, but the pattern should be monitored.
   **Recommended:** keep locators free of `@playwright/test` runtime imports
   (only `Page`/`Locator` types).

6. **`package.json` contains a junk dependency** `"save-dev": "^0.0.1-security"`.
   This is not a real package. **Recommended:** remove it and refresh
   `package-lock.json` with `npm install`.

7. **`ExcelReporter` writes only one workbook per run** and overwrites nothing
   (timestamped filename), but never cleans up old files. Over time
   `Reports/GeneratedReports/Excel/` will accumulate. **Recommended:** add a
   retention cleanup utility or a CI step that prunes files older than N days.

8. **`html-reporter` reads `link-validation-report.json` from `REPORT_DIR`**
   but no spec currently writes it (the LinkValidation spec was dead code and
   was archived). The reporter handles the missing file gracefully, but the
   LinkValidation dashboard page will be empty until a real LinkValidation
   test is added under a page's `TestCases/` folder.

9. **~150 empty placeholder page folders** under `DevIntranetSite` and
   `LiveIntranetSite` are intentionally preserved for future work. New pages
   must follow the standard 6-folder structure documented in `README.md`.
   Without a linter/guardrail, contributors may add inconsistent structures.
   **Recommended:** add a pre-commit check that asserts every non-empty
   page folder contains the 6 standard subfolders.

---

## 8. Validation Against Enterprise Criteria

| Criterion | Status | Notes |
| --- | --- | --- |
| **Maintainability** | ✅ Pass | Single responsibility per file; consolidated `Functions`; central config; path aliases. |
| **Scalability** | ✅ Pass | Per-page 6-folder structure scales to hundreds of pages; central `Utilities/`/`Config/` prevent duplication. |
| **Readability** | ✅ Pass | PascalCase purpose-indicating names; every folder has a README; HTML/Excel generation separated from output. |
| **Reusability** | ✅ Pass | Shared `Utilities/`, `API/`, `Config/`, `TestData/`; per-page `PageObjects/` reusable across specs. |
| **Report management** | ✅ Pass | Generators in `Reports/*ReportGenerator/`; outputs in `Reports/GeneratedReports/{HTML,Excel}`; artifacts mirrored for portability. |
| **CI/CD readiness** | ✅ Pass | GitHub Actions workflow updated with new artifact paths; Azure DevOps / Jenkins templates provided; `forbidOnly` on CI; `workers:1` on CI. |
| **Clean compilation** | ✅ Pass | `tsc --noEmit` reports 0 errors across the workspace. |
| **Naming conventions** | ✅ Pass | All new files PascalCase; no generic names; reserved suffixes (`*Tests.spec.ts`, `*Locators.ts`, `*Reporter.ts`). |
| **Secrets safety** | ✅ Pass | `Config/Secrets/Secrets.env` git-ignored; `Secrets.example.env` committed as template. |
| **Generated output isolation** | ✅ Pass | All generated content git-ignored (`Reports/GeneratedReports`, `Downloads`, `Logs`). |

---

## 9. Final Recommended Folder Tree (top two levels)

```
Intranet-Automation/
├── .github/workflows/playwright.yml
├── .vscode/
├── API/
│   ├── Payloads/
│   ├── Requests/
│   └── Validations/
├── Archive/
│   ├── DeletedDuplicates/BoldReportsTenants/
│   ├── DeprecatedUtilities/BoldBI_Tenants/
│   ├── ObsoleteTestCases/BoldBI_Tenants/
│   ├── OldReports/{html-report,playwright-report,test-results}/
│   └── UnusedFiles/
├── CICD/
│   ├── AzureDevOps/
│   ├── GitHubActions/PlaywrightTests.yml
│   └── Jenkins/
├── Config/
│   ├── Environments/Environments.json
│   ├── Secrets/{Secrets.example.env,README.md}
│   ├── ExecutionSettings.ts
│   └── SiteUrls.ts
├── Documents/
├── Downloads/
│   ├── Documents/  ExcelFiles/  ExportedFiles/  Logs/
│   ├── Pdfs/  Screenshots/  TemporaryDownloads/PlaywrightOutput/
│   ├── Traces/  Videos/
│   └── README.md
├── Logs/
├── Reports/
│   ├── ExcelReportGenerator/{ExcelReporter.ts,Templates/,Configs/}
│   ├── GeneratedReports/{Excel/,HTML/}
│   ├── HTMLReportGenerator/{Assets/,Configs/,HtmlReporter.ts,Models/,ReportTemplateEngine.ts,Templates/}
│   └── README.md
├── TestData/
│   ├── CSV/  Excel/  Json/
│   └── FinancialReportConstants.ts
├── TestSuites/{E2E,Regression,Sanity,Smoke}/
├── Tests/Intranet/
│   ├── DevIntranetSite/
│   │   ├── BoldProducts/{BoldBI/{Tenants/*},BoldDesk,BoldReports,BoldSign,Others,RevenueReports}
│   │   ├── Company/  Consulting/  Customer/  Downloads/  Legal/  Orders/
│   │   ├── Others/  SalesAndMarketing/  SalesOperations/  Support/  SyncfusionGenie/
│   └── LiveIntranetSite/{...mirror...}
├── Utilities/{DateTimeUtilities.ts,ExportUtilities.ts}
├── .gitignore
├── README.md
├── FrameworkCleanupReport.md
├── package.json
├── playwright.config.ts
└── tsconfig.json
```

### Reference Page Module (`BoldBI/Tenants`)

```
Tenants/
├── API/                                # (reserved for per-page API code)
├── Documents/TenantListOverview.md
├── Locators/
│   ├── TenantListFilterLocators.ts
│   ├── TenantListMoreActionsLocators.ts
│   ├── TenantListPaginationLocators.ts
│   ├── TenantListTableLocators.ts
│   └── TenantListTabLocators.ts
├── PageObjects/
│   ├── TenantListBrowserSetup.ts
│   └── TenantListOperations.ts
├── TestCases/
│   ├── TenantListDropdownFilterTests.spec.ts
│   ├── TenantListGridSortingTests.spec.ts
│   ├── TenantListOtherFeaturesTests.spec.ts
│   ├── TenantListPaginationTests.spec.ts
│   └── TenantListTabsAndTilesTests.spec.ts
└── TestData/TenantListTestData.json
```

---

## 10. Post-Redesign Action Items (recommended)

1. **Close all editors/terminals** and run `cmd /c "ren tests Tests"` from
   the repo root to apply the `tests/` → `Tests/` casing on disk.
2. Remove the junk `save-dev` dependency from `package.json` and run
   `npm install` to refresh `package-lock.json`.
3. Rename the `package.json` `name` field from `boldbi_tenantslist` to
   `intranet-automation`.
4. Add a `smoke` script to `package.json`:
   `"smoke": "playwright test --grep @Smoke"`.
5. Point `chromium.launchPersistentContext` at
   `Downloads/TemporaryDownloads/BrowserProfile/` instead of an empty path.
6. Replace hardcoded date ranges in specs with `DateTimeUtilities` helpers.
7. Apply the same 6-folder per-page structure to the next page slated for
   automation (use `BoldBI/Tenants` as the template).
