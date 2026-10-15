# Master Report System — Recreation Prompt

> **Purpose:** This file contains the exact prompt you can paste into an AI assistant (Code Studio / Copilot / ChatGPT) to recreate the entire Master Reporting System from scratch. It captures every architectural decision, data structure, file layout, UI behavior, and constraint.
>
> **How to use:** Copy everything between the `---PROMPT START---` and `---PROMPT END---` markers below and paste it as your prompt.

---PROMPT START---

## Task: Build a Single Master Report Dashboard for a Playwright + TypeScript Automation Framework

### Context

I have a Playwright + TypeScript automation framework with the following structure:

```
Intranet-Automation/
├── playwright.config.ts
├── package.json
├── tests/
│   └── Intranet/
│       └── DevIntranetSite/          ← Site
│           └── BoldProducts/          ← Product
│               └── BoldBI/            ← Module
│                   └── Tenants/        ← Page
│                       └── specs/      ← spec folder (auto-dropped from hierarchy)
│                           ├── PaginationValidation.spec.ts
│                           ├── FilterValidation.spec.ts
│                           ├── CreatedOnValidation.spec.ts
│                           └── ... etc
├── Reports/
│   ├── MasterReportGenerator/         ← ALL new code goes here
│   └── GeneratedReports/
│       └── Master/                     ← output: master-report.json + index.html
└── (other framework folders: Common/, Config/, TestData/, etc.)
```

### Constraints (HARD — do NOT violate any)

1. Do NOT change any Playwright test code (`.spec.ts` files).
2. Do NOT change `playwright.config.ts` (except adding the new reporter to the `reporter` array — that's allowed).
3. Do NOT change the existing folder structure.
4. Do NOT change execution commands (`npx playwright test`, `npm run test:boldbi`, etc.).
5. Do NOT change locators, functions, fixtures, global setup, or any existing framework architecture.
6. ALL reporting logic must be isolated to the `Reports/MasterReportGenerator/` module only.
7. Performance is the top priority — lightweight, fast, minimal JavaScript.

### Deliverables

Create the following files inside `Reports/MasterReportGenerator/`:

```
Reports/MasterReportGenerator/
├── MasterDataStore.ts        ← JSON persistence + merge + auto-cleanup
├── MasterReporter.ts         ← Playwright reporter (collects results on each run)
├── MasterTemplateEngine.ts   ← Generates the single index.html dashboard
├── MigrateToMaster.ts        ← One-time migration from old report folders (optional)
└── RegenerateMaster.ts       ← Rebuilds HTML from store without running tests
```

---

### 1. MasterDataStore.ts — Persistent JSON Store

**File path:** `Reports/GeneratedReports/Master/master-report.json`

**JSON structure (version 2):**

```jsonc
{
  "version": 2,
  "lastUpdatedAt": "<ISO>",
  "files": {
    "tests/Intranet/DevIntranetSite/BoldProducts/BoldBI/Tenants/specs/PaginationValidation.spec.ts": {
      "filePath": "tests/Intranet/DevIntranetSite/BoldProducts/BoldBI/Tenants/specs/PaginationValidation.spec.ts",
      "segments": ["DevIntranetSite", "BoldProducts", "BoldBI", "Tenants", "PaginationValidation"],
      "site": "DevIntranetSite",
      "product": "BoldProducts",
      "module": "BoldBI",
      "page": "Tenants",
      "testFile": "PaginationValidation",
      "lastRunAt": "<ISO>",
      "tests": {
        "TC_Verify_Top_X_Bottom_Pagination_and_Specficpage": {
          "title": "TC_Verify_Top_X_Bottom_Pagination_and_Specficpage",
          "status": "Pass",
          "duration": 221,
          "startedAt": "2026-08-27T04:41:56.793Z",
          "endedAt": "2026-08-27T04:43:30.641Z",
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

**Key design decisions:**
- The store is keyed by the **spec file's relative path** (e.g. `tests/Intranet/DevIntranetSite/BoldProducts/BoldBI/Tenants/specs/PaginationValidation.spec.ts`).
- Each test is uniquely identified by `(filePath + title)` — so running the same file updates the test in place rather than duplicating.
- The `filePath` is the canonical relative path from the project root using POSIX separators (`/`). It must match the file on disk exactly (including the `specs/` folder) so `pruneMissingFiles` can verify existence.

**Hierarchy derivation from spec file path:**

```
tests/Intranet/<Site>/<Product>/<Module>/<Page>/specs/<TestFile>.spec.ts

  → site     = segments[0]  (e.g. "DevIntranetSite")
  → product  = segments[1]  (e.g. "BoldProducts")
  → module   = segments[2]  (e.g. "BoldBI")
  → page     = segments[3]  (e.g. "Tenants")
  → testFile = spec name without extension (e.g. "PaginationValidation")
```

Rules:
- Drop leading `tests/`, `tests/`, and `Intranet/` anchors before deriving segments.
- Drop trailing `specs/` / `spec/` / `__tests__/` folder from the hierarchy segments.
- If a path is shallower, fall back to `General` for missing levels.
- Keep the full canonical path (with `specs/`) as `filePath` for deduplication + pruning.

**Functions needed:**

1. `loadStore(): MasterStore` — Load JSON from disk; return empty store if missing.
2. `saveStore(store): void` — Atomic write (write to `.tmp` then rename).
3. `deriveHierarchy(absFilePath): { site, product, module, page, testFile, segments, filePath }` — Derive hierarchy from absolute spec path.
4. `mergeRun(store, incoming: IncomingTest[]): MasterStore` — Group incoming tests by `filePath`, REPLACE each executed file's tests with the incoming set, refresh `lastRunAt`. Files NOT in the incoming batch are left untouched (historical preservation).
5. `pruneMissingFiles(store): string[]` — Remove entries whose `.spec.ts` file no longer exists on disk. Return list of removed paths for logging. Do NOT remove tests simply because they were not executed recently.

**Status types:** `'Pass' | 'Failed' | 'Skipped' | 'TimedOut' | 'Interrupted'`

---

### 2. MasterReporter.ts — Playwright Reporter

A Playwright reporter class that collects test results and updates the store on every run.

```typescript
// playwright.config.ts reporter array entry:
[path.resolve(ROOT, 'Reports', 'MasterReportGenerator', 'MasterReporter.ts')]
```

**Lifecycle:**
```
onBegin()       → clear incoming buffer
onTestEnd()     → push { title, status, duration, startedAt, endedAt, errorMessage, stackTrace, projectName, retries, absFilePath }
onEnd()         →
  1. loadStore()
  2. pruneMissingFiles()     → drop deleted spec files
  3. mergeRun(store, incoming) → update only executed files
  4. saveStore()
  5. generateMasterDashboard() → regenerate index.html
  6. print console summary (files tracked, total tests, this run count, dashboard path)
```

**Important:** Use `export = MasterReporter` (CommonJS-style) since Playwright loads it via `require.resolve`.

**Status normalization:** `passed` → `Pass`, `failed` → `Failed`, `skipped` → `Skipped`, `timedout` → `TimedOut`, `interrupted` → `Interrupted`.

**Getting the absolute file path:** Use `(test as any).location?.file` — this returns the absolute path to the spec file.

---

### 3. MasterTemplateEngine.ts — Single Dashboard HTML

Generates a single self-contained `index.html` at `Reports/GeneratedReports/Master/index.html`.

**Design principles:**
- **No external libraries.** No Chart.js, no CDN, no jQuery — everything inline.
- **Lightweight:** minimal CSS, minimal JS, fast load even with 6000+ tests.
- **Hash-based routing:** `#/overview` and `#/page/<encodedPageKey>` (pageKey = `site/product/module/page`).
- **Search bar must NOT lose focus** while typing — only re-render the table body, never the search input.

**Layout:**

```
┌─────────────────────────────────────────────────┐
│  Sidebar (250px)    │  Main content              │
│                      │                            │
│  ┌─ Brand ─┐         │  ┌─ Top bar ──────────────┐│
│  │ IA Logo  │         │  │ ☰  Page Title          ││
│  └──────────┘         │  │   Breadcrumb           ││
│  [Filter modules...]   │  │   Last Exec | 🌙 Dark ││
│                      │  └────────────────────────┘│
│  📊 Overview    (46)  │                            │
│  ▶ DevIntranetSite    │  ┌─ Content ─────────────┐│
│    ▶ BoldProducts     │  │  (Overview or Page)    ││
│      ▶ BoldBI         │  │                        ││
│        ● Tenants (46) │  └────────────────────────┘│
│                      │                            │
│  v3.0 · Playwright    │  ┌─ Footer ───────────────┐│
│                      │  │ Generated ...           ││
│                      │  └────────────────────────┘│
└─────────────────────────────────────────────────┘
```

**Sidebar navigation:**
- Search input at top to filter modules by name (case-insensitive substring match).
- "Overview" link with total test count.
- Collapsible tree: **Site → Product → Module → Page** (each level expandable via clicking the caret, default expanded).
- Each page item shows a colored dot (pass=green, fail=red, mixed=orange) and a test count badge.
- Active page is highlighted with `accent-soft` background.
- Clicking a page navigates to `#/page/<encodeURIComponent(pageKey)>`.

**Overview page shows:**
- KPI cards in a responsive grid: Total Test Cases, Passed, Failed, Skipped, Total Modules, Pass Rate, Fail Rate, Last Execution Date.
- One small Pass vs Fail donut chart using **inline SVG** (no chart library). Just an SVG with stroke-dasharray circles for pass/fail/skip segments and a center text showing total count.
- A "Pages Summary" table — one row per page with Total, Pass, Fail, Skip, Pass %. Clicking a row navigates to that page's detail view.

**Page detail view (per module/page) shows:**
- Page header card with: Page name, full breadcrumb path (Site / Product / Module / Page), stats (Total, Passed, Failed, Skipped, Pass %, Last Run date).
- Controls row:
  - Search input (case-insensitive, matches test title and error message).
  - Filter button group: All / Pass / Fail / Skipped (active button styled with accent background).
  - Export CSV button.
- Test case table with columns: Test Case Name, Status (badge), Last Run (date+time), Duration, Retries, Error.
  - Failed tests show a "View Error" link that opens a modal with error message + stack trace.
  - Pagination: 50 rows per page with Prev / page numbers / Next buttons.
- **Critical:** When typing in the search bar, do NOT call `renderPage()` (which rebuilds the whole page). Instead, split rendering into:
  - `renderPage()` → builds the page shell ONCE (header, controls, empty table skeleton).
  - `renderTableOnly()` → re-renders ONLY the `<tbody>` and pagination — the search input is never destroyed, so focus is preserved.
  - The search `input` event listener calls `renderTableOnly()`, not `renderPage()`.
  - Same for filter button clicks: just update the active button CSS class and call `renderTableOnly()`.

**Error modal:**
- Fixed overlay, dark background, centered modal box with close button.
- Shows `<pre>` with error message + stack trace (dark background, monospace font).
- Clicking outside or the × button closes it.

**CSV export format — these EXACT columns:**
```
Site	Product	Module	Page	Test File	Test Case	Status	Duration(ms)	Started At	Error
DevIntranetSite	BoldProducts	BoldBI	Tenants	PaginationValidation	TC_Verify_Top_X_Bottom_Pagination_and_Specficpage	Pass	221	2026-08-27T04:41:56.793Z	
```
- Error column: replace newlines with spaces.
- Each test object in the flat index must include `site`, `product`, `module`, `page`, `testFile` fields (from the file's hierarchy) so the CSV can access them.

**Theme (Light / Dark):**
- CSS variables for all colors. Light theme = clean white/gray. Dark theme = dark navy backgrounds.
- Toggle button in top bar (🌙/☀). Persist to `localStorage` key `mr-theme`.
- Apply via `data-theme="light"` or `data-theme="dark"` on `<body>`.

**CSS requirements:**
- Simple, clean, enterprise style. No heavy animations. No blur effects.
- Cards with subtle border + light shadow. Rounded corners (8px radius).
- Status badges: pill-shaped with tinted backgrounds (pass=green tint, fail=red tint, skip=amber tint).
- Responsive: sidebar collapses on mobile (<900px), content padding reduces.
- Sticky top bar and sticky table headers.

**JS requirements:**
- All inline in one `<script>` block at the end of the HTML.
- Store JSON embedded as `<script id="reportData" type="application/json">{...}</script>`.
- Use `JSON.parse(document.getElementById('reportData').textContent)` to load.
- Build a flat `allTests` array once on load: each entry has `title, status, duration, startedAt, errorMessage, stackTrace, projectName, retries, filePath, testFile, pageKey, site, product, module, page`.
- Build a `pages` map keyed by `site/product/module/page` with aggregated pass/fail/skip/lastRun.
- Use **event delegation** for nav clicks (data attributes), NOT inline `onclick` (which causes quote-escaping issues in template strings).
- Pagination at 50 rows per page.

**Event delegation pattern (avoid inline onclick):**
```js
// Nav items use data attributes:
// <div class="nav-item" data-nav="page" data-key="DevIntranetSite/BoldProducts/BoldBI/Tenants">...</div>
nav.querySelectorAll('[data-nav="page"]').forEach(function(el){
  el.addEventListener('click', function(){ location.hash = '#/page/' + encodeURIComponent(el.getAttribute('data-key')); });
});
// Group toggles use:
// <div class="nav-group-label" data-toggle="group">...</div>
nav.querySelectorAll('[data-toggle="group"]').forEach(function(el){
  el.addEventListener('click', function(){ el.nextElementSibling.classList.toggle('collapsed'); });
});
```

---

### 4. RegenerateMaster.ts — Standalone Rebuild

```
node npx tsx Reports/MasterReportGenerator/RegenerateMaster.ts
```
- Loads `master-report.json`.
- Calls `pruneMissingFiles()` to clean up.
- Regenerates `index.html` without running any tests.

---

### 5. MigrateToMaster.ts — One-Time Migration (optional)

```
npx tsx Reports/MasterReportGenerator/MigrateToMaster.ts
```
- Reads legacy `Reports/GeneratedReports/HTML/<Module>/execution-report.json` files (if any exist from a previous reporter).
- Resolves the actual spec file path on disk by:
  1. Parsing the absolute path from the legacy test's `stackTrace` field (regex for file paths ending in `.spec.ts`).
  2. If not found, parsing the spec file basename from `testId` (format: `SpecName.spec.ts::Title::line`) and looking it up in a pre-built index of all spec files under `tests/`.
  3. If not found, skip that test (it will not be imported).
- Merges into the new master store.
- Runs `pruneMissingFiles()` after merge.

---

### 6. package.json scripts to add

```json
"report:migrate": "npx tsx Reports/MasterReportGenerator/MigrateToMaster.ts",
"report:master": "npx tsx Reports/MasterReportGenerator/RegenerateMaster.ts",
"report:master:open": "start Reports/GeneratedReports/Master/index.html"
```

---

### 7. playwright.config.ts reporter array

```typescript
reporter: [
  ['list'],
  // ... other reporters if any (e.g. ExcelReporter) ...
  [path.resolve(ROOT, 'Reports', 'MasterReportGenerator', 'MasterReporter.ts')]
],
```

---

### 8. Report Update Algorithm (recap)

```
Every Playwright run:
  1. MasterReporter.onTestEnd() collects each test's result + absolute file path.
  2. MasterReporter.onEnd():
     a. load existing master-report.json (or create empty)
     b. pruneMissingFiles()  → remove entries for spec files deleted from project
     c. mergeRun(incoming)   → group by filePath → REPLACE each executed file's tests
                              → refresh lastRunAt for executed files
                              → files NOT executed this run: UNTOUCHD (history preserved)
     d. saveStore()
     e. generateMasterDashboard() → write index.html
```

**Guarantees:**
- Running `PaginationValidation.spec.ts` → updates ONLY that file. Other tests keep their history.
- Running all Tenants tests → updates only Tenants files. Users/Reports stay intact.
- A deleted spec file → automatically removed from report.
- A test merely not run this time → KEPT (only deleted files are pruned).
- Historical last-run dates for every test case are preserved.

---

### 9. Known Pitfalls to Avoid

1. **Inline `onclick` in template strings break** — single quotes inside single-quoted JS strings inside TS template literals get mangled. Use `data-*` attributes + `addEventListener` (event delegation) instead.

2. **Escaping regex in template literals** — `\/` in a TS template literal collapses to `/`. Use `\\/` to preserve a literal backslash in regex output. Same for `\\n` in CSV regex `/[",\\n]/`.

3. **Search bar loses focus** — never call a function that replaces the search input's parent HTML on every keystroke. Split into shell-build + table-only-render.

4. **Report JSON `<` character** — escape `<` as `\\u003c` in the JSON when embedding in HTML: `JSON.stringify(store).replace(/</g, '\\u003c')`.

5. **`export = Class` not `export default`** — Playwright loads reporters via `require.resolve`, so use `export = MasterReporter` for the reporter class.

6. **Canonical file path must include `specs/`** — the store key must match the file on disk exactly (with the `specs/` folder) so `fs.existsSync()` in `pruneMissingFiles()` works. Do NOT strip `specs/` from `filePath` even though you strip it from hierarchy `segments`.

---PROMPT END---

---

## Quick Reference

### Files and their roles

| File | Role |
|---|---|
| `Reports/MasterReportGenerator/MasterDataStore.ts` | JSON store: load, save, hierarchy derivation, merge, prune |
| `Reports/MasterReportGenerator/MasterReporter.ts` | Playwright reporter: collects results, updates store, regenerates HTML |
| `Reports/MasterReportGenerator/MasterTemplateEngine.ts` | Builds the single `index.html` (CSS + JS inline, no external libs) |
| `Reports/MasterReportGenerator/RegenerateMaster.ts` | Rebuilds HTML from store without tests |
| `Reports/MasterReportGenerator/MigrateToMaster.ts` | One-time import from legacy report folders |
| `Reports/GeneratedReports/Master/master-report.json` | The single source of truth (JSON store) |
| `Reports/GeneratedReports/Master/index.html` | The single dashboard output |

### Commands

```bash
# Run any test (master report auto-updates):
npx playwright test tests/Intranet/DevIntranetSite/BoldProducts/BoldBI/Tenants/specs/PaginationValidation.spec.ts --project=Edge

# Regenerate dashboard without tests:
npm run report:master

# Open dashboard:
npm run report:master:open

# One-time migration from old report folders:
npm run report:migrate
```

### Key architectural decisions

| Decision | Choice | Reason |
|---|---|---|
| Storage format | Single JSON file | Simple, no DB needed, fast for 6000+ tests |
| Store key | Spec file relative path | Uniquely identifies each test file for merge-in-place |
| Test ID | `filePath + title` | Prevents duplicates across runs |
| Charting | Inline SVG donut | No library dependency, ~200 bytes vs Chart.js ~200KB |
| Routing | Hash-based (`#/page/<key>`) | Works on `file://` protocol, no server needed |
| Theme | CSS variables + `data-theme` | Clean, fast switch, no JS framework |
| Pagination | 50 rows/page | Keeps DOM light for 6000+ tests |
| Focus retention | Split shell-render from table-render | Search input never destroyed while typing |