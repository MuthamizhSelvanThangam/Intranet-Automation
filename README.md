# *** Intranet Automation Framework ***

Enterprise **Playwright + TypeScript** automation framework for the Syncfusion
Intranet web application (Dev, Staging, and Live sites).

The framework is built around the business module hierarchy
`DevIntranetSite → BoldProducts / Company / Customer / Orders / ...` and uses
a consistent per-page structure so it can scale to hundreds of pages and
thousands of test cases without reorganization.

---

> **New here?** Read the step-by-step [Framework Guide](docs/FRAMEWORK_GUIDE.md) first.
> It explains the page folder pattern, how to add a new page, how to run tests,
> and the known limits (Edge only, shared browser profile, run with `--workers=1`).

---

## *** Framework Overview ***

| Capability | Implementation |
| --- | --- |
| Test runner | Playwright (`@playwright/test`) |
| Language | TypeScript (strict mode, ES2020, NodeNext modules) |
| Browsers | Chromium, Edge, Chrome, Firefox, WebKit |
| Page-object pattern | Per-page `PageObjects/` + `Locators/` split |
| Test data | Per-page `TestData/` + central `TestData/` |
| API automation | Central `API/` + per-page `API/` |
| Reporting | HTML (dashboard) + Excel (4-sheet workbook) |
| CI/CD | GitHub Actions (Azure DevOps / Jenkins templates provided) |

---

## Folder Structure

```
Intranet-Automation/
├── Config/                         # Environments, URLs, execution settings, secrets
│   ├── Environments/
│   └── Secrets/                    # Secrets.env (git-ignored) + example
│   ├── SiteUrls.ts                 # Central URL registry (replaces scattered weblink.ts)
│   └── ExecutionSettings.ts        # Centralized execution configuration
│
├── Utilities/                      # Reusable helpers, validators, shared framework code
│   ├── DateTimeUtilities.ts
│   └── ExportUtilities.ts
│
├── TestData/                       # Central, cross-module static test data
│   ├── Json/
│   ├── Excel/
│   ├── CSV/
│   └── FinancialReportConstants.ts
│
├── API/                            # Central API automation layer
│   ├── Requests/
│   ├── Payloads/
│   └── Validations/
│
├── Reports/
│   ├── HTMLReportGenerator/        # HTML report generation logic
│   │   ├── HtmlReporter.ts
│   │   ├── ReportTemplateEngine.ts
│   │   ├── Models/
│   │   ├── Templates/
│   │   ├── Assets/
│   │   └── Configs/
│   ├── ExcelReportGenerator/       # Excel report generation logic
│   │   ├── ExcelReporter.ts
│   │   ├── Templates/
│   │   └── Configs/
│   └── GeneratedReports/           # Output only (git-ignored)
│       ├── HTML/
│       └── Excel/
│
├── Downloads/                      # Runtime-generated & downloaded files (git-ignored)
│   ├── Screenshots/
│   ├── Videos/
│   ├── Traces/
│   ├── Pdfs/
│   ├── ExcelFiles/
│   ├── Documents/
│   ├── Logs/
│   ├── ExportedFiles/
│   └── TemporaryDownloads/PlaywrightOutput/
│
├── Logs/                           # Execution / debug / error logs (git-ignored)
│
├── Documents/                      # Test cases, plans, requirements, defect reports
│
├── Tests/                          # ★ Test suites & page modules
│   └── Intranet/
│       ├── DevIntranetSite/        # Root business module (Dev site)
│       │   ├── BoldProducts/
│       │   │   ├── BoldBI/
│       │   │   │   └── Tenants/    # Fully-built reference page module
│       │   │   ├── BoldDesk/
│       │   │   ├── BoldReports/
│       │   │   ├── BoldSign/
│       │   │   ├── Others/
│       │   │   └── RevenueReports/
│       │   ├── Company/
│       │   ├── Consulting/
│       │   ├── Customer/
│       │   ├── Downloads/
│       │   ├── Legal/
│       │   ├── Orders/
│       │   ├── Others/
│       │   ├── SalesAndMarketing/
│       │   ├── SalesOperations/
│       │   ├── Support/
│       │   └── SyncfusionGenie/
│       │
│       └── LiveIntranetSite/       # Live site mirror structure
│
├── TestSuites/                     # Execution suite grouping
│   ├── Smoke/
│   ├── Sanity/
│   ├── Regression/
│   └── E2E/
│
├── CICD/                           # Pipeline definitions
│   ├── AzureDevOps/
│   ├── GitHubActions/              # Source of truth (mirrored to .github/workflows/)
│   └── Jenkins/
│
├── Archive/                        # Obsolete / deprecated / duplicate files
│   ├── ObsoleteTestCases/
│   ├── DeprecatedUtilities/
│   ├── OldReports/
│   ├── UnusedFiles/
│   └── DeletedDuplicates/
│
├── .github/workflows/playwright.yml  # Active GitHub Actions workflow
├── .vscode/                        # Shared editor settings
├── playwright.config.ts            # Playwright configuration
├── tsconfig.json                   # TypeScript configuration (with path aliases)
├── package.json
├── .gitignore
└── README.md
```

### Per-Page Structure (inside `Tests/Intranet/DevIntranetSite/<Module>/<Page>/`)

Every page folder follows this exact structure:

```
<PageName>/
├── TestCases/      # *.spec.ts files — Playwright test cases
├── PageObjects/    # Page-object classes & browser setup
├── Locators/       # <PageName><Component>Locators.ts — selectors only
├── TestData/       # Per-page JSON/Excel/CSV test data
├── API/            # Per-page API requests, payloads, validations
└── Documents/      # Per-page test cases, plans, notes
```

**Reference implementation:** `Tests/Intranet/DevIntranetSite/BoldProducts/BoldBI/Tenants/`
is the fully-built example — clone this structure when adding a new page.

---

## Execution Steps

### Prerequisites

```bash
npm ci                      # install dependencies
npx playwright install --with-deps   # install browser binaries
```

### Run Tests

```bash
# All tests across all browsers
npx playwright test

# Single browser project
npx playwright test --project=Edge

# Single test case file
npx playwright test Tests/Intranet/DevIntranetSite/BoldProducts/BoldBI/Tenants/TestCases/TenantListDropdownFilterTests.spec.ts

# By suite tag
npx playwright test --grep @Smoke

# With a specific reporter override
npx playwright test --project=chromium --reporter=list
```

### Environment / Secrets

1. Copy `Config/Secrets/Secrets.example.env` → `Config/Secrets/Secrets.env`.
2. Fill in DB credentials, API tokens, and test user accounts.
3. Override execution settings via env vars: `EXEC_ENV`, `BROWSER_CHANNEL`,
   `HEADLESS`, `WORKERS`, `RETRIES`, `TEST_TIMEOUT`, `REPORT_*`.

---


## Local Edge over CDP (Azure DevOps self-hosted)

CDP mode connects Playwright to an already-running local Microsoft Edge instead of
launching a new browser. It reuses the authenticated Microsoft SSO session in the
existing automation profile.

### Environment variables

- `EDGE_CDP_URL` — enables CDP mode. Default endpoint: `http://127.0.0.1:9222`.
- `INTRANET_URL` — Intranet home URL to validate. Defaults to the Dev site.

### Manual setup

1. Close other Edge automation instances using this profile.
2. Start Edge with remote debugging and the existing automation profile:

   ```bash
   npm run edge:cdp
   ```

   Or start it manually:

   ```bat
   start msedge --remote-debugging-port=9222 --user-data-dir="%CD%\Downloads\TemporaryDownloads\BrowserProfile" --no-first-run
   ```

3. Complete Microsoft SSO and Authenticator in that window if prompted.
4. Verify the endpoint: `http://127.0.0.1:9222/json/version`.
5. Run:

   ```bash
   npm run test:edge-cdp -- "tests/Intranet/.../.*\\.spec\.ts" --reporter=list
   ```

The tests never close the main Edge browser. Existing specs call
`setup.browser.close()`; in CDP mode this is a no-op. The local persistent
profile mode remains the default when `EDGE_CDP_URL` is not set.

If SSO has expired or Conditional Access requires fresh MFA, global setup fails
with a reauthentication message. Complete SSO manually in the Edge window and
rerun. No credentials or tokens are stored in source.

## Report Generation Process

Both reporters are registered in `playwright.config.ts` and run automatically
on every `npx playwright test` invocation. No manual step is required.

### HTML Report

- **Entry point**: `Reports/HTMLReportGenerator/HtmlReporter.ts`
- **Output**: `Reports/GeneratedReports/HTML/index.html`
- Captures every test (status, duration, logs, errors, artifacts).
- Builds a 6-level hierarchy: `Category → PageType → SubPageType → Page → Module → TestCase`.
- Persists a single source-of-truth JSON: `execution-report.json`.
- Generates drill-down pages, charts, filters, search, metrics dashboard,
  automation coverage, and failed-test-case views.
- Artifacts (screenshots/videos/traces) are mirrored into the report folder
  for portability; canonical copies live in `Downloads/`.

### Excel Report

- **Entry point**: `Reports/ExcelReportGenerator/ExcelReporter.ts`
- **Output**: `Reports/GeneratedReports/Excel/TenantListAutomationReport_<timestamp>.xlsx`
- Sheets: `Execution_Report`, `Failed_Testcases`, `Automation_Coverage`,
  `Metrics_Dashboard`.

### Open Reports

```bash
# HTML
start Reports\GeneratedReports\HTML\index.html        # Windows
xdg-open Reports/GeneratedReports/HTML/index.html     # Linux

# Excel — open the latest .xlsx in Reports/GeneratedReports/Excel/
```

---

## Naming Conventions

### Folders & Files

- **PascalCase** for all folders and files. Example: `TenantListOperations.ts`.
- Names must clearly indicate purpose. Never use generic names (`Test1`,
  `CommonFile`, `Utility1`, `ReportNew`).

### File-Type Suffixes

| File type | Suffix | Example |
| --- | --- | --- |
| Test case spec | `*Tests.spec.ts` | `TenantListDropdownFilterTests.spec.ts` |
| Page object | `*Page.ts` / `*Operations.ts` | `TenantListOperations.ts` |
| Locator set | `*Locators.ts` | `TenantListTableLocators.ts` |
| Test data | `*TestData.json` | `TenantListTestData.json` |
| API payload | `*Payloads.json` | `BoldBITenantApiPayloads.json` |
| Report generator | `*Reporter.ts` | `HtmlReporter.ts` |
| Browser setup | `*BrowserSetup.ts` | `TenantListBrowserSetup.ts` |

### Test Case IDs

Prefix every test title with `TC_Verify_<What>`. Example:
`TC_Verify_ProductType_Dropdown_Filter_All_Tab`.

### Path Aliases (tsconfig.json)

```ts
import { SiteUrls } from '@config/SiteUrls';
import { siteDateFormat } from '@utilities/DateTimeUtilities';
import { createApiClient } from '@api/ApiRequestHelpers';
```

---

## Contribution Guidelines

1. **Follow the per-page structure** — every new page gets `TestCases`,
   `PageObjects`, `Locators`, `TestData`, `API`, and `Documents` subfolders.
   Use `BoldBI/Tenants` as the reference template.
2. **One responsibility per file** — locators hold only selectors; page
   objects hold only behavior; test cases hold only assertions.
3. **No scattered config** — URLs come from `Config/SiteUrls.ts`; execution
   settings from `Config/ExecutionSettings.ts`. Never duplicate `weblink.ts`.
4. **No duplicate `Functions` classes** — the consolidated
   `TenantListOperations.ts` (6-arg ctor) is the single page-object for the
   Tenants page. Apply the same consolidation pattern to other pages.
5. **Never commit secrets** — `Config/Secrets/Secrets.env` is git-ignored.
6. **Never commit runtime output** — `Downloads/`, `Logs/`, and
   `Reports/GeneratedReports/` are git-ignored.
7. **Tag test cases** with the suite they belong to (`@Smoke`, `@Sanity`,
   `@Regression`, `@E2E`) and register their IDs in `TestSuites/<Suite>/`.
8. **Archive instead of delete** — when retiring a test or utility, move it
   to `Archive/` with a brief reason in the commit message.
9. **Validate before committing** — run `npx tsc --noEmit` and
   `npx playwright test --project=chromium` locally.
