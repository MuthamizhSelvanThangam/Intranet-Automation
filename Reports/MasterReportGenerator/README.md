# MasterReportGenerator

A single, professional master report/dashboard that replaces the legacy
**Combined / General / Pages** three-folder layout.

## Why

The old structure generated three separate report trees that were confusing
to navigate:

- `Reports/GeneratedReports/HTML/General/` — only the last executed run.
- `Reports/GeneratedReports/HTML/Combined/` — merged view of all page reports.
- `Reports/GeneratedReports/HTML/<Module>/pages/...` — per-page reports.

The Master report consolidates everything into **one** dashboard at:

```
Reports/GeneratedReports/Master/index.html
```

## Design

### Data storage

A single JSON store is the source of truth:

```
Reports/GeneratedReports/Master/master-report.json
```

Structure (v2):

```jsonc
{
  "version": 2,
  "lastUpdatedAt": "<ISO>",
  "files": {
    "tests/Intranet/DevIntranetSite/BoldProducts/BoldBI/Tenants/specs/FilterValidation.spec.ts": {
      "filePath": "...",
      "segments": ["DevIntranetSite", "BoldProducts", "BoldBI", "Tenants", "FilterValidation"],
      "site": "DevIntranetSite",
      "product": "BoldProducts",
      "module": "BoldBI",
      "page": "Tenants",
      "testFile": "FilterValidation",
      "lastRunAt": "<ISO>",
      "tests": {
        "Filter by Name": {
          "title": "Filter by Name",
          "status": "Pass",
          "duration": 1230,
          "startedAt": "<ISO>",
          "endedAt": "<ISO>",
          "errorMessage": null,
          "stackTrace": null,
          "projectName": "Edge",
          "retries": 0
        }
      }
    }
  }
}
```

The store is keyed by **spec file relative path**, so each test case is
uniquely identified by `(filePath + title)`. Running a single spec file only
updates **that file's** entry — every other file keeps its historical data.

### Files in this module

| File                       | Role                                                                             |
| -------------------------- | -------------------------------------------------------------------------------- |
| `MasterDataStore.ts`       | Load / save / merge / prune logic for `master-report.json`.                     |
| `MasterTemplateEngine.ts`  | Generates the single `index.html` dashboard.                                    |
| `MasterReporter.ts`        | Playwright reporter — collects results and updates the store on every run.      |
| `MigrateToMaster.ts`       | One-time migration script (reads the old Combined/General/Pages reports).       |
| `RegenerateMaster.ts`      | Rebuilds the dashboard HTML from the stored JSON without running tests.          |

### Update algorithm (per Playwright run)

```
onEnd:
  1. load master-report.json (or create empty)
  2. pruneMissingFiles()  → remove entries whose .spec.ts file no longer exists
  3. mergeRun(incoming)   → group incoming tests by file path
                          → for each executed file REPLACE its tests
                          → for each executed file refresh lastRunAt
                          → files NOT executed in this run are left untouched
  4. saveStore()
  5. generateMasterDashboard() → write index.html
```

Key guarantees:

- Running `PaginationValidation.spec.ts` updates **only that test file**.
- Running the Tenants module updates only Tenants files — Users history is intact.
- A spec file deleted from the project is automatically removed from the report.
- A test case that was simply **not run** this time is kept (only deleted
  spec files are pruned).

### Dashboard features

- **KPI tiles**: Total Passed / Failed / Skipped / Modules / Last Execution Date.
- **Hierarchy tree**: Site → Product → Module → Page → Test File → Test Case,
  with expand/collapse.
- **Per-test**: Name, status badge, duration, last run date/time, error view.
- **Search**: by test name, module, file, error, etc.
- **Filters**: Status, Module, Last Execution Date.
- **Dark / Light mode** (persisted to `localStorage`).
- **Export CSV** of the currently filtered view.
- **Responsive** layout for mobile / desktop.

### Performance with 6000+ tests

The dashboard stores the JSON inline and renders the tree lazily — only
expanded branches build DOM nodes. Collapsed branches stay as a single
summary row, keeping the initial render light even with tens of thousands of
test cases.

## Activation

The reporter is already wired into `playwright.config.ts`:

```ts
reporter: [
  ['list'],
  [path.resolve(ROOT, 'Reports', 'ExcelReportGenerator', 'ExcelReporter.ts')],
  [path.resolve(ROOT, 'Reports', 'HTMLReportGenerator', 'HtmlReporter.ts')],
  [path.resolve(ROOT, 'Reports', 'MasterReportGenerator', 'MasterReporter.ts')]
]
```

Existing execution commands work unchanged:

```
npx playwright test ... --project=Edge
npm run test:boldbi
npm run test:boldreports
```

After each run, the Master dashboard is regenerated automatically.

## Migration from the old layout (one-time)

Run the migration script once to import the existing Combined/General/Pages
history into the new master store:

```
npm run report:migrate
```

Then open the dashboard:

```
npm run report:master:open
```

After verifying the data, the legacy `Reports/GeneratedReports/HTML/Combined`,
`General` and `<Module>/pages` folders can be archived or deleted. The new
single dashboard supersedes them.

## Manual operations

Regenerate the dashboard HTML from the store without running tests:
```
npm run report:master
```

Open the master dashboard:
```
npm run report:master:open
```

## Constraints honored

- No change to Playwright test code.
- No change to existing folder structure.
- No change to execution commands.
- No change to locators, functions, fixtures, global setup, or framework architecture.
- All reporting logic is isolated to the `Reports/MasterReportGenerator/` module.