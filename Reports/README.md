# Reports

Enterprise reporting layer for the Intranet Automation framework. Report
**generation logic** and **generated output** are strictly separated.

```
Reports/
  ExcelReportGenerator/      # Excel report generation logic
    ExcelReporter.ts         # Playwright reporter (entry point)
    Templates/               # (reserved for Excel templates)
    Configs/                 # (reserved for Excel report configuration)

  MasterReportGenerator/     # Master dashboard report generation logic
    MasterReporter.ts        # Playwright reporter (entry point)
    MasterDataStore.ts       # Persistent JSON store (load/save/merge/prune)
    MasterTemplateEngine.ts  # HTML/CSS/JS generator for the single dashboard
    RegenerateMaster.ts      # Rebuild dashboard without running tests
    MigrateToMaster.ts       # One-time migration from old report folders
    README.md                # Master report design notes
    RECREATE_PROMPT.md       # Recreation prompt for the Master system
    smoketest_*.ts           # Self-contained smoke tests for the store

  GeneratedReports/          # Generated outputs only (git-ignored)
    Excel/                   # TenantListAutomationReport_<timestamp>.xlsx
    Master/                  # master-report.json + index.html (single dashboard)
```

## Wiring

`playwright.config.ts` registers both reporters:

```ts
reporter: [
  ['list'],
  [path.resolve(ROOT, 'Reports', 'ExcelReportGenerator', 'ExcelReporter.ts')],
  [path.resolve(ROOT, 'Reports', 'MasterReportGenerator', 'MasterReporter.ts')]
];
```

No additional configuration is required — output paths are resolved from the
project root inside each reporter.

> **Note:** The legacy `HTMLReportGenerator` (per-module Combined / General /
> Pages three-folder layout) has been retired in favour of the single Master
> report. Only the Excel and Master reporters are active.

## Excel Report Output

- `Reports/GeneratedReports/Excel/TenantListAutomationReport_<timestamp>.xlsx`
- Sheets: `Execution_Report`, `Failed_Testcases`, `Automation_Coverage`,
  `Metrics_Dashboard`.

## Master Report Output

A single, consolidated dashboard replaces the old per-module HTML folders:

```
Reports/GeneratedReports/Master/
  index.html              # the single Master dashboard
  master-report.json      # source-of-truth JSON store (version 2)
```

The Master report consolidates every module/page into one dashboard so
running one module never overwrites another module's results. The store is
keyed by spec file path; only files executed in the current run are
updated — all other files keep their historical results untouched.

### Refreshing the Master dashboard without running tests

```powershell
npm run report:master        # npx tsx Reports/MasterReportGenerator/RegenerateMaster.ts
npm run report:master:open   # start Reports/GeneratedReports/Master/index.html
```

### Migrating from the old report folders (one-time)

```powershell
npm run report:migrate       # npx tsx Reports/MasterReportGenerator/MigrateToMaster.ts
```
