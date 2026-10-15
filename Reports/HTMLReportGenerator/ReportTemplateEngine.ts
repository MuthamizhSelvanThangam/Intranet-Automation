/**
 * ============================================================================
 * Report Template Engine
 * ----------------------------------------------------------------------------
 * Generates all static HTML/CSS/JS files for the enterprise report from the
 * ExecutionReport JSON.  Produces:
 *   - index.html
 *   - execution-report.html
 *   - failed-testcases.html
 *   - automation-coverage.html
 *   - metrics-dashboard.html
 *   - pages/<Page>.html
 *   - assets/styles.css
 *   - assets/charts.js
 *   - assets/navigation.js
 *   - assets/search.js
 *   - assets/filters.js
 *   - assets/report-data.js   (window.__REPORT_DATA__)
 * ============================================================================
 */
import * as fs from 'fs';
import * as path from 'path';
import { ExecutionReport, ExecutionMeta, PageAggregate, TestRecord, ModuleAggregate } from './Models/ReportModels';
import { sanitizeFileName, pageToFileName, safeDiv, formatDuration, logsToHtml, logsToText, buildFullReport } from './Models/ReportUtils';

export interface TemplateContext {
  reportDir: string;
  assetsDir: string;
  pagesDir: string;
  screenshotsDir: string;
  videosDir: string;
  tracesDir: string;
}

// ---------------------------------------------------------------------------
// Public entry point
// ---------------------------------------------------------------------------

export function generateAllHtml(report: ExecutionReport, ctx: TemplateContext): void {
  ensureDir(ctx.assetsDir);
  ensureDir(ctx.pagesDir);
  ensureDir(ctx.screenshotsDir);
  ensureDir(ctx.videosDir);
  ensureDir(ctx.tracesDir);

  // Persist the report JSON again for the dashboard (relative path)
  const jsonForBrowser = path.join(ctx.assetsDir, 'report-data.js');
  fs.writeFileSync(
    jsonForBrowser,
    `window.__REPORT_DATA__ = ${JSON.stringify(report)};\n`,
    'utf-8'
  );

  // CSS
  fs.writeFileSync(path.join(ctx.assetsDir, 'styles.css'), buildStylesCss(), 'utf-8');

  // JS - shared
  fs.writeFileSync(path.join(ctx.assetsDir, 'charts.js'), buildChartsJs(), 'utf-8');
  fs.writeFileSync(path.join(ctx.assetsDir, 'navigation.js'), buildNavigationJs(), 'utf-8');
  fs.writeFileSync(path.join(ctx.assetsDir, 'search.js'), buildSearchJs(), 'utf-8');
  fs.writeFileSync(path.join(ctx.assetsDir, 'filters.js'), buildFiltersJs(), 'utf-8');

  // Dashboard (index)
  fs.writeFileSync(path.join(ctx.reportDir, 'index.html'), buildIndexHtml(report), 'utf-8');

  // Execution report
  fs.writeFileSync(path.join(ctx.reportDir, 'execution-report.html'), buildExecutionReportHtml(report), 'utf-8');

  // Failed test cases
  fs.writeFileSync(path.join(ctx.reportDir, 'failed-testcases.html'), buildFailedTestCasesHtml(report), 'utf-8');

  // Automation coverage
  fs.writeFileSync(path.join(ctx.reportDir, 'automation-coverage.html'), buildCoverageHtml(report), 'utf-8');

  // Metrics dashboard
  fs.writeFileSync(path.join(ctx.reportDir, 'metrics-dashboard.html'), buildMetricsHtml(report), 'utf-8');

  // Page-level reports
  for (const page of report.pages) {
    const file = pageToFileName(page.page);
    fs.writeFileSync(path.join(ctx.pagesDir, file), buildPageHtml(report, page), 'utf-8');
  }

  // LinkValidation page (one per report; renders all columns)
  fs.writeFileSync(
    path.join(ctx.pagesDir, 'LinkValidation.html'),
    buildLinkValidationHtml(report),
    'utf-8'
  );
}

// ---------------------------------------------------------------------------
// Public entry point: Combined dashboard
// ---------------------------------------------------------------------------

/**
 * Input for the Combined dashboard.
 *
 * `modules` is the list of per-module `ExecutionReport` objects that should
 * be aggregated into one unified view.  Only modules whose report folders
 * currently exist on disk are passed in (see `ModuleRegistry.listAvailableModules`),
 * so a manually-deleted module folder simply disappears from the dashboard.
 */
export interface CombinedContext {
  /** Absolute path of the Combined output folder. */
  reportDir: string;
  /** Per-module reports to merge. */
  modules: { module: string; report: ExecutionReport }[];
}

/**
 * Build the Combined dashboard.
 *
 * Produces:
 *   - `<reportDir>/index.html`            : unified dashboard with KPIs
 *                                            across every module + a module
 *                                            selector table that links to
 *                                            each module's own report.
 *   - `<reportDir>/execution-report.json` : the merged ExecutionReport JSON
 *                                            (single source of truth for the
 *                                            Combined view).
 *   - `<reportDir>/assets/`                : shared CSS/JS so the Combined
 *                                            page is self-contained.
 *
 * The Combined view never deletes or overwrites a module's own report
 * folder — it only reads each module's `execution-report.json` and emits
 * its own (separate) files under `Combined/`.
 */
export function generateCombinedHtml(ctx: CombinedContext): void {
  ensureDir(ctx.reportDir);
  const assetsDir = path.join(ctx.reportDir, 'assets');
  ensureDir(assetsDir);

  // Merge every module's tests into one combined ExecutionReport so the
  // dashboard can render unified KPIs/charts.  `buildFullReport` recomputes
  // summary/pages/modules/distributions from the union of tests.
  const mergedReport = mergeModuleReports(ctx.modules);

  // Persist the combined JSON for the dashboard (browser-side data source).
  fs.writeFileSync(
    path.join(assetsDir, 'report-data.js'),
    `window.__REPORT_DATA__ = ${JSON.stringify(mergedReport)};\n`,
    'utf-8'
  );

  // Reuse the shared CSS/JS so the Combined page looks identical to a
  // per-module page.
  fs.writeFileSync(path.join(assetsDir, 'styles.css'), buildStylesCss(), 'utf-8');
  fs.writeFileSync(path.join(assetsDir, 'charts.js'), buildChartsJs(), 'utf-8');
  fs.writeFileSync(path.join(assetsDir, 'navigation.js'), buildNavigationJs(), 'utf-8');
  fs.writeFileSync(path.join(assetsDir, 'search.js'), buildSearchJs(), 'utf-8');
  fs.writeFileSync(path.join(assetsDir, 'filters.js'), buildFiltersJs(), 'utf-8');

  // Combined dashboard with a module selector table.
  fs.writeFileSync(
    path.join(ctx.reportDir, 'index.html'),
    buildCombinedIndexHtml(mergedReport, ctx.modules),
    'utf-8'
  );

  // Persist the merged JSON on disk as well (single source of truth).
  fs.writeFileSync(
    path.join(ctx.reportDir, 'execution-report.json'),
    JSON.stringify(mergedReport, null, 2),
    'utf-8'
  );
}

/**
 * Merge a list of per-module `ExecutionReport` objects into one combined
 * report.  The merge is additive:
 *   - `tests` arrays are concatenated (each test keeps its `moduleName`).
 *   - `summary` / `pages` / `modules` / distributions are rebuilt from the
 *     union of tests via `buildFullReport`.
 *   - `meta` is taken from the most recent run (latest `startedAt`).
 */
function mergeModuleReports(
  modules: { module: string; report: ExecutionReport }[]
): ExecutionReport {
  const allTests: TestRecord[] = [];
  let latestMeta: ExecutionMeta | undefined;

  for (const { module, report } of modules) {
    for (const t of (report.tests || [])) {
      // Preserve the run's module name; fall back to the folder name for
      // legacy reports that predate the `moduleName` field.
      if (!t.moduleName) (t as any).moduleName = module;
      allTests.push(t);
    }
    if (!latestMeta || (report.meta?.startedAt || '') > (latestMeta.startedAt || '')) {
      latestMeta = report.meta;
    }
  }

  const meta: ExecutionMeta = latestMeta || {
    executionId: 'COMBINED',
    executionDate: formatDate(new Date()),
    executionTime: formatTime(new Date()),
    environment: process.env.REPORT_ENV || 'UAT',
    application: process.env.REPORT_APP || 'Intranet',
    executionType: 'Combined',
    framework: 'Playwright + TypeScript',
    startedAt: new Date().toISOString(),
    durationMs: 0,
    durationFormatted: '00:00:00'
  };

  // `buildFullReport` recomputes every aggregate from the union of tests.
  return buildFullReport(allTests as TestRecord[], meta);
}

function formatDate(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}-${pad(d.getMonth() + 1)}-${d.getFullYear()}`;
}

function formatTime(d: Date): string {
  let h = d.getHours();
  const m = String(d.getMinutes()).padStart(2, '0');
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${h}:${m} ${ampm}`;
}

/**
 * Build the Combined dashboard HTML.
 *
 * Layout:
 *   1. Unified KPI tiles (totals across every module).
 *   2. Module selector table — one row per available module, with a link to
 *      that module's own `index.html` and quick stats (total / passed /
 *      failed / last run).  Manually-deleted modules simply do not appear.
 *   3. Unified charts (pass/fail, module-wise, trend).
 */
function buildCombinedIndexHtml(
  report: ExecutionReport,
  modules: { module: string; report: ExecutionReport }[]
): string {
  const s = report.summary;

  const tiles = `
  <section class="kpi-grid">
    ${kpi('Modules', modules.length, '🧩', 'info')}
    ${kpi('Total Test Cases', s.total, '📦', 'info')}
    ${kpi('Passed', s.passed, '✅', 'pass')}
    ${kpi('Failed', s.failed, '❌', 'fail')}
    ${kpi('Skipped', s.skipped, '⏭️', 'skip')}
    ${kpi('Pass %', s.passPct + '%', '🎯', s.passPct >= 80 ? 'pass' : 'fail')}
    ${kpi('Pages Covered', s.pagesCovered, '📄', 'info')}
    ${kpi('Execution Duration', s.durationFormatted, '⏱️', 'info')}
  </section>`;

  // Module selector table — one row per available module report.
  const moduleRows = modules.map(({ module, report: r }) => {
    const rs = r.summary;
    const passPct = rs.total ? Math.round((rs.passed / rs.total) * 1000) / 10 : 0;
    const tone = rs.failed > 0 ? 'fail' : 'pass';
    const lastRun = r.meta?.startedAt
      ? new Date(r.meta.startedAt).toLocaleString()
      : '-';
    return `
    <tr>
      <td><a class="module-link" href="../${esc(module)}/index.html">${esc(module)}</a></td>
      <td>${rs.total}</td>
      <td><span class="badge badge-pass">${rs.passed}</span></td>
      <td><span class="badge badge-fail">${rs.failed}</span></td>
      <td><span class="badge badge-skip">${rs.skipped}</span></td>
      <td><span class="badge badge-${tone}">${passPct}%</span></td>
      <td>${esc(lastRun)}</td>
    </tr>`;
  }).join('');

  const moduleTable = `
  <div class="card table-card">
    <h3>Module Reports</h3>
    <p class="combined-hint">Click a module to open its detailed report. Folders that no longer exist on disk are hidden automatically.</p>
    <table class="data-table" id="moduleTable">
      <thead>
        <tr>
          <th>Module</th>
          <th>Total</th>
          <th>Passed</th>
          <th>Failed</th>
          <th>Skipped</th>
          <th>Pass %</th>
          <th>Last Run</th>
        </tr>
      </thead>
      <tbody>${moduleRows || `<tr><td colspan="7" class="empty">No module reports available. Run a module with <code>MODULE=&lt;Name&gt; npx playwright test ...</code> to populate this dashboard.</td></tr>`}</tbody>
    </table>
  </div>`;

  const charts = `
  <section class="chart-grid">
    <div class="card chart-card"><h3>Pass vs Fail Distribution</h3><canvas id="chartPassFail"></canvas></div>
    <div class="card chart-card"><h3>Module Wise Execution</h3><canvas id="chartModule"></canvas></div>
    <div class="card chart-card span-2"><h3>Execution Trend</h3><canvas id="chartTrend"></canvas></div>
  </section>`;

  const content = `${tiles}${moduleTable}${charts}`;

  return buildPageShell({
    title: 'Combined Dashboard',
    active: 'dashboard',
    report,
    breadcrumb: [{ label: 'Combined Dashboard' }],
    content,
    basePath: '',
    extraScripts: `<script>window.addEventListener('DOMContentLoaded', function(){ ReportApp.initDashboard(); });</script>`
  });
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function ensureDir(p: string) {
  if (!fs.existsSync(p)) fs.mkdirSync(p, { recursive: true });
}

function esc(s: any): string {
  if (s === null || s === undefined) return '';
  return String(s).replace(/[&<>"']/g, ch =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' } as any)[ch]);
}

function statusBadge(status: string): string {
  const cls =
    status === 'Pass' ? 'badge-pass' :
    status === 'Failed' ? 'badge-fail' :
    status === 'Skipped' ? 'badge-skip' :
    'badge-info';
  return `<span class="badge ${cls}">${esc(status)}</span>`;
}

function pageSlug(p: string): string {
  return sanitizeFileName(p);
}

// ---------------------------------------------------------------------------
// Layout primitives
// ---------------------------------------------------------------------------

function buildSidebar(active: string, report: ExecutionReport, basePath: string = ''): string {
  const groups = groupPagesByHierarchy(report.pages);

  let html = `
  <aside class="sidebar" id="sidebar">
    <div class="sidebar-brand">
      <div class="brand-mark">IA</div>
      <div class="brand-text">
        <div class="brand-title">Intranet</div>
        <div class="brand-subtitle">Automation Report</div>
      </div>
    </div>
    <nav class="side-nav">
      <a href="${basePath}index.html" class="nav-item ${active === 'dashboard' ? 'active' : ''}">
        <span class="nav-icon">📊</span><span>Dashboard</span>
      </a>
      <a href="${basePath}execution-report.html" class="nav-item ${active === 'execution' ? 'active' : ''}">
        <span class="nav-icon">📋</span><span>Execution Report</span>
      </a>
      <a href="${basePath}failed-testcases.html" class="nav-item ${active === 'failed' ? 'active' : ''}">
        <span class="nav-icon">❌</span><span>Failed Test Cases</span>
      </a>
      <a href="${basePath}automation-coverage.html" class="nav-item ${active === 'coverage' ? 'active' : ''}">
        <span class="nav-icon">📈</span><span>Automation Coverage</span>
      </a>
      <a href="${basePath}metrics-dashboard.html" class="nav-item ${active === 'metrics' ? 'active' : ''}">
        <span class="nav-icon">🧮</span><span>Metrics Dashboard</span>
      </a>
      <div class="nav-section">Pages</div>
      <div class="nav-tree">
  `;

  for (const g of groups) {
    html += `<div class="tree-group">
      <div class="tree-label" data-toggle="group">${esc(g.pageType)} <span class="caret">▾</span></div>
      <div class="tree-children open">`;
    for (const sub of g.subPageTypes) {
      html += `<div class="tree-sub">
        <div class="tree-label-sub" data-toggle="sub">${esc(sub.name)} <span class="caret">▾</span></div>
        <div class="tree-children open">`;
      for (const p of sub.pages) {
        const file = pageToFileName(p.page);
        html += `<a class="tree-leaf" href="${basePath}pages/${file}">${esc(p.page)}</a>`;
        // Always show a LinkValidation sub-leaf under every Page so the
        // table is reachable even if the report run did not produce rows.
        html += `<a class="tree-leaf tree-leaf-sub" href="${basePath}pages/LinkValidation.html?page=${encodeURIComponent(p.page)}">↳ LinkValidation</a>`;
      }
      html += `</div></div>`;
    }
    html += `</div></div>`;
  }

  html += `
      </div>
    </nav>
    <div class="sidebar-footer">
      <div>v1.0.0 · ${esc(report.meta.framework)}</div>
    </div>
  </aside>`;
  return html;
}

interface Group { pageType: string; subPageTypes: { name: string; pages: PageAggregate[] }[]; }
function groupPagesByHierarchy(pages: PageAggregate[]): Group[] {
  const map = new Map<string, Map<string, PageAggregate[]>>();
  for (const p of pages) {
    if (!map.has(p.pageType)) map.set(p.pageType, new Map());
    const sub = map.get(p.pageType)!;
    if (!sub.has(p.subPageType)) sub.set(p.subPageType, []);
    sub.get(p.subPageType)!.push(p);
  }
  const out: Group[] = [];
  for (const [pageType, subs] of map.entries()) {
    out.push({
      pageType,
      subPageTypes: Array.from(subs.entries()).map(([name, pgs]) => ({ name, pages: pgs }))
    });
  }
  return out.sort((a, b) => a.pageType.localeCompare(b.pageType));
}

function buildHeader(report: ExecutionReport, breadcrumb: { label: string; href?: string }[]): string {
  const m = report.meta;
  const items = breadcrumb.map((b, idx) => {
    const isLast = idx === breadcrumb.length - 1;
    return isLast
      ? `<li class="breadcrumb-item active">${esc(b.label)}</li>`
      : `<li class="breadcrumb-item"><a href="${esc(b.href || '#')}">${esc(b.label)}</a></li>`;
  }).join('');

  return `
  <header class="app-header">
    <div class="app-header-inner">
      <div class="app-title-block">
        <h1 class="app-title">INTRANET AUTOMATION EXECUTION REPORT</h1>
        <ul class="breadcrumb">${items}</ul>
      </div>
      <div class="app-meta">
        <div class="meta-pill"><span class="meta-k">Execution Date</span><span class="meta-v">${esc(m.executionDate)}</span></div>
        <div class="meta-pill"><span class="meta-k">Execution Time</span><span class="meta-v">${esc(m.executionTime)}</span></div>
        <div class="meta-pill"><span class="meta-k">Environment</span><span class="meta-v">${esc(m.environment)}</span></div>
        <div class="meta-pill"><span class="meta-k">Application</span><span class="meta-v">${esc(m.application)}</span></div>
        <div class="meta-pill"><span class="meta-k">Execution Type</span><span class="meta-v">${esc(m.executionType)}</span></div>
        <div class="meta-pill"><span class="meta-k">Framework</span><span class="meta-v">${esc(m.framework)}</span></div>
      </div>
    </div>
  </header>`;
}

function buildFilterBar(): string {
  return `
  <section class="filter-bar" id="filterBar">
    <div class="filter-group">
      <label>Category</label>
      <select id="fCategory"><option value="">All</option></select>
    </div>
    <div class="filter-group">
      <label>Page Type</label>
      <select id="fPageType"><option value="">All</option></select>
    </div>
    <div class="filter-group">
      <label>Sub Page Type</label>
      <select id="fSubPageType"><option value="">All</option></select>
    </div>
    <div class="filter-group">
      <label>Page</label>
      <select id="fPage"><option value="">All</option></select>
    </div>
    <div class="filter-group">
      <label>Module</label>
      <select id="fModule"><option value="">All</option></select>
    </div>
    <div class="filter-group">
      <label>Status</label>
      <select id="fStatus">
        <option value="">All</option>
        <option value="Pass">Pass</option>
        <option value="Failed">Failed</option>
        <option value="Skipped">Skipped</option>
      </select>
    </div>
    <div class="filter-group">
      <label>Execution Date</label>
      <input type="date" id="fDate" />
    </div>
    <div class="filter-group filter-search">
      <label>Search</label>
      <input type="text" id="fSearch" placeholder="Search test case, module, page, logs..." />
    </div>
    <div class="filter-actions">
      <button class="btn btn-secondary" id="btnResetFilters">Reset</button>
    </div>
  </section>`;
}

function buildPageShell(opts: {
  title: string;
  active: string;
  report: ExecutionReport;
  breadcrumb: { label: string; href?: string }[];
  content: string;
  withFilters?: boolean;
  extraScripts?: string;
  basePath?: string;     // for sub-folder pages
}): string {
  const base = opts.basePath || '';
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${esc(opts.title)} · ${esc(opts.report.meta.application)}</title>
<link rel="stylesheet" href="${base}assets/styles.css" />
</head>
<body>
  <div class="app-shell">
    ${buildSidebar(opts.active, opts.report, base)}
    <div class="app-main">
      ${buildHeader(opts.report, opts.breadcrumb)}
      <main class="app-content">
        ${opts.withFilters ? buildFilterBar() : ''}
        ${opts.content}
      </main>
      <footer class="app-footer">
        <span>Generated on ${esc(new Date().toLocaleString())}</span>
        <span>Enterprise HTML Reporting Framework</span>
      </footer>
    </div>
  </div>
  <script src="${base}assets/report-data.js"></script>
  <script src="${base}assets/navigation.js"></script>
  <script src="${base}assets/filters.js"></script>
  <script src="${base}assets/search.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js"></script>
  <script src="${base}assets/charts.js"></script>
  ${opts.extraScripts || ''}
</body>
</html>`;
}

// ---------------------------------------------------------------------------
// PAGE: Dashboard (index.html)
// ---------------------------------------------------------------------------

function buildIndexHtml(report: ExecutionReport): string {
  const s = report.summary;

  const tiles = `
  <section class="kpi-grid">
    ${kpi('Total Test Cases', s.total, '📦', 'info')}
    ${kpi('Passed', s.passed, '✅', 'pass')}
    ${kpi('Failed', s.failed, '❌', 'fail')}
    ${kpi('Skipped', s.skipped, '⏭️', 'skip')}
    ${kpi('Pass %', s.passPct + '%', '🎯', 'pass')}
    ${kpi('Fail %', s.failPct + '%', '🚨', 'fail')}
    ${kpi('Execution Duration', s.durationFormatted, '⏱️', 'info')}
    ${kpi('Pages Covered', s.pagesCovered, '📄', 'info')}
    ${kpi('Modules Covered', s.modulesCovered, '🧩', 'info')}
    ${kpi('Logs Captured', s.totalLogs, '📜', 'info')}
  </section>`;

  const charts = `
  <section class="chart-grid">
    <div class="card chart-card"><h3>Pass vs Fail Distribution</h3><canvas id="chartPassFail"></canvas></div>
    <div class="card chart-card"><h3>Category Distribution</h3><canvas id="chartCategory"></canvas></div>
    <div class="card chart-card span-2"><h3>Module Wise Execution</h3><canvas id="chartModule"></canvas></div>
    <div class="card chart-card"><h3>Page Wise Execution</h3><canvas id="chartPage"></canvas></div>
    <div class="card chart-card"><h3>Failure Analysis</h3><canvas id="chartFailure"></canvas></div>
    <div class="card chart-card span-2"><h3>Execution Trend</h3><canvas id="chartTrend"></canvas></div>
  </section>`;

  const content = `
    ${tiles}
    ${charts}
  `;

  return buildPageShell({
    title: 'Dashboard',
    active: 'dashboard',
    report,
    breadcrumb: [{ label: 'Dashboard' }],
    content,
    extraScripts: `<script>window.addEventListener('DOMContentLoaded', function(){ ReportApp.initDashboard(); });</script>`
  });
}

function kpi(label: string, value: string | number, icon: string, tone: 'pass'|'fail'|'skip'|'info'): string {
  return `<div class="kpi-card kpi-${tone}">
    <div class="kpi-icon">${icon}</div>
    <div class="kpi-body">
      <div class="kpi-label">${esc(label)}</div>
      <div class="kpi-value">${esc(value)}</div>
    </div>
  </div>`;
}

// ---------------------------------------------------------------------------
// PAGE: Execution Report
// ---------------------------------------------------------------------------

function buildExecutionReportHtml(report: ExecutionReport): string {
  const content = `
  <div class="page-actions">
    <button class="btn btn-primary" id="btnExportExcel">⬇ Export Excel</button>
    <button class="btn btn-primary" id="btnExportPdf">⬇ Export PDF</button>
  </div>
  <div class="card table-card">
    <table class="data-table" id="execTable">
      <thead>
        <tr>
          <th>Category</th>
          <th>Page Type</th>
          <th>Sub Page Type</th>
          <th>Page</th>
          <th>Module</th>
          <th>Test Case</th>
          <th>Status</th>
          <th>Duration(ms)</th>
          <th>Logs</th>
        </tr>
      </thead>
      <tbody></tbody>
    </table>
    <div class="table-footer">
      <div class="table-info" id="tableInfo"></div>
      <div class="pager" id="pager"></div>
    </div>
  </div>`;

  return buildPageShell({
    title: 'Execution Report',
    active: 'execution',
    report,
    breadcrumb: [{ label: 'Dashboard', href: 'index.html' }, { label: 'Execution Report' }],
    content,
    withFilters: true,
    extraScripts: `<script>window.addEventListener('DOMContentLoaded', function(){ ReportApp.initExecutionReport(); });</script>`
  });
}

// ---------------------------------------------------------------------------
// PAGE: Failed Test Cases
// ---------------------------------------------------------------------------

function buildFailedTestCasesHtml(report: ExecutionReport): string {
  const content = `
  <div class="page-actions">
    <button class="btn btn-primary" id="btnExportExcel">⬇ Export Excel</button>
    <button class="btn btn-primary" id="btnExportPdf">⬇ Export PDF</button>
  </div>
  <div class="card">
    <h3>Failure Analytics</h3>
    <canvas id="chartFailureAnalytics" style="max-height:280px;"></canvas>
  </div>
  <div class="card table-card">
    <table class="data-table" id="failedTable">
      <thead>
        <tr>
          <th>Category</th>
          <th>Page Type</th>
          <th>Sub Page Type</th>
          <th>Page</th>
          <th>Module</th>
          <th>Test Case</th>
          <th>Failure Reason</th>
          <th>Logs</th>
          <th>Artifacts</th>
        </tr>
      </thead>
      <tbody></tbody>
    </table>
    <div class="table-footer">
      <div class="table-info" id="tableInfo"></div>
      <div class="pager" id="pager"></div>
    </div>
  </div>`;

  return buildPageShell({
    title: 'Failed Test Cases',
    active: 'failed',
    report,
    breadcrumb: [{ label: 'Dashboard', href: 'index.html' }, { label: 'Failed Test Cases' }],
    content,
    withFilters: true,
    extraScripts: `<script>window.addEventListener('DOMContentLoaded', function(){ ReportApp.initFailedReport(); });</script>`
  });
}

// ---------------------------------------------------------------------------
// PAGE: Automation Coverage
// ---------------------------------------------------------------------------

function buildCoverageHtml(report: ExecutionReport): string {
  const content = `
  <section class="chart-grid">
    <div class="card chart-card"><h3>Coverage by Category</h3><canvas id="chartCovCategory"></canvas></div>
    <div class="card chart-card"><h3>Coverage by Page Type</h3><canvas id="chartCovPageType"></canvas></div>
    <div class="card chart-card"><h3>Coverage by Page</h3><canvas id="chartCovPage"></canvas></div>
    <div class="card chart-card"><h3>Coverage by Module</h3><canvas id="chartCovModule"></canvas></div>
  </section>
  <div class="card table-card">
    <table class="data-table" id="covTable">
      <thead>
        <tr>
          <th>Category</th>
          <th>Page Type</th>
          <th>Sub Page Type</th>
          <th>Page</th>
          <th>Module</th>
          <th>Automated Test Cases</th>
          <th>Coverage %</th>
        </tr>
      </thead>
      <tbody></tbody>
    </table>
  </div>`;

  return buildPageShell({
    title: 'Automation Coverage',
    active: 'coverage',
    report,
    breadcrumb: [{ label: 'Dashboard', href: 'index.html' }, { label: 'Automation Coverage' }],
    content,
    extraScripts: `<script>window.addEventListener('DOMContentLoaded', function(){ ReportApp.initCoverage(); });</script>`
  });
}

// ---------------------------------------------------------------------------
// PAGE: Metrics Dashboard
// ---------------------------------------------------------------------------

function buildMetricsHtml(report: ExecutionReport): string {
  const s = report.summary;
  const m = report.meta;
  const tiles = `
  <section class="kpi-grid">
    ${kpi('Total Tests', s.total, '📦', 'info')}
    ${kpi('Passed', s.passed, '✅', 'pass')}
    ${kpi('Failed', s.failed, '❌', 'fail')}
    ${kpi('Skipped', s.skipped, '⏭️', 'skip')}
    ${kpi('Pass %', s.passPct + '%', '🎯', 'pass')}
    ${kpi('Fail %', s.failPct + '%', '🚨', 'fail')}
    ${kpi('Modules Covered', s.modulesCovered, '🧩', 'info')}
    ${kpi('Pages Covered', s.pagesCovered, '📄', 'info')}
    ${kpi('Execution Duration', s.durationFormatted, '⏱️', 'info')}
    ${kpi('Execution Date', m.executionDate, '📅', 'info')}
    ${kpi('Execution Time', m.executionTime, '🕒', 'info')}
  </section>`;

  const charts = `
  <section class="chart-grid">
    <div class="card chart-card"><h3>Pass vs Fail</h3><canvas id="chartPassFail"></canvas></div>
    <div class="card chart-card"><h3>Execution Trend</h3><canvas id="chartTrend"></canvas></div>
  </section>`;

  return buildPageShell({
    title: 'Metrics Dashboard',
    active: 'metrics',
    report,
    breadcrumb: [{ label: 'Dashboard', href: 'index.html' }, { label: 'Metrics Dashboard' }],
    content: tiles + charts,
    extraScripts: `<script>window.addEventListener('DOMContentLoaded', function(){ ReportApp.initMetrics(); });</script>`
  });
}

// ---------------------------------------------------------------------------
// PAGE: Page-level report
// ---------------------------------------------------------------------------

function buildPageHtml(report: ExecutionReport, page: PageAggregate): string {
  const passPct = safeDiv(page.passed, page.total);
  const failPct = safeDiv(page.failed, page.total);

  const tiles = `
  <section class="kpi-grid">
    ${kpi('Total Tests', page.total, '📦', 'info')}
    ${kpi('Passed', page.passed, '✅', 'pass')}
    ${kpi('Failed', page.failed, '❌', 'fail')}
    ${kpi('Pass %', passPct + '%', '🎯', 'pass')}
    ${kpi('Fail %', failPct + '%', '🚨', 'fail')}
    ${kpi('Execution Duration', formatDuration(page.durationMs), '⏱️', 'info')}
  </section>`;

  const moduleSummaryRows = page.modules.map(m => `
    <tr>
      <td>${esc(m.module)}</td>
      <td>${esc(m.subModule || '-')}</td>
      <td>${m.total}</td>
      <td><span class="badge badge-pass">${m.passed}</span></td>
      <td><span class="badge badge-fail">${m.failed}</span></td>
      <td><span class="badge badge-skip">${m.skipped}</span></td>
      <td>${safeDiv(m.passed, m.total)}%</td>
    </tr>`).join('');

  const failed = page.tests.filter(t => t.status === 'Failed' || t.status === 'TimedOut' || t.status === 'Interrupted');
  const failedRows = failed.map(t => `
    <tr>
      <td>${esc(t.module)}</td>
      <td>${esc(t.subModule || '-')}</td>
      <td>${esc(t.testCase)}</td>
      <td><pre class="log-pre">${esc((t.errorMessage || '') + '\n' + (t.stackTrace || ''))}</pre></td>
    </tr>`).join('');

  const execRows = page.tests.map(t => `
    <tr>
      <td>${esc(t.category)}</td>
      <td>${esc(t.module)}</td>
      <td>${esc(t.subModule || '-')}</td>
      <td>${esc(t.testCase)}</td>
      <td>${statusBadge(t.status)}</td>
      <td>${t.duration}</td>
      <td><details><summary>Logs (${t.logs.length})</summary><div class="log-block">${logsToHtml(t.logs)}</div></details></td>
    </tr>`).join('');

  const content = `
    ${tiles}
    <div class="card">
      <h3>Module Summary</h3>
      <table class="data-table">
        <thead><tr><th>Module</th><th>Sub Module</th><th>Total</th><th>Passed</th><th>Failed</th><th>Skipped</th><th>Pass %</th></tr></thead>
        <tbody>${moduleSummaryRows || `<tr><td colspan="7" class="empty">No modules</td></tr>`}</tbody>
      </table>
    </div>
    <section class="chart-grid">
      <div class="card chart-card"><h3>Pass vs Fail</h3><canvas id="chartPassFail"></canvas></div>
      <div class="card chart-card"><h3>Module Health</h3><canvas id="chartModuleHealth"></canvas></div>
      <div class="card chart-card"><h3>Failure Analysis</h3><canvas id="chartFailure"></canvas></div>
      <div class="card chart-card"><h3>Coverage</h3><canvas id="chartCoverage"></canvas></div>
    </section>
    <div class="card">
      <h3>Failed Test Cases</h3>
      <table class="data-table">
        <thead><tr><th>Module</th><th>Sub Module</th><th>Test Case</th><th>Logs</th></tr></thead>
        <tbody>${failedRows || `<tr><td colspan="4" class="empty">No failed tests 🎉</td></tr>`}</tbody>
      </table>
    </div>
    <div class="card table-card">
      <div class="page-actions">
        <button class="btn btn-primary" id="btnExportExcel">⬇ Export Excel</button>
        <button class="btn btn-primary" id="btnExportPdf">⬇ Export PDF</button>
      </div>
      <h3>Execution Report</h3>
      <table class="data-table" id="pageExecTable">
        <thead>
          <tr>
            <th>Category</th>
            <th>Module</th>
            <th>Sub Module</th>
            <th>Test Case</th>
            <th>Status</th>
            <th>Duration</th>
            <th>Logs</th>
          </tr>
        </thead>
        <tbody>${execRows}</tbody>
      </table>
      <div class="table-footer">
        <div class="table-info" id="tableInfo"></div>
        <div class="pager" id="pager"></div>
      </div>
    </div>`;

  return buildPageShell({
    title: page.page,
    active: 'dashboard',
    report,
    breadcrumb: [
      { label: 'Dashboard', href: '../index.html' },
      { label: page.pageType, href: '../index.html' },
      { label: page.subPageType, href: '../index.html' },
      { label: page.page }
    ],
    content,
    basePath: '../',
    extraScripts: `<script>
      window.__PAGE_CONTEXT__ = ${JSON.stringify({ page: page.page })};
      window.addEventListener('DOMContentLoaded', function(){ ReportCharts.initPageReport(); });
    </script>`
  });
}

// ---------------------------------------------------------------------------
// PAGE: LinkValidation (per-Page link-status table)
// ---------------------------------------------------------------------------

function buildLinkValidationHtml(report: ExecutionReport): string {
  const lv = report.linkValidation;
  const allRows: { column: string; link: string; statusCode: string | number; category: string; linkType: string; https: string; broken: string; pageType: string }[] = [];
  if (lv && Array.isArray(lv.columns)) {
    for (const col of lv.columns) {
      for (const r of (col.rows || [])) {
        // Support both the new object shape and the legacy array shape
        // (the spec used to write rows as [link, statusCode, category,
        // linkType, https, broken, pageType]).
        const isArrayRow = Array.isArray(r);
        allRows.push({
          column: (r && (r as any).column) || col.name,
          link: isArrayRow ? r[0] : (r as any).link,
          statusCode: isArrayRow ? r[1] : (r as any).statusCode,
          category: isArrayRow ? r[2] : (r as any).category,
          linkType: isArrayRow ? r[3] : (r as any).linkType,
          https: isArrayRow ? r[4] : (r as any).https,
          broken: isArrayRow ? r[5] : (r as any).broken,
          pageType: isArrayRow ? (r[6] || '') : (r as any).pageType
        });
      }
    }
  }

  const total = allRows.length;
  const brokenCount = allRows.filter(r => (r.broken || '').toString().toLowerCase() === 'yes').length;
  const internal = allRows.filter(r => r.linkType === 'Internal').length;
  const external = allRows.filter(r => r.linkType === 'External').length;
  const passPct = total ? safeDiv(total - brokenCount, total) : 0;

  const tiles = `
  <section class="kpi-grid">
    ${kpi('Total Links', total, '🔗', 'info')}
    ${kpi('Broken', brokenCount, '💔', brokenCount > 0 ? 'fail' : 'pass')}
    ${kpi('Healthy', total - brokenCount, '✅', 'pass')}
    ${kpi('Internal', internal, '🏠', 'info')}
    ${kpi('External', external, '🌍', 'info')}
    ${kpi('Health %', passPct + '%', '🎯', passPct >= 90 ? 'pass' : 'fail')}
  </section>`;

  const tableRows = allRows.map(r => `
    <tr>
      <td>${esc(r.column)}</td>
      <td><a href="${esc(r.link)}" target="_blank" rel="noopener">${esc(r.link)}</a></td>
      <td>${esc(String(r.statusCode))}</td>
      <td>${esc(r.category)}</td>
      <td>${esc(r.linkType)}</td>
      <td>${esc(r.https)}</td>
      <td>${esc(r.broken)}</td>
      <td>${esc(r.pageType)}</td>
    </tr>`).join('');

  const table = `
  <div class="card table-card">
    <div class="page-actions">
      <input type="text" id="lvSearch" placeholder="Search by link, page type, column..." style="padding:6px 10px;border:1px solid var(--border);border-radius:6px;min-width:280px;" />
      <button class="btn btn-secondary" id="lvReset">Reset</button>
    </div>
    <table class="data-table" id="lvTable">
      <thead>
        <tr>
          <th>Column</th>
          <th>Link</th>
          <th>Status Code</th>
          <th>Category</th>
          <th>Link Type</th>
          <th>HTTPS</th>
          <th>Broken Link</th>
          <th>Page Type</th>
        </tr>
      </thead>
      <tbody>${tableRows || `<tr><td colspan="8" class="empty">No link data captured. Run the LinkValidation test to populate this report.</td></tr>`}</tbody>
    </table>
    <div class="table-footer">
      <div class="table-info" id="lvInfo"></div>
      <div class="pager" id="lvPager"></div>
    </div>
  </div>`;

  const content = tiles + table;

  return buildPageShell({
    title: 'LinkValidation',
    active: 'dashboard',
    report,
    breadcrumb: [
      { label: 'Dashboard', href: '../index.html' },
      { label: (lv && lv.page) || 'Tenants', href: '../index.html' },
      { label: 'LinkValidation' }
    ],
    content,
    basePath: '../',
    extraScripts: `<script>
      window.addEventListener('DOMContentLoaded', function(){ ReportApp.initLinkValidation(); });
    </script>`
  });
}

// ---------------------------------------------------------------------------
// ASSETS: CSS
// ---------------------------------------------------------------------------

function buildStylesCss(): string {
  return `
/* =================================================================
   Minimal Modern Theme
   - Soft neutrals, subtle accents, generous whitespace
   - Restrained header color used as accent (not dominant)
   ================================================================= */
:root {
  --bg: #F6F8FB;
  --card: #FFFFFF;
  --header-bg: #FFFFFF;
  --header-fg: #0F172A;
  --accent: #FF7A00;          /* orange used only as small accent */
  --accent-soft: #FFF1E5;
  --sidebar-bg: #FFFFFF;
  --sidebar-fg: #475569;
  --sidebar-active-bg: #F1F5F9;
  --sidebar-active-fg: #0F172A;
  --sidebar-hover-bg: #F8FAFC;
  --sidebar-border: #E5E7EB;
  --pass: #16A34A;
  --fail: #DC2626;
  --skip: #D97706;
  --info: #2563EB;
  --text: #0F172A;
  --text-soft: #334155;
  --muted: #64748B;
  --border: #E5E7EB;
  --hover: #F8FAFC;
  --shadow-sm: 0 1px 2px rgba(15, 23, 42, 0.04);
  --shadow: 0 1px 3px rgba(15, 23, 42, 0.06), 0 1px 2px rgba(15, 23, 42, 0.04);
  --shadow-md: 0 4px 12px rgba(15, 23, 42, 0.05);
  --radius-sm: 8px;
  --radius: 10px;
  --radius-lg: 14px;
}

[data-theme="dark"] {
  --bg: #0B1220;
  --card: #111827;
  --header-bg: #0F172A;
  --header-fg: #F1F5F9;
  --sidebar-bg: #0F172A;
  --sidebar-fg: #94A3B8;
  --sidebar-active-bg: #1E293B;
  --sidebar-active-fg: #F8FAFC;
  --sidebar-hover-bg: #1E293B;
  --sidebar-border: #1F2937;
  --text: #F1F5F9;
  --text-soft: #CBD5E1;
  --muted: #94A3B8;
  --border: #1F2937;
  --hover: #1E293B;
  --accent-soft: rgba(255, 122, 0, .12);
}

* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; }
body {
  font-family: 'Inter', 'Segoe UI', system-ui, -apple-system, Roboto, sans-serif;
  background: var(--bg);
  color: var(--text);
  font-size: 14px;
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  letter-spacing: -0.005em;
}
a { color: inherit; text-decoration: none; }
pre { margin: 0; font-family: 'JetBrains Mono', 'Consolas', monospace; font-size: 12px; }
table { width: 100%; border-collapse: collapse; }

/* Layout */
.app-shell { display: flex; min-height: 100vh; }
.sidebar {
  width: 260px; background: var(--sidebar-bg); color: var(--sidebar-fg);
  position: sticky; top: 0; height: 100vh; overflow-y: auto;
  flex-shrink: 0; border-right: 1px solid var(--sidebar-border);
}
.sidebar-brand { display: flex; gap: 12px; padding: 18px 18px; align-items: center; border-bottom: 1px solid var(--sidebar-border); }
.brand-mark {
  background: var(--accent); color: #fff; width: 32px; height: 32px; border-radius: 8px;
  display:flex; align-items:center; justify-content:center; font-weight: 700; font-size: 13px;
  letter-spacing: .02em;
}
.brand-title { font-weight: 600; color: var(--text); font-size: 14px; }
.brand-subtitle { font-size: 11.5px; color: var(--muted); }
.side-nav { padding: 12px 10px 24px; }
.nav-item {
  display: flex; align-items: center; gap: 10px; padding: 8px 12px; border-radius: var(--radius-sm);
  color: var(--sidebar-fg); font-size: 13px; font-weight: 500;
  transition: background .12s ease, color .12s ease; cursor: pointer;
  margin: 1px 0;
}
.nav-item:hover { background: var(--sidebar-hover-bg); color: var(--text); }
.nav-item.active { background: var(--sidebar-active-bg); color: var(--sidebar-active-fg); font-weight: 600; }
.nav-item.active .nav-icon { color: var(--accent); }
.nav-icon { width: 18px; display: inline-block; text-align: center; color: var(--muted); transition: color .12s ease; }
.nav-item:hover .nav-icon { color: var(--text); }
.nav-section { padding: 16px 12px 6px; font-size: 10.5px; text-transform: uppercase; letter-spacing: .08em; color: var(--muted); font-weight: 600; }
.tree-group { margin-bottom: 2px; }
.tree-label, .tree-label-sub {
  display: flex; justify-content: space-between; align-items: center; padding: 6px 10px;
  cursor: pointer; font-weight: 600; font-size: 12.5px; color: var(--text-soft); user-select: none;
  border-radius: 6px; transition: background .12s ease;
}
.tree-label-sub { font-weight: 500; padding-left: 20px; font-size: 12px; color: var(--muted); }
.tree-label:hover, .tree-label-sub:hover { background: var(--sidebar-hover-bg); color: var(--text); }
.tree-children { padding-left: 8px; max-height: 1500px; overflow: hidden; transition: max-height .25s ease; }
.tree-children:not(.open) { max-height: 0; }
.tree-leaf {
  display: block; padding: 5px 12px; font-size: 12.5px; color: var(--sidebar-fg);
  border-left: 2px solid transparent; border-radius: 0 6px 6px 0;
  margin: 1px 0; transition: background .12s ease, color .12s ease, border-color .12s ease;
}
.tree-leaf:hover { background: var(--sidebar-hover-bg); color: var(--text); border-left-color: var(--accent); }
.caret { transition: transform .2s ease; color: var(--muted); font-size: 10px; }
.tree-label:not(.open) .caret, .tree-label-sub:not(.open) .caret { transform: rotate(-90deg); }
.sidebar-footer { padding: 12px 18px; font-size: 11px; color: var(--muted); border-top: 1px solid var(--sidebar-border); }

/* Main area */
.app-main { flex: 1; min-width: 0; display: flex; flex-direction: column; background: var(--bg); }
.app-header {
  background: var(--header-bg); color: var(--header-fg);
  padding: 18px 28px; position: sticky; top: 0; z-index: 20;
  border-bottom: 1px solid var(--border); backdrop-filter: blur(8px);
}
.app-header-inner { display: flex; flex-wrap: wrap; align-items: center; gap: 18px; justify-content: space-between; }
.app-title-block { display: flex; flex-direction: column; gap: 4px; }
.app-title { margin: 0; font-size: 17px; font-weight: 700; letter-spacing: -0.01em; color: var(--text); }
.breadcrumb { list-style: none; display: flex; gap: 6px; padding: 0; margin: 0; font-size: 12px; color: var(--muted); }
.breadcrumb-item + .breadcrumb-item::before { content: '/'; margin-right: 6px; opacity: .5; }
.breadcrumb-item a { color: var(--muted); }
.breadcrumb-item.active { color: var(--text); font-weight: 500; }
.app-meta { display: flex; flex-wrap: wrap; gap: 6px; }
.meta-pill {
  background: var(--bg); padding: 5px 11px; border-radius: 999px; font-size: 11.5px;
  display:flex; gap: 6px; align-items:center; border: 1px solid var(--border);
}
.meta-k { color: var(--muted); }
.meta-v { font-weight: 600; color: var(--text); }

.app-content { padding: 22px 28px; flex: 1; }
.app-footer {
  padding: 14px 28px; font-size: 12px; color: var(--muted);
  border-top: 1px solid var(--border); background: var(--card);
  display:flex; justify-content: space-between; flex-wrap: wrap; gap: 6px;
}

/* Cards */
.card {
  background: var(--card); border: 1px solid var(--border); border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm); padding: 20px; margin-bottom: 18px;
  transition: box-shadow .15s ease;
}
.card:hover { box-shadow: var(--shadow); }
.card h3 { margin: 0 0 14px; font-size: 13px; font-weight: 600; color: var(--text-soft); text-transform: uppercase; letter-spacing: .04em; }
.table-card { padding: 0; overflow: hidden; }

/* KPI */
.kpi-grid {
  display: grid; gap: 12px; margin-bottom: 22px;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
}
.kpi-card {
  background: var(--card); border-radius: var(--radius-lg); padding: 18px 20px;
  border: 1px solid var(--border);
  display: flex; flex-direction: column; gap: 8px;
  box-shadow: var(--shadow-sm);
  transition: transform .15s ease, box-shadow .15s ease;
  position: relative; overflow: hidden;
}
.kpi-card:hover { transform: translateY(-1px); box-shadow: var(--shadow-md); }
.kpi-card::before {
  content: ''; position: absolute; top: 0; left: 0; right: 0; height: 3px;
  background: var(--info);
}
.kpi-pass::before { background: var(--pass); }
.kpi-fail::before { background: var(--fail); }
.kpi-skip::before { background: var(--skip); }
.kpi-info::before { background: var(--info); }
.kpi-icon { font-size: 18px; line-height: 1; }
.kpi-label { font-size: 11.5px; color: var(--muted); text-transform: uppercase; letter-spacing: .04em; font-weight: 600; }
.kpi-value { font-size: 26px; font-weight: 700; color: var(--text); letter-spacing: -0.02em; }

/* Charts */
.chart-grid {
  display: grid; gap: 14px; margin-bottom: 20px;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}
.chart-card { padding: 20px 20px 12px; }
.chart-card.span-2 { grid-column: span 2; }
.chart-card canvas { width: 100% !important; height: 280px !important; }

/* Filters */
.filter-bar {
  display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 10px;
  background: var(--card); border: 1px solid var(--border); border-radius: var(--radius-lg);
  padding: 16px; margin-bottom: 18px; box-shadow: var(--shadow-sm);
}
.filter-group { display: flex; flex-direction: column; gap: 5px; }
.filter-group label { font-size: 11px; text-transform: uppercase; letter-spacing: .04em; color: var(--muted); font-weight: 600; }
.filter-group input, .filter-group select {
  border: 1px solid var(--border); background: var(--card); color: var(--text);
  border-radius: var(--radius-sm); padding: 8px 11px; font-size: 13px; outline: none;
  transition: border-color .12s ease, box-shadow .12s ease;
  font-family: inherit;
}
.filter-group input:focus, .filter-group select:focus { border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-soft); }
.filter-actions { display: flex; align-items: flex-end; }
.btn {
  display: inline-flex; align-items: center; gap: 6px; padding: 8px 14px; border-radius: var(--radius-sm);
  border: 1px solid transparent; cursor: pointer; font-size: 13px; font-weight: 600;
  transition: background .12s ease, color .12s ease, border-color .12s ease;
  font-family: inherit;
}
.btn:hover { background: var(--hover); }
.btn-primary { background: var(--text); color: #fff; border-color: var(--text); }
.btn-primary:hover { background: #1E293B; border-color: #1E293B; }
.btn-secondary { background: var(--card); color: var(--text-soft); border-color: var(--border); }
.btn-secondary:hover { background: var(--hover); color: var(--text); }

.page-actions { display: flex; gap: 8px; justify-content: flex-end; margin-bottom: 14px; }

/* Tables */
.data-table { font-size: 13px; }
.data-table thead th {
  position: sticky; top: 0; z-index: 5;
  background: var(--bg); text-align: left; padding: 12px 16px; font-weight: 600;
  color: var(--muted); border-bottom: 1px solid var(--border); cursor: pointer; user-select: none;
  white-space: nowrap; font-size: 11.5px; text-transform: uppercase; letter-spacing: .03em;
}
[data-theme="dark"] .data-table thead th { background: #0F172A; }
.data-table tbody td {
  padding: 12px 16px; border-bottom: 1px solid var(--border); vertical-align: middle;
  color: var(--text-soft);
}
.data-table tbody tr:last-child td { border-bottom: 0; }
.data-table tbody tr:hover { background: var(--hover); }
.data-table .empty { text-align: center; color: var(--muted); padding: 28px; }
.table-footer { display: flex; justify-content: space-between; align-items: center; padding: 12px 16px; border-top: 1px solid var(--border); background: var(--bg); }
[data-theme="dark"] .table-footer { background: #0F172A; }
.table-info { font-size: 12px; color: var(--muted); }
.pager { display: flex; gap: 4px; flex-wrap: wrap; }
.pager button {
  background: var(--card); border: 1px solid var(--border); padding: 5px 10px; border-radius: 6px;
  cursor: pointer; font-size: 12px; color: var(--text-soft); min-width: 30px;
  transition: background .12s ease, color .12s ease, border-color .12s ease;
}
.pager button:hover:not(:disabled) { background: var(--hover); color: var(--text); }
.pager button.active { background: var(--text); color: #fff; border-color: var(--text); }
.pager button:disabled { opacity: .4; cursor: not-allowed; }

/* Badges */
.badge { display: inline-flex; align-items: center; gap: 4px; padding: 3px 9px; border-radius: 999px; font-size: 11px; font-weight: 600; letter-spacing: .02em; }
.badge-pass { background: rgba(22,163,74,.08); color: #15803D; }
.badge-fail { background: rgba(220,38,38,.08); color: #B91C1C; }
.badge-skip { background: rgba(217,119,6,.08); color: #B45309; }
.badge-info { background: rgba(37,99,235,.08); color: #1D4ED8; }

/* Combined dashboard */
.combined-hint { font-size: 12px; color: var(--muted); margin: 0 0 12px; }
.module-link { font-weight: 600; color: var(--accent); }
.module-link:hover { text-decoration: underline; }

/* Logs */
.log-pre {
  background: #0F172A; color: #E2E8F0; padding: 12px 14px; border-radius: var(--radius-sm);
  max-height: 240px; overflow: auto; white-space: pre-wrap; word-break: break-word;
  font-size: 11.5px; line-height: 1.55;
}
.log-block { background: #0F172A; color: #E2E8F0; padding: 12px 14px; border-radius: var(--radius-sm); max-height: 280px; overflow: auto; }
.log-line { padding: 2px 0; font-family: 'JetBrains Mono', 'Consolas', monospace; font-size: 12px; }
.log-level { color: #38BDF8; font-weight: 700; margin-right: 8px; font-size: 10.5px; letter-spacing: .04em; }
.log-stderr .log-level { color: #F87171; }
.log-warn .log-level { color: #FBBF24; }
.log-error .log-level { color: #F87171; }
.log-empty { color: var(--muted); font-style: italic; }
details > summary { cursor: pointer; color: var(--info); font-size: 12px; font-weight: 500; }

/* Responsive */
@media (max-width: 1024px) {
  .chart-grid { grid-template-columns: 1fr; }
  .chart-card.span-2 { grid-column: span 1; }
}
@media (max-width: 768px) {
  .sidebar { position: fixed; left: -260px; transition: left .25s ease; z-index: 30; }
  .sidebar.open { left: 0; }
  .app-meta { width: 100%; }
  .app-title { font-size: 15px; }
  .app-content { padding: 16px; }
}
`;
}

// ---------------------------------------------------------------------------
// ASSETS: charts.js
// ---------------------------------------------------------------------------

function buildChartsJs(): string {
  return `
/* Report Charts */
(function(){
  function get(id){ var el=document.getElementById(id); return el ? el.getContext('2d') : null; }

  function commonOptions(extra){
    return Object.assign({
      responsive: true, maintainAspectRatio: false,
      animation: { duration: 600 },
      plugins: { legend: { position: 'bottom' } }
    }, extra || {});
  }

  function doughnut(labels, data, colors, id){
    var ctx = get(id); if (!ctx) return;
    new Chart(ctx, {
      type: 'doughnut',
      data: { labels: labels, datasets: [{ data: data, backgroundColor: colors, borderWidth: 0 }] },
      options: commonOptions({ cutout: '62%' })
    });
  }
  function pie(labels, data, colors, id){
    var ctx = get(id); if (!ctx) return;
    new Chart(ctx, {
      type: 'pie',
      data: { labels: labels, datasets: [{ data: data, backgroundColor: colors, borderWidth: 0 }] },
      options: commonOptions()
    });
  }
  function stackedBar(labels, datasets, id){
    var ctx = get(id); if (!ctx) return;
    new Chart(ctx, {
      type: 'bar',
      data: { labels: labels, datasets: datasets },
      options: commonOptions({
        plugins: { legend: { position: 'bottom' } },
        scales: { x: { stacked: true }, y: { stacked: true, beginAtZero: true } }
      })
    });
  }
  function bar(labels, data, label, color, id){
    var ctx = get(id); if (!ctx) return;
    new Chart(ctx, {
      type: 'bar',
      data: { labels: labels, datasets: [{ label: label, data: data, backgroundColor: color, borderRadius: 6 }] },
      options: commonOptions({ scales: { y: { beginAtZero: true } } })
    });
  }
  function hbar(labels, data, label, color, id){
    var ctx = get(id); if (!ctx) return;
    new Chart(ctx, {
      type: 'bar',
      data: { labels: labels, datasets: [{ label: label, data: data, backgroundColor: color, borderRadius: 6 }] },
      options: commonOptions({ indexAxis: 'y', scales: { x: { beginAtZero: true } } })
    });
  }
  function line(labels, datasets, id){
    var ctx = get(id); if (!ctx) return;
    new Chart(ctx, {
      type: 'line',
      data: { labels: labels, datasets: datasets },
      options: commonOptions({ scales: { y: { beginAtZero: true } } })
    });
  }

  var colors = {
    pass: '#22C55E', fail: '#EF4444', skip: '#F59E0B', info: '#3B82F6',
    series: ['#22C55E','#EF4444','#F59E0B','#3B82F6','#8B5CF6','#0EA5E9','#F97316','#14B8A6','#84CC16','#EC4899']
  };

  function initDashboard(){
    var R = window.__REPORT_DATA__; if (!R) return;
    var s = R.summary;
    doughnut(['Pass','Fail','Skipped'], [s.passed, s.failed, s.skipped],
      [colors.pass, colors.fail, colors.skip], 'chartPassFail');

    var cat = R.categoryDistribution || [];
    pie(cat.map(c=>c.name), cat.map(c=>c.value), colors.series.slice(0, cat.length), 'chartCategory');

    var mw = R.moduleWiseExecution || [];
    stackedBar(
      mw.map(x=>x.module),
      [
        { label: 'Passed', data: mw.map(x=>x.passed), backgroundColor: colors.pass },
        { label: 'Failed', data: mw.map(x=>x.failed), backgroundColor: colors.fail },
        { label: 'Skipped', data: mw.map(x=>x.skipped), backgroundColor: colors.skip }
      ],
      'chartModule'
    );

    var pw = R.pageWiseExecution || [];
    stackedBar(
      pw.map(x=>x.page),
      [
        { label: 'Passed', data: pw.map(x=>x.passed), backgroundColor: colors.pass },
        { label: 'Failed', data: pw.map(x=>x.failed), backgroundColor: colors.fail },
        { label: 'Skipped', data: pw.map(x=>x.skipped), backgroundColor: colors.skip }
      ],
      'chartPage'
    );

    var fa = R.failureAnalysis || [];
    hbar(fa.map(x=>x.module), fa.map(x=>x.failureCount), 'Failures', colors.fail, 'chartFailure');

    var tr = R.executionTrend || [];
    line(
      tr.map(x=>x.executionDate),
      [
        { label: 'Passed', data: tr.map(x=>x.passed), borderColor: colors.pass, backgroundColor: colors.pass, tension: .3 },
        { label: 'Failed', data: tr.map(x=>x.failed), borderColor: colors.fail, backgroundColor: colors.fail, tension: .3 }
      ],
      'chartTrend'
    );
  }

  function initExecutionReport(){
    ReportApp.renderTestTable('execTable', window.__REPORT_DATA__.tests);
  }

  function initFailedReport(){
    var R = window.__REPORT_DATA__;
    var failed = R.tests.filter(function(t){ return t.status === 'Failed' || t.status === 'TimedOut' || t.status === 'Interrupted'; });

    var modMap = {};
    failed.forEach(function(t){
      var k = (t.module || 'General') + (t.subModule ? ' / ' + t.subModule : '');
      modMap[k] = (modMap[k] || 0) + 1;
    });
    var labels = Object.keys(modMap);
    var data = labels.map(function(k){ return modMap[k]; });
    hbar(labels, data, 'Failures', colors.fail, 'chartFailureAnalytics');

    ReportApp.renderFailedTable('failedTable', failed);
  }

  function initCoverage(){
    var R = window.__REPORT_DATA__; if (!R) return;
    var cov = R.coverage || [];
    // By category
    var byCat = {};
    cov.forEach(function(c){ byCat[c.category] = (byCat[c.category] || 0) + c.automatedTestCases; });
    pie(Object.keys(byCat), Object.values(byCat), colors.series.slice(0, 3), 'chartCovCategory');
    // By page type
    var byPT = {};
    cov.forEach(function(c){ byPT[c.pageType] = (byPT[c.pageType] || 0) + c.automatedTestCases; });
    pie(Object.keys(byPT), Object.values(byPT), colors.series.slice(0, 5), 'chartCovPageType');
    // By page
    var byPg = {};
    cov.forEach(function(c){ byPg[c.page] = (byPg[c.page] || 0) + c.automatedTestCases; });
    bar(Object.keys(byPg), Object.values(byPg), 'Tests', colors.info, 'chartCovPage');
    // By module
    var byMd = {};
    cov.forEach(function(c){ byMd[c.module] = (byMd[c.module] || 0) + c.automatedTestCases; });
    bar(Object.keys(byMd), Object.values(byMd), 'Tests', colors.info, 'chartCovModule');

    ReportApp.renderCoverageTable('covTable', cov);
  }

  function initMetrics(){
    var R = window.__REPORT_DATA__; if (!R) return;
    var s = R.summary;
    doughnut(['Pass','Fail','Skipped'], [s.passed, s.failed, s.skipped],
      [colors.pass, colors.fail, colors.skip], 'chartPassFail');
    var tr = R.executionTrend || [];
    line(
      tr.map(function(x){ return x.executionDate; }),
      [
        { label: 'Passed', data: tr.map(function(x){ return x.passed; }), borderColor: colors.pass, backgroundColor: colors.pass, tension: .3 },
        { label: 'Failed', data: tr.map(function(x){ return x.failed; }), borderColor: colors.fail, backgroundColor: colors.fail, tension: .3 }
      ],
      'chartTrend'
    );
  }

  function initPageReport(){
    var R = window.__REPORT_DATA__;
    if (!R || !window.__PAGE_CONTEXT__) return;
    var pageName = window.__PAGE_CONTEXT__.page;
    var page = (R.pages || []).find(function(p){ return p.page === pageName; });
    if (!page) return;
    doughnut(['Pass','Fail','Skipped'], [page.passed, page.failed, page.skipped],
      [colors.pass, colors.fail, colors.skip], 'chartPassFail');

    stackedBar(
      page.modules.map(function(m){ return m.subModule ? m.module + ' / ' + m.subModule : m.module; }),
      [
        { label: 'Passed', data: page.modules.map(function(m){ return m.passed; }), backgroundColor: colors.pass },
        { label: 'Failed', data: page.modules.map(function(m){ return m.failed; }), backgroundColor: colors.fail },
        { label: 'Skipped', data: page.modules.map(function(m){ return m.skipped; }), backgroundColor: colors.skip }
      ],
      'chartModuleHealth'
    );

    var fa = (page.modules || [])
      .filter(function(m){ return m.failed > 0; })
      .map(function(m){ return { name: m.subModule ? m.module + ' / ' + m.subModule : m.module, count: m.failed }; });
    hbar(fa.map(function(x){ return x.name; }), fa.map(function(x){ return x.count; }), 'Failures', colors.fail, 'chartFailure');

    doughnut(['Automated', 'Remaining'], [page.total, 0], [colors.pass, colors.skip], 'chartCoverage');

    ReportApp.renderPageTable('pageExecTable', page.tests);
  }

  window.ReportCharts = {
    initDashboard: initDashboard,
    initExecutionReport: initExecutionReport,
    initFailedReport: initFailedReport,
    initCoverage: initCoverage,
    initMetrics: initMetrics,
    initPageReport: initPageReport
  };

  // Unified facade used by page inline scripts
  window.ReportApp = Object.assign(window.ReportApp || {}, {
    initDashboard: initDashboard,
    initExecutionReport: initExecutionReport,
    initFailedReport: initFailedReport,
    initCoverage: initCoverage,
    initMetrics: initMetrics,
    initPageReport: initPageReport
  });

  // Each page calls a specific init from a small dispatcher
  window.ReportApp = window.ReportApp || {};
  window.addEventListener('DOMContentLoaded', function(){
    if (typeof ReportCharts !== 'undefined') {
      // page-specific init is triggered explicitly from inline scripts
    }
  });
})();
`;
}

// ---------------------------------------------------------------------------
// ASSETS: navigation.js
// ---------------------------------------------------------------------------

function buildNavigationJs(): string {
  return `
/* Sidebar Navigation */
(function(){
  function toggle(el){
    var children = el.nextElementSibling;
    if (!children || !children.classList.contains('tree-children')) return;
    children.classList.toggle('open');
    el.classList.toggle('open');
  }
  document.addEventListener('click', function(e){
    var t = e.target.closest('[data-toggle]');
    if (t) { e.preventDefault(); toggle(t); }
  });

  // Mobile sidebar toggle (added on small screens)
  function ensureMobileToggle(){
    if (document.getElementById('mobileToggle')) return;
    var btn = document.createElement('button');
    btn.id = 'mobileToggle';
    btn.innerHTML = '☰';
    btn.style.cssText = 'position:fixed;top:14px;left:14px;z-index:40;background:#1E3A8A;color:#fff;border:0;border-radius:6px;padding:6px 10px;cursor:pointer;display:none;';
    document.body.appendChild(btn);
    btn.addEventListener('click', function(){
      var sb = document.getElementById('sidebar');
      if (sb) sb.classList.toggle('open');
    });
    function check(){ btn.style.display = window.innerWidth <= 768 ? 'block' : 'none'; }
    window.addEventListener('resize', check); check();
  }
  document.addEventListener('DOMContentLoaded', ensureMobileToggle);
})();
`;
}

// ---------------------------------------------------------------------------
// ASSETS: search.js
// ---------------------------------------------------------------------------

function buildSearchJs(): string {
  return `
/* Search + Filters dispatcher */
(function(){
  function getTests(){ return (window.__REPORT_DATA__ && window.__REPORT_DATA__.tests) || []; }
  function uniq(arr){ return Array.from(new Set(arr)).filter(Boolean).sort(); }

  function populateFilters(){
    var R = window.__REPORT_DATA__; if (!R) return;
    var tests = R.tests;
    function fill(id, values){
      var el = document.getElementById(id); if (!el) return;
      var current = el.value;
      el.innerHTML = '<option value="">All</option>' + values.map(function(v){
        return '<option value="' + v + '">' + v + '</option>';
      }).join('');
      el.value = current;
    }
    fill('fCategory', uniq(tests.map(function(t){ return t.category; })));
    fill('fPageType', uniq(tests.map(function(t){ return t.pageType; })));
    fill('fSubPageType', uniq(tests.map(function(t){ return t.subPageType; })));
    fill('fPage', uniq(tests.map(function(t){ return t.page; })));
    fill('fModule', uniq(tests.map(function(t){ return t.module; })));

    // dates
    var dates = uniq(tests.map(function(t){
      return (t.startedAt || '').slice(0, 10);
    }));
    var dEl = document.getElementById('fDate');
    if (dEl && dates.length) {
      var cur = dEl.value;
      dEl.innerHTML = '<option value="">All</option>' + dates.map(function(d){
        return '<option value="' + d + '">' + d + '</option>';
      }).join('');
      dEl.value = cur;
    }
  }

  function readFilters(){
    return {
      category: val('fCategory'),
      pageType: val('fPageType'),
      subPageType: val('fSubPageType'),
      page: val('fPage'),
      module: val('fModule'),
      status: val('fStatus'),
      date: val('fDate'),
      search: (document.getElementById('fSearch') || {}).value || ''
    };
  }
  function val(id){ var e = document.getElementById(id); return e ? e.value : ''; }

  function applyFilters(tests){
    var f = readFilters();
    var search = (f.search || '').toLowerCase().trim();
    return tests.filter(function(t){
      if (f.category && t.category !== f.category) return false;
      if (f.pageType && t.pageType !== f.pageType) return false;
      if (f.subPageType && t.subPageType !== f.subPageType) return false;
      if (f.page && t.page !== f.page) return false;
      if (f.module && t.module !== f.module) return false;
      if (f.status && t.status !== f.status) return false;
      if (f.date && (t.startedAt || '').slice(0,10) !== f.date) return false;
      if (search){
        var hay = [
          t.testCase, t.module, t.subModule, t.page, t.pageType, t.subPageType, t.category,
          (t.logs || []).map(function(l){ return l.message; }).join(' ')
        ].join(' ').toLowerCase();
        if (hay.indexOf(search) === -1) return false;
      }
      return true;
    });
  }

  function attachReset(){
    var btn = document.getElementById('btnResetFilters');
    if (!btn) return;
    btn.addEventListener('click', function(){
      ['fCategory','fPageType','fSubPageType','fPage','fModule','fStatus','fDate','fSearch'].forEach(function(id){
        var e = document.getElementById(id); if (e) e.value = '';
      });
      document.dispatchEvent(new CustomEvent('report:filters-changed'));
    });
  }
  function attachLive(){
    ['fCategory','fPageType','fSubPageType','fPage','fModule','fStatus','fDate','fSearch'].forEach(function(id){
      var e = document.getElementById(id);
      if (!e) return;
      var evt = (e.tagName === 'INPUT' && e.type !== 'date') ? 'input' : 'change';
      e.addEventListener(evt, function(){
        document.dispatchEvent(new CustomEvent('report:filters-changed'));
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function(){
    populateFilters();
    attachReset();
    attachLive();
  });

  window.ReportFilters = { apply: applyFilters, read: readFilters, populate: populateFilters };
})();
`;
}

// ---------------------------------------------------------------------------
// ASSETS: filters.js (rendering + pagination + export)
// ---------------------------------------------------------------------------

function buildFiltersJs(): string {
  return `
/* Table rendering, pagination, export */
(function(){
  function escapeHtml(s){
    return (s == null ? '' : String(s)).replace(/[&<>"']/g, function(c){
      return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c];
    });
  }
  function statusBadge(s){
    var cls = s === 'Pass' ? 'badge-pass' : s === 'Failed' ? 'badge-fail' : s === 'Skipped' ? 'badge-skip' : 'badge-info';
    return '<span class="badge ' + cls + '">' + escapeHtml(s) + '</span>';
  }
  function logPreview(t){
    var logs = t.logs || [];
    if (!logs.length) return '<span class="log-empty">No logs</span>';
    var text = logs.map(function(l){ return l.message; }).join('\\n');
    if (text.length > 220) text = text.slice(0, 220) + '…';
    return '<details><summary>Logs (' + logs.length + ')</summary>' +
      '<div class="log-block">' +
        logs.map(function(l){
          return '<div class="log-line log-' + (l.level||'info').toLowerCase() + '">' +
            '<span class="log-level">' + escapeHtml((l.level||'INFO').toUpperCase()) + '</span>' +
            '<span class="log-msg">' + escapeHtml(l.message) + '</span>' +
          '</div>';
        }).join('') +
      '</div></details>';
  }

  // -------- Generic sortable, paginated table --------
  var tableState = { rows: [], filtered: [], page: 1, pageSize: 25, sortKey: null, sortDir: 1, tableId: null };

  function bindHeaderSort(tableId, keyMap){
    var t = document.getElementById(tableId); if (!t) return;
    var ths = t.querySelectorAll('thead th');
    ths.forEach(function(th, idx){
      var key = keyMap[idx];
      if (!key) return;
      th.addEventListener('click', function(){
        if (tableState.sortKey === key) tableState.sortDir *= -1;
        else { tableState.sortKey = key; tableState.sortDir = 1; }
        renderTable();
      });
    });
  }

  function paginate(arr){
    var ps = tableState.pageSize;
    var start = (tableState.page - 1) * ps;
    return arr.slice(start, start + ps);
  }

  function renderPager(totalRows){
    var pager = document.getElementById('pager'); if (!pager) return;
    var totalPages = Math.max(1, Math.ceil(totalRows / tableState.pageSize));
    if (tableState.page > totalPages) tableState.page = totalPages;
    var html = '';
    html += '<button ' + (tableState.page===1?'disabled':'') + ' data-pg="prev">‹</button>';
    var maxBtns = 7;
    var s = Math.max(1, tableState.page - 3);
    var e = Math.min(totalPages, s + maxBtns - 1);
    s = Math.max(1, e - maxBtns + 1);
    for (var i=s;i<=e;i++){
      html += '<button class="' + (i===tableState.page?'active':'') + '" data-pg="' + i + '">' + i + '</button>';
    }
    html += '<button ' + (tableState.page===totalPages?'disabled':'') + ' data-pg="next">›</button>';
    pager.innerHTML = html;
    pager.querySelectorAll('button').forEach(function(b){
      b.addEventListener('click', function(){
        var v = b.getAttribute('data-pg');
        if (v === 'prev') tableState.page = Math.max(1, tableState.page - 1);
        else if (v === 'next') tableState.page = Math.min(totalPages, tableState.page + 1);
        else tableState.page = parseInt(v, 10);
        renderTable();
      });
    });

    var info = document.getElementById('tableInfo');
    if (info) {
      var s2 = (tableState.page - 1) * tableState.pageSize + 1;
      var e2 = Math.min(totalRows, tableState.page * tableState.pageSize);
      info.textContent = 'Showing ' + (totalRows?s2:0) + '-' + e2 + ' of ' + totalRows;
    }
  }

  function sortRows(rows){
    if (!tableState.sortKey) return rows;
    var k = tableState.sortKey, d = tableState.sortDir;
    return rows.slice().sort(function(a, b){
      var va = (a[k] == null ? '' : a[k]);
      var vb = (b[k] == null ? '' : b[k]);
      if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * d;
      return String(va).localeCompare(String(vb)) * d;
    });
  }

  function renderTable(){
    var t = document.getElementById(tableState.tableId); if (!t) return;
    var sorted = sortRows(tableState.filtered);
    var paged = paginate(sorted);
    var tbody = t.querySelector('tbody');
    tbody.innerHTML = paged.length ? paged.map(tableState.rowRenderer).join('') :
      '<tr><td class="empty" colspan="' + t.querySelectorAll('thead th').length + '">No records</td></tr>';
    paginate.length = 0;
    renderPager(tableState.filtered.length);
  }

  function setTableState(opts){
    tableState.tableId = opts.tableId;
    tableState.rowRenderer = opts.rowRenderer;
    tableState.rows = opts.rows;
    tableState.filtered = opts.rows.slice();
    tableState.page = 1;
    tableState.sortKey = null;
    tableState.pageSize = opts.pageSize || 25;
  }

  document.addEventListener('report:filters-changed', function(){
    if (!tableState.tableId) return;
    var R = window.__REPORT_DATA__;
    var base = tableState.rows;
    if (tableState.baseFiltered) base = tableState.baseFiltered;
    tableState.filtered = window.ReportFilters.apply(base);
    tableState.page = 1;
    renderTable();
  });

  // -------- Public renderers --------
  function renderTestTable(tableId, tests){
    var keys = ['category','pageType','subPageType','page','module','testCase','status','duration'];
    bindHeaderSort(tableId, keys);
    setTableState({
      tableId: tableId,
      rows: tests,
      pageSize: 25,
      baseFiltered: tests,
      rowRenderer: function(t){
        return '<tr>' +
          '<td>' + escapeHtml(t.category) + '</td>' +
          '<td>' + escapeHtml(t.pageType) + '</td>' +
          '<td>' + escapeHtml(t.subPageType) + '</td>' +
          '<td>' + escapeHtml(t.page) + '</td>' +
          '<td>' + escapeHtml(t.module) + (t.subModule ? ' / ' + escapeHtml(t.subModule) : '') + '</td>' +
          '<td>' + escapeHtml(t.testCase) + '</td>' +
          '<td>' + statusBadge(t.status) + '</td>' +
          '<td>' + (t.duration || 0) + '</td>' +
          '<td>' + logPreview(t) + '</td>' +
        '</tr>';
      }
    });
    tableState.filtered = window.ReportFilters.apply(tests);
    renderTable();
  }

  function renderFailedTable(tableId, tests){
    var keys = ['category','pageType','subPageType','page','module','testCase','status'];
    bindHeaderSort(tableId, keys);
    setTableState({
      tableId: tableId,
      rows: tests,
      pageSize: 25,
      baseFiltered: tests,
      rowRenderer: function(t){
        var arts = '';
        if (t.screenshotPath) arts += '<a href="' + t.screenshotPath + '" target="_blank">📷</a> ';
        if (t.videoPath) arts += '<a href="' + t.videoPath + '" target="_blank">🎥</a> ';
        if (t.tracePath) arts += '<a href="' + t.tracePath + '" target="_blank">🧭</a> ';
        return '<tr>' +
          '<td>' + escapeHtml(t.category) + '</td>' +
          '<td>' + escapeHtml(t.pageType) + '</td>' +
          '<td>' + escapeHtml(t.subPageType) + '</td>' +
          '<td>' + escapeHtml(t.page) + '</td>' +
          '<td>' + escapeHtml(t.module) + (t.subModule ? ' / ' + escapeHtml(t.subModule) : '') + '</td>' +
          '<td>' + escapeHtml(t.testCase) + '</td>' +
          '<td><pre class="log-pre">' + escapeHtml(t.errorMessage || '') + '</pre></td>' +
          '<td>' + logPreview(t) + '</td>' +
          '<td>' + (arts || '-') + '</td>' +
        '</tr>';
      }
    });
    tableState.filtered = window.ReportFilters.apply(tests);
    renderTable();
  }

  function renderCoverageTable(tableId, cov){
    var t = document.getElementById(tableId); if (!t) return;
    var tbody = t.querySelector('tbody');
    function draw(){
      tbody.innerHTML = cov.map(function(c){
        return '<tr>' +
          '<td>' + escapeHtml(c.category) + '</td>' +
          '<td>' + escapeHtml(c.pageType) + '</td>' +
          '<td>' + escapeHtml(c.subPageType) + '</td>' +
          '<td>' + escapeHtml(c.page) + '</td>' +
          '<td>' + escapeHtml(c.module) + '</td>' +
          '<td>' + c.automatedTestCases + '</td>' +
          '<td>' + c.coveragePct + '%</td>' +
        '</tr>';
      }).join('');
    }
    draw();
    document.addEventListener('report:filters-changed', function(){
      var f = window.ReportFilters.read();
      var filtered = cov.filter(function(c){
        if (f.category && c.category !== f.category) return false;
        if (f.pageType && c.pageType !== f.pageType) return false;
        if (f.subPageType && c.subPageType !== f.subPageType) return false;
        if (f.page && c.page !== f.page) return false;
        if (f.module && c.module !== f.module) return false;
        if (f.search) {
          var s = (c.category+' '+c.pageType+' '+c.subPageType+' '+c.page+' '+c.module).toLowerCase();
          if (s.indexOf(f.search.toLowerCase()) === -1) return false;
        }
        return true;
      });
      tbody.innerHTML = filtered.map(function(c){
        return '<tr>' +
          '<td>' + escapeHtml(c.category) + '</td>' +
          '<td>' + escapeHtml(c.pageType) + '</td>' +
          '<td>' + escapeHtml(c.subPageType) + '</td>' +
          '<td>' + escapeHtml(c.page) + '</td>' +
          '<td>' + escapeHtml(c.module) + '</td>' +
          '<td>' + c.automatedTestCases + '</td>' +
          '<td>' + c.coveragePct + '%</td>' +
        '</tr>';
      }).join('') || '<tr><td class="empty" colspan="7">No records</td></tr>';
    });
  }

  function renderPageTable(tableId, tests){
    var keys = ['category','module','subModule','testCase','status','duration'];
    bindHeaderSort(tableId, keys);
    setTableState({
      tableId: tableId,
      rows: tests,
      pageSize: 25,
      baseFiltered: tests,
      rowRenderer: function(t){
        return '<tr>' +
          '<td>' + escapeHtml(t.category) + '</td>' +
          '<td>' + escapeHtml(t.module) + '</td>' +
          '<td>' + escapeHtml(t.subModule || '-') + '</td>' +
          '<td>' + escapeHtml(t.testCase) + '</td>' +
          '<td>' + statusBadge(t.status) + '</td>' +
          '<td>' + (t.duration || 0) + '</td>' +
          '<td>' + logPreview(t) + '</td>' +
        '</tr>';
      }
    });
    tableState.filtered = window.ReportFilters.apply(tests);
    renderTable();
  }

  // -------- Export --------
  function toCsv(rows, headers){
    var esc = function(v){
      if (v == null) return '';
      var s = String(v).replace(/"/g, '""');
      if (/[",\\n]/.test(s)) s = '"' + s + '"';
      return s;
    };
    var out = headers.map(esc).join(',') + '\\n';
    rows.forEach(function(r){
      out += headers.map(function(h){ return esc(r[h]); }).join(',') + '\\n';
    });
    return out;
  }
  function download(name, mime, content){
    var blob = new Blob([content], { type: mime });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name; a.click();
    setTimeout(function(){ URL.revokeObjectURL(a.href); }, 1000);
  }
  function bindExports(){
    var btnX = document.getElementById('btnExportExcel');
    var btnP = document.getElementById('btnExportPdf');
    if (btnX) btnX.addEventListener('click', function(){
      var rows = (tableState.filtered || []);
      var headers = ['Category','Page Type','Sub Page Type','Page','Module','Sub Module','Test Case','Status','Duration','Started At','Error'];
      var data = rows.map(function(t){
        return {
          'Category': t.category, 'Page Type': t.pageType, 'Sub Page Type': t.subPageType,
          'Page': t.page, 'Module': t.module, 'Sub Module': t.subModule || '',
          'Test Case': t.testCase, 'Status': t.status, 'Duration': t.duration,
          'Started At': t.startedAt, 'Error': t.errorMessage || ''
        };
      });
      var csv = toCsv(data, headers);
      download('execution-report.csv', 'text/csv;charset=utf-8;', csv);
    });
    if (btnP) btnP.addEventListener('click', function(){
      window.print();
    });
  }
  document.addEventListener('DOMContentLoaded', bindExports);

  // -------- LinkValidation page (independent renderer) --------
  function initLinkValidation(){
    var R = window.__REPORT_DATA__; if (!R) return;
    var lv = R.linkValidation;
    var rows = [];
    if (lv && Array.isArray(lv.columns)) {
      lv.columns.forEach(function(col){
        (col.rows || []).forEach(function(r){
          // Support both the new object shape and the legacy array shape
          // (the spec used to write rows as [link, statusCode, category,
          // linkType, https, broken, pageType]).
          if (Array.isArray(r)) {
            rows.push({
              column: col.name,
              link: r[0],
              statusCode: r[1],
              category: r[2],
              linkType: r[3],
              https: r[4],
              broken: r[5],
              pageType: r[6] || ''
            });
          } else {
            rows.push({
              column: r.column || col.name,
              link: r.link,
              statusCode: r.statusCode,
              category: r.category,
              linkType: r.linkType,
              https: r.https,
              broken: r.broken,
              pageType: r.pageType
            });
          }
        });
      });
    }

    var state = { rows: rows, filtered: rows.slice(), page: 1, pageSize: 25, search: '' };

    function render(){
      var tbody = document.querySelector('#lvTable tbody');
      if (!tbody) return;
      var paged = state.filtered.slice((state.page - 1) * state.pageSize, state.page * state.pageSize);
      tbody.innerHTML = paged.length ? paged.map(function(r){
        return '<tr>' +
          '<td>' + escapeHtml(r.column || '-') + '</td>' +
          '<td><a href="' + escapeHtml(r.link) + '" target="_blank" rel="noopener">' + escapeHtml(r.link) + '</a></td>' +
          '<td>' + escapeHtml(String(r.statusCode == null ? '' : r.statusCode)) + '</td>' +
          '<td>' + escapeHtml(r.category || '-') + '</td>' +
          '<td>' + escapeHtml(r.linkType || '-') + '</td>' +
          '<td>' + escapeHtml(r.https || '-') + '</td>' +
          '<td>' + escapeHtml(r.broken || '-') + '</td>' +
          '<td>' + escapeHtml(r.pageType || '-') + '</td>' +
        '</tr>';
      }).join('') : '<tr><td class="empty" colspan="8">No matching links</td></tr>';

      var pager = document.getElementById('lvPager');
      if (pager) {
        var totalPages = Math.max(1, Math.ceil(state.filtered.length / state.pageSize));
        if (state.page > totalPages) state.page = totalPages;
        var html = '<button ' + (state.page === 1 ? 'disabled' : '') + ' data-lv="prev">‹</button>';
        var s = Math.max(1, state.page - 3);
        var e = Math.min(totalPages, s + 6);
        s = Math.max(1, e - 6);
        for (var i = s; i <= e; i++) {
          html += '<button class="' + (i === state.page ? 'active' : '') + '" data-lv="' + i + '">' + i + '</button>';
        }
        html += '<button ' + (state.page === totalPages ? 'disabled' : '') + ' data-lv="next">›</button>';
        pager.innerHTML = html;
        pager.querySelectorAll('button').forEach(function(b){
          b.addEventListener('click', function(){
            var v = b.getAttribute('data-lv');
            if (v === 'prev') state.page = Math.max(1, state.page - 1);
            else if (v === 'next') state.page = Math.min(totalPages, state.page + 1);
            else state.page = parseInt(v, 10);
            render();
          });
        });
      }
      var info = document.getElementById('lvInfo');
      if (info) {
        var total = state.filtered.length;
        var s2 = total ? (state.page - 1) * state.pageSize + 1 : 0;
        var e2 = Math.min(total, state.page * state.pageSize);
        info.textContent = 'Showing ' + s2 + '-' + e2 + ' of ' + total;
      }
    }

    function applySearch(){
      var q = (state.search || '').toLowerCase().trim();
      if (!q) { state.filtered = state.rows.slice(); }
      else {
        state.filtered = state.rows.filter(function(r){
          var hay = [r.column, r.link, r.statusCode, r.category, r.linkType, r.https, r.broken, r.pageType]
            .map(function(x){ return x == null ? '' : String(x); }).join(' ').toLowerCase();
          return hay.indexOf(q) !== -1;
        });
      }
      state.page = 1;
      render();
    }

    var search = document.getElementById('lvSearch');
    if (search) search.addEventListener('input', function(){ state.search = search.value; applySearch(); });
    var reset = document.getElementById('lvReset');
    if (reset) reset.addEventListener('click', function(){
      state.search = ''; if (search) search.value = ''; state.page = 1;
      state.filtered = state.rows.slice(); render();
    });

    render();
  }

  window.ReportApp = {
    renderTestTable: renderTestTable,
    renderFailedTable: renderFailedTable,
    renderCoverageTable: renderCoverageTable,
    renderPageTable: renderPageTable,
    initLinkValidation: initLinkValidation
  };
})();
`;
}
