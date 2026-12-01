/**
 * ============================================================================
 * MasterTemplateEngine — Lightweight Enterprise Reporting Dashboard
 * ----------------------------------------------------------------------------
 * Generates a single self-contained report at:
 *   Reports/GeneratedReports/Master/index.html
 *
 * Design principles:
 *   - PERFORMANCE FIRST: minimal JS, lazy rendering, lightweight inline SVG
 *     chart instead of heavy charting libraries.
 *   - Simple, clean, enterprise UI: sidebar nav + KPI cards + table grid.
 *   - Hash-based routing: #/overview, #/page/<encodedPageKey>, #/spec/<encodedSpecPath>
 *   - Light / Dark mode persisted to localStorage.
 *
 * Performance for 6000+ test cases:
 *   - Store JSON is inlined once; only visible page's tests are rendered.
 *   - Each page view renders only its own test rows (max ~100s).
 *   - No external charting library; Pass/Fail summary uses inline SVG.
 * ============================================================================
 */

import * as fs from 'fs';
import * as path from 'path';
import {
  MasterStore,
  StoredFile,
  StoredTest,
  getMasterDir
} from './MasterDataStore';

// ---------------------------------------------------------------------------
// Public entry
// ---------------------------------------------------------------------------

export function generateMasterDashboard(store: MasterStore): void {
  const dir = getMasterDir();
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'master-report.json'), JSON.stringify(store, null, 2), 'utf-8');
  fs.writeFileSync(path.join(dir, 'index.html'), buildHtml(store), 'utf-8');
}

// ---------------------------------------------------------------------------
// Summary computation (kept server-side for the initial render hints)
// ---------------------------------------------------------------------------

export interface MasterSummary {
  total: number;
  passed: number;
  failed: number;
  skipped: number;
  modules: number;
  files: number;
  lastExecutionDate: string;
  durationMs: number;
}

export function computeSummary(store: MasterStore): MasterSummary {
  let total = 0, passed = 0, failed = 0, skipped = 0, durationMs = 0;
  const moduleSet = new Set<string>();
  let lastTs = 0;

  for (const f of Object.values(store.files)) {
    moduleSet.add(`${f.site}/${f.product}/${f.module}`);
    for (const t of Object.values(f.tests)) {
      total++;
      durationMs += t.duration || 0;
      if (t.status === 'Pass') passed++;
      else if (t.status === 'Failed' || t.status === 'TimedOut' || t.status === 'Interrupted') failed++;
      else if (t.status === 'Skipped') skipped++;
      const ts = Date.parse(t.startedAt || '');
      if (!Number.isNaN(ts) && ts > lastTs) lastTs = ts;
    }
  }

  return {
    total, passed, failed, skipped,
    modules: moduleSet.size,
    files: Object.keys(store.files).length,
    lastExecutionDate: lastTs ? new Date(lastTs).toLocaleString() : '-',
    durationMs
  };
}

// ---------------------------------------------------------------------------
// HTML builder
// ---------------------------------------------------------------------------

function esc(s: any): string {
  if (s === null || s === undefined) return '';
  return String(s).replace(/[&<>"']/g, ch =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' } as any)[ch]);
}

function buildHtml(store: MasterStore): string {
  const summary = computeSummary(store);
  const dataJson = JSON.stringify(store).replace(/</g, '\\u003c');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Master Report · Intranet Automation</title>
<style>${CSS}</style>
</head>
<body data-theme="light">
  <div class="app">
    <aside class="sidebar" id="sidebar">
      <div class="brand">
        <div class="brand-mark">IA</div>
        <div class="brand-text">
          <div class="brand-title">Intranet Automation</div>
          <div class="brand-sub">Master Report</div>
        </div>
      </div>
      <div class="sidebar-search">
        <input type="text" id="navSearch" placeholder="Filter modules…" autocomplete="off" />
      </div>
      <nav class="nav" id="nav"></nav>
      <div class="sidebar-footer">v3.0 · Playwright + TypeScript</div>
    </aside>

    <main class="main">
      <header class="topbar">
        <button id="sidebarToggle" class="icon-btn" title="Toggle sidebar">☰</button>
        <div class="topbar-title">
          <h1 id="pageTitle">Overview</h1>
          <span class="breadcrumb" id="breadcrumb">All Modules</span>
        </div>
        <div class="topbar-actions">
          <span class="meta-pill"><span class="meta-k">Last Execution:</span> <span class="meta-v">${esc(summary.lastExecutionDate)}</span></span>
          <button id="themeToggle" class="icon-btn" title="Toggle theme">🌙</button>
        </div>
      </header>

      <div class="loader" id="loader" role="status" aria-live="polite"><span class="spinner"></span><span>Rendering report…</span></div>
      <section class="content" id="content"><!-- rendered by JS --></section>

      <footer class="footer">
        <span>Generated ${esc(new Date().toLocaleString())}</span>
        <span>Intranet Automation · Master Report v3.0</span>
      </footer>
    </main>
  </div>

  <div class="modal" id="errorModal">
    <div class="modal-box">
      <div class="modal-head">
        <h3>Error Details</h3>
        <button class="modal-close" id="modalClose">&times;</button>
      </div>
      <pre class="modal-pre" id="errorContent"></pre>
    </div>
  </div>

  <div class="drawer-overlay" id="drawerOverlay"></div>
  <aside class="drawer" id="drawer" aria-hidden="true" aria-label="Test case details">
    <div class="drawer-head"><h3>Test Case Details</h3><button class="modal-close" id="drawerClose" aria-label="Close details">&times;</button></div>
    <div class="drawer-body" id="drawerBody"></div>
  </aside>

<script id="reportData" type="application/json">${dataJson}</script>
<script>${JS}</script>
</body>
</html>`;
}

// ---------------------------------------------------------------------------
// CSS — simple, clean, enterprise
// ---------------------------------------------------------------------------

const CSS = `
:root{
  --bg:#f5f7fa;--card:#fff;--sidebar:#fff;--sidebar-fg:#475569;
  --text:#0f172a;--muted:#64748b;--border:#e5e7eb;--hover:#f1f5f9;
  --accent:#2563eb;--accent-soft:#dbeafe;
  --pass:#16a34a;--fail:#dc2626;--skip:#d97706;
  --pass-bg:#dcfce7;--fail-bg:#fee2e2;--skip-bg:#fef3c7;
  --radius:8px;--shadow:0 1px 3px rgba(15,23,42,.06);--text-soft:#334155;
}
[data-theme="dark"]{
  --text-soft:#cbd5e1;
  --bg:#0b1220;--card:#111827;--sidebar:#0f172a;--sidebar-fg:#94a3b8;
  --text:#f1f5f9;--muted:#94a3b8;--border:#1f2937;--hover:#1e293b;
  --accent:#3b82f6;--accent-soft:rgba(59,130,246,.15);
  --pass:#22c55e;--fail:#ef4444;--skip:#f59e0b;
  --pass-bg:rgba(34,197,94,.15);--fail-bg:rgba(239,68,68,.15);--skip-bg:rgba(245,158,11,.15);
}
*{box-sizing:border-box}
html,body{margin:0;padding:0;height:100%}
body{font-family:'Segoe UI',system-ui,-apple-system,Roboto,sans-serif;background:var(--bg);color:var(--text);font-size:14px;line-height:1.5}
.app{display:flex;min-height:100vh}
/* Sidebar */
.sidebar{width:250px;background:var(--sidebar);border-right:1px solid var(--border);display:flex;flex-direction:column;position:sticky;top:0;height:100vh;flex-shrink:0;transition:width .15s}
.sidebar.collapsed{width:0;overflow:hidden}
.brand{display:flex;gap:10px;align-items:center;padding:16px;border-bottom:1px solid var(--border)}
.brand-mark{background:var(--accent);color:#fff;width:32px;height:32px;border-radius:8px;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:13px;flex-shrink:0}
.brand-title{font-weight:600;font-size:14px;color:var(--text)}
.brand-sub{font-size:11px;color:var(--muted)}
.sidebar-search{padding:10px;border-bottom:1px solid var(--border)}
.sidebar-search input{width:100%;padding:7px 10px;border:1px solid var(--border);border-radius:6px;background:var(--bg);color:var(--text);font-size:12px;font-family:inherit;outline:none}
.sidebar-search input:focus{border-color:var(--accent)}
.nav{flex:1;overflow-y:auto;padding:6px}
.nav-group{margin:2px 0}
.nav-group-label{display:flex;align-items:center;gap:6px;padding:6px 8px;font-size:12px;font-weight:600;color:var(--text);cursor:pointer;border-radius:6px;user-select:none}
.nav-group-label:hover{background:var(--hover)}
.nav-group-label .caret{font-size:10px;color:var(--muted);transition:transform .1s;width:12px;text-align:center}
.nav-group-label .caret.open{transform:rotate(90deg)}
.nav-children{margin-left:14px;display:block}
.nav-children.collapsed{display:none}
.nav-item{display:flex;align-items:center;gap:8px;padding:6px 10px;font-size:13px;color:var(--sidebar-fg);cursor:pointer;border-radius:6px;margin:1px 0}
.nav-item:hover{background:var(--hover);color:var(--text)}
.nav-item.active{background:var(--accent-soft);color:var(--accent);font-weight:600}
.nav-item .dot{width:6px;height:6px;border-radius:50%;flex-shrink:0}
.nav-item .dot.pass{background:var(--pass)}
.nav-item .dot.fail{background:var(--fail)}
.nav-item .dot.mixed{background:var(--skip)}
.nav-item .count{margin-left:auto;font-size:11px;color:var(--muted)}
.nav-item.overview{font-weight:600;color:var(--text)}
.sidebar-footer{padding:10px 16px;font-size:11px;color:var(--muted);border-top:1px solid var(--border)}
/* Main */
.main{flex:1;min-width:0;display:flex;flex-direction:column;background:var(--bg)}
.topbar{display:flex;align-items:center;gap:14px;padding:14px 24px;background:var(--card);border-bottom:1px solid var(--border);position:sticky;top:0;z-index:20}
.topbar-title{flex:1;min-width:0}
.topbar-title h1{margin:0;font-size:18px;font-weight:600;color:var(--text)}
.breadcrumb{font-size:12px;color:var(--muted)}
.topbar-actions{display:flex;align-items:center;gap:10px}
.icon-btn{background:none;border:1px solid var(--border);color:var(--text);padding:6px 10px;border-radius:6px;cursor:pointer;font-size:14px}
.icon-btn:hover{background:var(--hover)}
.meta-pill{font-size:12px;color:var(--muted)}
.meta-pill .meta-v{font-weight:600;color:var(--text)}
.content{padding:20px 24px;flex:1}
.footer{padding:10px 24px;font-size:12px;color:var(--muted);border-top:1px solid var(--border);background:var(--card);display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px}
/* KPI cards */
.kpi-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;margin-bottom:20px}
.kpi{background:var(--card);border:1px solid var(--border);border-radius:var(--radius);padding:16px;box-shadow:var(--shadow)}
.kpi-label{font-size:11px;text-transform:uppercase;letter-spacing:.03em;color:var(--muted);font-weight:600;margin-bottom:6px}
.kpi-value{font-size:24px;font-weight:700;color:var(--text)}
.kpi-value.pass{color:var(--pass)}
.kpi-value.fail{color:var(--fail)}
.kpi-value.skip{color:var(--skip)}
/* Summary chart */
.chart-row{display:flex;gap:20px;flex-wrap:wrap;margin-bottom:20px}
.chart-card{background:var(--card);border:1px solid var(--border);border-radius:var(--radius);padding:18px;flex:1;min-width:280px;box-shadow:var(--shadow)}
.chart-card h3{margin:0 0 14px;font-size:13px;font-weight:600;color:var(--text);text-transform:uppercase;letter-spacing:.03em}
.donut-wrap{display:flex;align-items:center;gap:20px;flex-wrap:wrap}
.donut{flex-shrink:0}
.donut-legend{display:flex;flex-direction:column;gap:8px}
.legend-item{display:flex;align-items:center;gap:8px;font-size:13px;color:var(--text-soft)}
.legend-swatch{width:12px;height:12px;border-radius:3px;flex-shrink:0}
.legend-count{font-weight:600;margin-left:auto;color:var(--text)}
/* Page header */
.page-head{background:var(--card);border:1px solid var(--border);border-radius:var(--radius);padding:18px;margin-bottom:16px;box-shadow:var(--shadow);display:flex;justify-content:space-between;flex-wrap:wrap;gap:16px}
.page-head h2{margin:0 0 4px;font-size:18px;font-weight:600;color:var(--text);overflow-wrap:anywhere}
.page-head-title{min-width:0;flex:1 1 240px;overflow-wrap:anywhere}
.page-head .stats{display:flex;gap:18px;flex-wrap:wrap}
.page-head .stat{display:flex;flex-direction:column;gap:2px}
.page-head .stat-lbl{font-size:11px;text-transform:uppercase;color:var(--muted);font-weight:600}
.page-head .stat-val{font-size:16px;font-weight:700;color:var(--text)}
/* Controls */
.controls{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:14px;align-items:center}
.controls input[type="text"]{flex:1;min-width:200px;padding:8px 12px;border:1px solid var(--border);border-radius:6px;background:var(--card);color:var(--text);font-size:13px;font-family:inherit;outline:none}
.controls input[type="text"]:focus{border-color:var(--accent)}
.btn-group{display:flex;gap:4px;background:var(--card);border:1px solid var(--border);border-radius:6px;padding:2px}
.btn-filter{padding:6px 12px;border:none;background:none;color:var(--text-soft);font-size:12px;font-weight:600;cursor:pointer;border-radius:4px;font-family:inherit}
.btn-filter.active{background:var(--accent);color:#fff}
.btn-filter:hover:not(.active){background:var(--hover)}
.btn{padding:8px 14px;border:1px solid var(--border);border-radius:6px;background:var(--card);color:var(--text);font-size:12px;font-weight:600;cursor:pointer;font-family:inherit}
.btn:hover{background:var(--hover)}
/* Table */
.table-wrap{background:var(--card);border:1px solid var(--border);border-radius:var(--radius);overflow:hidden;box-shadow:var(--shadow)}
.table-scroll{overflow:auto;max-height:68vh}
.table-scroll.small{max-height:300px}
table{width:100%;border-collapse:collapse;font-size:13px}
thead th{background:var(--bg);text-align:left;padding:10px 14px;font-weight:600;color:var(--muted);font-size:11px;text-transform:uppercase;letter-spacing:.03em;border-bottom:1px solid var(--border);white-space:nowrap;position:sticky;top:0;z-index:2;box-shadow:0 1px 0 var(--border)}
[data-theme="dark"] thead th{background:#0f172a}
tbody td{padding:10px 14px;border-bottom:1px solid var(--border);color:var(--text);vertical-align:top}
tbody tr:last-child td{border-bottom:none}
tbody tr:hover{background:var(--hover)}
tbody tr.clickable{cursor:pointer}
tbody tr.clickable:focus-visible{outline:2px solid var(--accent);outline-offset:-2px}
.test-name{font-weight:500;color:var(--text);overflow-wrap:anywhere;word-break:break-word;min-width:200px}
.spec-cell{color:var(--muted);font-size:12px;max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.status-badge{display:inline-flex;align-items:center;gap:5px;padding:3px 10px;border-radius:999px;font-size:11px;font-weight:600;white-space:nowrap}
.status-badge::before{content:"";width:6px;height:6px;border-radius:50%;background:currentColor}
.status-badge.pass{background:var(--pass-bg);color:var(--pass)}
.status-badge.fail{background:var(--fail-bg);color:var(--fail)}
.status-badge.skip{background:var(--skip-bg);color:var(--skip)}
.err-link{color:var(--fail);cursor:pointer;text-decoration:underline;font-size:12px}
.muted{color:var(--muted);font-size:12px}
.empty{text-align:center;color:var(--muted);padding:40px;font-style:italic}
/* Pagination */
.pagination{display:flex;align-items:center;justify-content:space-between;padding:10px 14px;border-top:1px solid var(--border);background:var(--bg);font-size:12px;color:var(--muted)}
[data-theme="dark"] .pagination{background:#0f172a}
.page-btns{display:flex;gap:4px}
.page-btn{padding:5px 10px;border:1px solid var(--border);background:var(--card);color:var(--text);border-radius:4px;cursor:pointer;font-size:12px}
.page-btn:hover:not(:disabled){background:var(--hover)}
.page-btn.active{background:var(--accent);color:#fff;border-color:var(--accent)}
.page-btn:disabled{opacity:.4;cursor:not-allowed}
/* Modal */
.modal{position:fixed;inset:0;background:rgba(0,0,0,.4);display:none;align-items:center;justify-content:center;z-index:100;padding:20px}
.modal.open{display:flex}
.modal-box{background:var(--card);border-radius:10px;max-width:780px;width:100%;max-height:80vh;overflow:auto;box-shadow:0 12px 40px rgba(0,0,0,.2)}
.modal-head{display:flex;justify-content:space-between;align-items:center;padding:16px 20px;border-bottom:1px solid var(--border)}
.modal-head h3{margin:0;font-size:15px;font-weight:600}
.modal-close{background:none;border:none;font-size:22px;cursor:pointer;color:var(--muted);line-height:1}
.modal-pre{background:#0f172a;color:#e2e8f0;padding:16px 20px;font-family:'Consolas','Courier New',monospace;font-size:12px;white-space:pre-wrap;word-break:break-word;margin:0;max-height:55vh;overflow:auto}
/* Sidebar tree: long names, spec files */
.nav-label{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.nav-item .count{flex-shrink:0}
.nav-specs{margin-left:14px;border-left:1px solid var(--border);padding-left:4px}
.nav-item.spec-item{font-size:12px;padding:5px 8px}
.caret-btn{font-size:9px;color:var(--muted);width:16px;height:16px;line-height:16px;text-align:center;border-radius:4px;flex-shrink:0;transition:transform .1s}
.caret-btn:hover{background:var(--hover);color:var(--text)}
.caret-btn.open{transform:rotate(90deg)}
/* Loader */
.loader{display:none;align-items:center;gap:10px;padding:10px 24px;font-size:12px;color:var(--muted);background:var(--card);border-bottom:1px solid var(--border)}
.loader.show{display:flex}
.spinner{width:14px;height:14px;border:2px solid var(--border);border-top-color:var(--accent);border-radius:50%;animation:spin .7s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
/* Comparison strip */
.cmp-strip{background:var(--card);border:1px solid var(--border);border-radius:var(--radius);padding:12px 16px;margin-bottom:16px;box-shadow:var(--shadow)}
.cmp-title{font-size:11px;text-transform:uppercase;letter-spacing:.03em;color:var(--muted);font-weight:600;margin-bottom:8px}
.cmp-items{display:flex;flex-wrap:wrap;gap:8px 28px}
.cmp-item{display:flex;align-items:baseline;gap:8px;font-size:14px}
.cmp-k{color:var(--muted);font-size:12px;font-weight:600}
.cmp-v{font-weight:700;color:var(--text)}
.cmp-d{font-weight:700;font-size:13px}
.cmp-d.good{color:var(--pass)}
.cmp-d.bad{color:var(--fail)}
.cmp-d.flat{color:var(--muted)}
/* Ranked lists (slowest / failed) */
.rank-row{display:flex;align-items:center;gap:10px;padding:7px 8px;border-radius:6px;cursor:pointer}
.rank-row:hover,.rank-row:focus-visible{background:var(--hover);outline:none}
.rank-n{width:20px;text-align:right;font-size:12px;color:var(--muted);flex-shrink:0}
.rank-main{flex:1;min-width:0;display:flex;flex-direction:column}
.rank-name{font-size:13px;font-weight:500;color:var(--text);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rank-sub{font-size:11px;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rank-val{font-size:13px;font-weight:700;color:var(--text);flex-shrink:0}
.count-pill{margin-left:6px;font-size:11px;font-weight:600;color:var(--fail);background:var(--fail-bg);padding:2px 8px;border-radius:999px;text-transform:none;letter-spacing:0}
/* Spec file list + back link */
.spec-list{background:var(--card);border:1px solid var(--border);border-radius:var(--radius);margin-bottom:14px;box-shadow:var(--shadow)}
.spec-list summary{padding:10px 16px;cursor:pointer;font-size:13px;font-weight:600;color:var(--text)}
.back-link{display:inline-block;margin-bottom:10px;font-size:13px;color:var(--accent);text-decoration:none;font-weight:600}
.back-link:hover{text-decoration:underline}
/* Detail drawer */
.drawer-overlay{position:fixed;inset:0;background:rgba(0,0,0,.35);display:none;z-index:90}
.drawer-overlay.open{display:block}
.drawer{position:fixed;top:0;right:0;height:100%;width:520px;max-width:100%;background:var(--card);border-left:1px solid var(--border);box-shadow:-8px 0 30px rgba(0,0,0,.18);transform:translateX(100%);visibility:hidden;transition:transform .15s ease,visibility 0s .15s;z-index:100;display:flex;flex-direction:column}
.drawer.open{transform:none;visibility:visible;transition:transform .15s ease}
.drawer-head{display:flex;justify-content:space-between;align-items:center;padding:14px 18px;border-bottom:1px solid var(--border)}
.drawer-head h3{margin:0;font-size:15px;font-weight:600}
.drawer-body{padding:16px 18px;overflow:auto;flex:1}
.d-row{display:flex;gap:12px;padding:8px 0;border-bottom:1px solid var(--border)}
.d-k{font-size:11px;text-transform:uppercase;letter-spacing:.03em;color:var(--muted);font-weight:600;width:110px;flex-shrink:0;padding-top:2px}
.d-row .d-v{flex:1;min-width:0;overflow-wrap:anywhere;font-weight:500}
.drawer-body > .d-k{display:block;width:auto;margin:16px 0 6px}
.d-pre{background:#0f172a;color:#e2e8f0;padding:12px 14px;border-radius:6px;font-family:'Consolas','Courier New',monospace;font-size:12px;white-space:pre-wrap;word-break:break-word;margin:0;max-height:300px;overflow:auto}
/* Responsive */
@media(max-width:900px){
  .sidebar{position:fixed;left:0;z-index:30;width:250px}
  .sidebar.collapsed{transform:translateX(-100%);width:250px}
  .content{padding:16px}
  .topbar{padding:12px 16px;flex-wrap:wrap}
  .topbar-actions .meta-pill{display:none}
  .page-head .stats{gap:12px}
  .controls input[type="text"]{min-width:140px}
  .kpi-grid{grid-template-columns:repeat(auto-fit,minmax(130px,1fr))}
}
@media(max-width:600px){
  .drawer{width:100%}
  .d-row{flex-direction:column;gap:2px}
  .footer{padding:10px 16px}
}
`;

// ---------------------------------------------------------------------------
// Client-side JS — minimal, fast, hash-routed SPA
// ---------------------------------------------------------------------------

const JS = `
(function(){
  'use strict';
  var store = JSON.parse(document.getElementById('reportData').textContent);
  var state = { route:'overview', pageKey:null, specKey:null, filter:'all', search:'', page:1, pageSize:50,
                navFilter:'', open:{}, collapsed:{}, totalPages:1 };
  var ANSI = /\\u001b\\[[0-9;]*m/g;
  function byId(id){ return document.getElementById(id); }

  // ---- Theme ----
  var theme = localStorage.getItem('mr-theme') || 'light';
  document.body.setAttribute('data-theme', theme);
  byId('themeToggle').textContent = theme === 'dark' ? '☀' : '🌙';
  byId('themeToggle').addEventListener('click', function(){
    theme = theme === 'dark' ? 'light' : 'dark';
    document.body.setAttribute('data-theme', theme);
    localStorage.setItem('mr-theme', theme);
    byId('themeToggle').textContent = theme === 'dark' ? '☀' : '🌙';
  });

  // ---- Sidebar toggle ----
  byId('sidebarToggle').addEventListener('click', function(){
    byId('sidebar').classList.toggle('collapsed');
  });
  byId('navSearch').addEventListener('input', function(e){
    state.navFilter = e.target.value.toLowerCase().trim();
    renderNav();
  });

  // ---- Loading indicator ----
  var loader = byId('loader');
  function renderWithLoader(){
    loader.classList.add('show');
    requestAnimationFrame(function(){
      setTimeout(function(){
        try { render(); } finally { loader.classList.remove('show'); }
      }, 0);
    });
  }

  // ---- Build indexes once (pages -> spec files -> tests) ----
  var allTests = [];
  var pages = {};   // pageKey -> { key, name, path[], tests[], files[], pass, fail, skip, lastRun }
  var files = {};   // spec path -> { fp, name, pageKey, list[], pass, fail, skip, lastRunAt, history[] }
  Object.keys(store.files).forEach(function(fp){
    var f = store.files[fp];
    var pageKey = f.site + '/' + f.product + '/' + f.module + '/' + f.page;
    var pg = pages[pageKey];
    if(!pg) pg = pages[pageKey] = { key:pageKey, name:f.page, path:[f.site, f.product, f.module, f.page],
      tests:[], files:[], pass:0, fail:0, skip:0, lastRun:null };
    var fi = files[fp] = { fp:fp, name:f.testFile, pageKey:pageKey, list:[], pass:0, fail:0, skip:0,
      lastRunAt:f.lastRunAt || '', history:f.history || [] };
    pg.files.push(fp);
    Object.keys(f.tests).forEach(function(title){
      var t = f.tests[title];
      var o = { id:allTests.length, title:title, status:t.status, duration:t.duration || 0, startedAt:t.startedAt,
        errorMessage:t.errorMessage, stackTrace:t.stackTrace, projectName:t.projectName, retries:t.retries || 0,
        filePath:fp, testFile:f.testFile, pageKey:pageKey,
        site:f.site, product:f.product, module:f.module, page:f.page };
      allTests.push(o); pg.tests.push(o); fi.list.push(o);
      var k = t.status === 'Pass' ? 'pass' : t.status === 'Skipped' ? 'skip' : 'fail';
      pg[k]++; fi[k]++;
      var ts = Date.parse(t.startedAt || '');
      if(!isNaN(ts) && (!pg.lastRun || ts > pg.lastRun)) pg.lastRun = ts;
    });
  });
  Object.keys(pages).forEach(function(k){
    pages[k].files.sort(function(a, b){ return files[a].name.localeCompare(files[b].name); });
  });

  // ---- Helpers ----
  function statusClass(s){ return s === 'Pass' ? 'pass' : s === 'Skipped' ? 'skip' : 'fail'; }
  function escHtml(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]}); }
  function stripAnsi(s){ return String(s==null?'':s).replace(ANSI, ''); }
  function fmtDate(iso){
    if(!iso) return '<span class="muted">-</span>';
    var d = new Date(iso);
    return d.toLocaleDateString() + ' ' + d.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});
  }
  function fmtDuration(ms){
    if(!ms) return '<span class="muted">-</span>';
    if(ms < 1000) return ms + 'ms';
    return (ms/1000).toFixed(1) + 's';
  }
  function fmtDur(ms){ return ms < 1000 ? ms + 'ms' : (ms/1000).toFixed(1) + 's'; }
  function fmtDateTime(ts){
    if(!ts) return '-';
    return new Date(ts).toLocaleString();
  }
  function pct(p, total){ return total ? Math.round(p/total*100) : 0; }

  // ---- Summary ----
  function getSummary(tests){
    var p=0,f=0,s=0,dur=0,last=0;
    tests.forEach(function(t){
      dur += t.duration||0;
      if(t.status === 'Pass') p++;
      else if(t.status === 'Skipped') s++;
      else f++;
      var ts = Date.parse(t.startedAt||'');
      if(!isNaN(ts) && ts>last) last = ts;
    });
    return { total:tests.length, pass:p, fail:f, skip:s, dur:dur, lastExec:last };
  }

  // ---- Current vs previous run (uses the per-spec history already in the store) ----
  function compareScope(fileKeys){
    var cur = {p:0,f:0,s:0}, prev = {p:0,f:0,s:0}, has = false;
    fileKeys.forEach(function(fp){
      var fi = files[fp], h = fi.history;
      cur.p += fi.pass; cur.f += fi.fail; cur.s += fi.skip;
      if(h && h.length > 1){
        var q = h[h.length - 2];
        prev.p += q.passed; prev.f += q.failed; prev.s += q.skipped; has = true;
      } else {
        prev.p += fi.pass; prev.f += fi.fail; prev.s += fi.skip;
      }
    });
    return { cur:cur, prev:prev, has:has };
  }
  function cmpItem(label, a, b, goodWhenUp){
    var d = b - a;
    var cls = d === 0 ? 'flat' : ((d > 0) === goodWhenUp ? 'good' : 'bad');
    return '<div class="cmp-item"><span class="cmp-k">' + label + '</span><span class="cmp-v">' + a + ' &rarr; ' + b +
      '</span><span class="cmp-d ' + cls + '">(' + (d > 0 ? '+' : '') + d + ')</span></div>';
  }
  function compareHtml(fileKeys){
    var c = compareScope(fileKeys);
    var html = '<div class="cmp-strip"><div class="cmp-title">Current Run vs Previous Run</div>';
    if(!c.has){
      html += '<div class="muted">No previous run recorded yet. The comparison appears after the next run.</div>';
    } else {
      html += '<div class="cmp-items">' + cmpItem('Passed', c.prev.p, c.cur.p, true) +
        cmpItem('Failed', c.prev.f, c.cur.f, false) + cmpItem('Skipped', c.prev.s, c.cur.s, false) + '</div>';
    }
    return html + '</div>';
  }

  // ---- Donut SVG (lightweight, no library) ----
  function donutSvg(pass, fail, skip){
    var total = pass + fail + skip;
    if(!total) total = 1;
    var pp = pass/total, fp = fail/total, sp = skip/total;
    var R = 54, C = 2 * Math.PI * R;
    var segs = [
      { v:pp, color:'#16a34a', label:'Passed', count:pass },
      { v:fp, color:'#dc2626', label:'Failed', count:fail },
      { v:sp, color:'#d97706', label:'Skipped', count:skip }
    ].filter(function(s){ return s.v > 0; });
    var offset = 0;
    var circles = segs.map(function(s){
      var len = s.v * C;
      var dash = len + ' ' + (C - len);
      var html = '<circle cx="70" cy="70" r="54" fill="none" stroke="' + s.color + '" stroke-width="14" stroke-dasharray="' + dash + '" stroke-dashoffset="' + (-offset) + '" transform="rotate(-90 70 70)"/>';
      offset += len;
      return html;
    }).join('');
    var legend = segs.map(function(s){
      return '<div class="legend-item"><span class="legend-swatch" style="background:' + s.color + '"></span>' + s.label + '<span class="legend-count">' + s.count + '</span></div>';
    }).join('');
    return '<div class="donut-wrap"><svg class="donut" width="140" height="140" viewBox="0 0 140 140">' + circles + '<text x="70" y="74" text-anchor="middle" font-size="18" font-weight="700" fill="var(--text)">' + total + '</text><text x="70" y="90" text-anchor="middle" font-size="9" fill="var(--muted)">TOTAL</text></svg><div class="donut-legend">' + legend + '</div></div>';
  }

  // ---- Routing: #/overview, #/page/<pageKey>, #/spec/<spec path> ----
  function safeDecode(s){ try { return decodeURIComponent(s); } catch(e){ return s; } }
  function parseHash(){
    var h = location.hash.replace(/^#\\/?/, '');
    state.route = 'overview'; state.pageKey = null; state.specKey = null;
    if(h.indexOf('page/') === 0){
      state.route = 'page'; state.pageKey = safeDecode(h.slice(5));
    } else if(h.indexOf('spec/') === 0){
      var fp = safeDecode(h.slice(5));
      if(files[fp]){ state.route = 'spec'; state.specKey = fp; state.pageKey = files[fp].pageKey; }
    }
  }
  window.addEventListener('hashchange', function(){ parseHash(); state.page = 1; renderWithLoader(); });

  // ---- Sidebar nav: site > product > module > page > spec file ----
  function navGroup(label, gkey, inner){
    var c = state.collapsed[gkey];
    return '<div class="nav-group"><div class="nav-group-label" data-toggle="group" data-gkey="' + escHtml(gkey) + '" title="' + escHtml(label) + '">' +
      '<span class="caret' + (c ? '' : ' open') + '">▶</span><span class="nav-label">' + escHtml(label) + '</span></div>' +
      '<div class="nav-children' + (c ? ' collapsed' : '') + '">' + inner + '</div></div>';
  }
  function dotFor(fail, skip, pass){ return fail ? 'fail' : (skip && !pass ? 'mixed' : 'pass'); }

  function renderNav(){
    var nav = byId('nav'), f = state.navFilter;
    var html = '<div class="nav-item overview' + (state.route==='overview' ? ' active' : '') + '" data-nav="overview"><span>📊</span><span class="nav-label">Overview</span><span class="count">' + allTests.length + '</span></div>';

    var tree = {};
    Object.keys(pages).forEach(function(key){
      var p = pages[key];
      var pageHit = !f || key.toLowerCase().indexOf(f) !== -1;
      var specList = pageHit ? p.files : p.files.filter(function(fp){ return files[fp].name.toLowerCase().indexOf(f) !== -1; });
      if(!pageHit && !specList.length) return;
      var s = p.path[0], pr = p.path[1], m = p.path[2];
      if(!tree[s]) tree[s] = {};
      if(!tree[s][pr]) tree[s][pr] = {};
      if(!tree[s][pr][m]) tree[s][pr][m] = [];
      tree[s][pr][m].push({ p:p, specs:specList, pageHit:pageHit });
    });

    Object.keys(tree).sort().forEach(function(site){
      var siteHtml = '';
      Object.keys(tree[site]).sort().forEach(function(product){
        var prodHtml = '';
        Object.keys(tree[site][product]).sort().forEach(function(module){
          var modHtml = '';
          tree[site][product][module].forEach(function(entry){
            var p = entry.p;
            var open = state.open[p.key];
            if(open === undefined) open = (state.route !== 'overview' && state.pageKey === p.key) || (!!f && !entry.pageHit);
            var active = state.route === 'page' && state.pageKey === p.key ? ' active' : '';
            modHtml += '<div class="nav-item page-item' + active + '" data-nav="page" data-key="' + escHtml(p.key) + '" title="' + escHtml(p.path.join(' / ')) + '">' +
              '<span class="caret-btn' + (open ? ' open' : '') + '" data-toggle-page="' + escHtml(p.key) + '" data-open="' + (open ? '1' : '0') + '">▶</span>' +
              '<span class="dot ' + dotFor(p.fail, p.skip, p.pass) + '"></span><span class="nav-label">' + escHtml(p.name) + '</span>' +
              '<span class="count">' + (p.pass + p.fail + p.skip) + '</span></div>';
            if(open){
              modHtml += '<div class="nav-specs">';
              entry.specs.forEach(function(fp){
                var fi = files[fp];
                var sa = state.route === 'spec' && state.specKey === fp ? ' active' : '';
                modHtml += '<div class="nav-item spec-item' + sa + '" data-nav="spec" data-key="' + escHtml(fp) + '" title="' + escHtml(fp) + '">' +
                  '<span class="dot ' + dotFor(fi.fail, fi.skip, fi.pass) + '"></span><span class="nav-label">' + escHtml(fi.name) + '</span>' +
                  '<span class="count">' + fi.list.length + '</span></div>';
              });
              modHtml += '</div>';
            }
          });
          prodHtml += navGroup(module, site + '/' + product + '/' + module, modHtml);
        });
        siteHtml += navGroup(product, site + '/' + product, prodHtml);
      });
      html += navGroup(site, site, siteHtml);
    });
    nav.innerHTML = html;
  }

  byId('nav').addEventListener('click', function(e){
    var el = e.target.closest('[data-toggle-page]');
    if(el){
      state.open[el.getAttribute('data-toggle-page')] = el.getAttribute('data-open') !== '1';
      renderNav();
      return;
    }
    el = e.target.closest('[data-toggle="group"]');
    if(el){
      var gk = el.getAttribute('data-gkey');
      state.collapsed[gk] = !state.collapsed[gk];
      var nx = el.nextElementSibling;
      if(nx) nx.classList.toggle('collapsed');
      var cr = el.querySelector('.caret');
      if(cr) cr.classList.toggle('open');
      return;
    }
    el = e.target.closest('[data-nav]');
    if(!el) return;
    var kind = el.getAttribute('data-nav'), target;
    if(kind === 'overview') target = '#/overview';
    else if(kind === 'page'){
      var key = el.getAttribute('data-key');
      state.open[key] = true;
      target = '#/page/' + encodeURIComponent(key);
    } else target = '#/spec/' + encodeURIComponent(el.getAttribute('data-key'));
    if(location.hash === target) renderNav(); else location.hash = target;
  });

  // ---- Slowest + failed lists (computed once, only when the overview is shown) ----
  var slowCache = null, failCache = null;
  function isFailed(t){ return t.status !== 'Pass' && t.status !== 'Skipped'; }
  function getSlowest(){
    if(!slowCache){
      slowCache = allTests.filter(function(t){ return t.duration > 0; })
        .sort(function(a, b){ return b.duration - a.duration; }).slice(0, 10);
    }
    return slowCache;
  }
  function getFailed(){
    if(!failCache){
      var all = allTests.filter(isFailed);
      all.sort(function(a, b){ return (Date.parse(b.startedAt || '') || 0) - (Date.parse(a.startedAt || '') || 0); });
      failCache = { count:all.length, top:all.slice(0, 10) };
    }
    return failCache;
  }
  function rankRow(t, n, valHtml, tip){
    return '<div class="rank-row" tabindex="0" data-id="' + t.id + '" title="' + escHtml(tip) + '"><span class="rank-n">' + n + '</span>' +
      '<span class="rank-main"><span class="rank-name">' + escHtml(t.title) + '</span><span class="rank-sub">' + escHtml(t.testFile) + '</span></span>' +
      '<span class="rank-val">' + valHtml + '</span></div>';
  }

  // ---- Overview page ----
  function kpi(label, value, cls){
    return '<div class="kpi"><div class="kpi-label">' + escHtml(label) + '</div><div class="kpi-value ' + cls + '">' + escHtml(value) + '</div></div>';
  }

  function renderOverview(){
    var s = getSummary(allTests);
    var moduleSet = new Set();
    Object.keys(pages).forEach(function(k){ moduleSet.add(pages[k].path[2]); });

    var html = '<div class="kpi-grid">';
    html += kpi('Total Test Cases', s.total, '');
    html += kpi('Passed', s.pass, 'pass');
    html += kpi('Failed', s.fail, 'fail');
    html += kpi('Skipped', s.skip, 'skip');
    html += kpi('Total Modules', moduleSet.size, '');
    html += kpi('Pass Rate', pct(s.pass, s.total) + '%', 'pass');
    html += kpi('Fail Rate', pct(s.fail, s.total) + '%', 'fail');
    html += kpi('Last Execution', fmtDateTime(s.lastExec), '');
    html += '</div>';

    html += compareHtml(Object.keys(files));

    html += '<div class="chart-row">';
    html += '<div class="chart-card"><h3>Pass vs Fail Summary</h3>' + donutSvg(s.pass, s.fail, s.skip) + '</div>';
    html += '<div class="chart-card"><h3>Pages Summary</h3><div class="table-scroll small">';
    html += '<table style="font-size:12px" id="pagesTable"><thead><tr><th>Page</th><th>Total</th><th>Pass</th><th>Fail</th><th>Skip</th><th>Pass %</th></tr></thead><tbody>';
    Object.keys(pages).sort().forEach(function(key){
      var p = pages[key];
      var total = p.pass + p.fail + p.skip;
      html += '<tr class="clickable" data-pgkey="' + escHtml(key) + '"><td>' + escHtml(p.name) + '</td><td>' + total + '</td><td style="color:var(--pass)">' + p.pass + '</td><td style="color:var(--fail)">' + p.fail + '</td><td style="color:var(--skip)">' + p.skip + '</td><td>' + pct(p.pass, total) + '%</td></tr>';
    });
    html += '</tbody></table></div></div></div>';

    // Top 10 slowest + recent failed
    var slow = getSlowest(), failed = getFailed();
    html += '<div class="chart-row">';
    html += '<div class="chart-card"><h3>Top 10 Slowest Tests</h3>';
    if(!slow.length) html += '<div class="muted">No duration data yet.</div>';
    slow.forEach(function(t, i){ html += rankRow(t, i + 1, fmtDur(t.duration), t.filePath); });
    html += '</div>';
    html += '<div class="chart-card"><h3>Recent Failed Tests <span class="count-pill">' + failed.count + ' failed</span></h3>';
    if(!failed.top.length) html += '<div class="muted">No failed tests.</div>';
    failed.top.forEach(function(t, i){
      var tip = stripAnsi(t.errorMessage || 'No error message recorded.').slice(0, 500);
      html += rankRow(t, i + 1, '<span class="status-badge fail">' + escHtml(t.status) + '</span>', tip);
    });
    html += '</div></div>';

    byId('content').innerHTML = html;
    byId('pageTitle').textContent = 'Overview';
    byId('breadcrumb').textContent = 'All Modules';
  }

  // ---- Page / spec detail ----
  // renderPage() builds the shell once; renderTableOnly() re-renders just the rows + pager
  // on search/filter/page changes so the search box keeps focus.
  function getScopeTests(){
    if(state.route === 'spec') return files[state.specKey].list;
    return pages[state.pageKey].tests;
  }

  function applyTestFilters(tests){
    var q = state.search.toLowerCase();
    return tests.filter(function(t){
      if(state.filter === 'pass' && t.status !== 'Pass') return false;
      if(state.filter === 'fail' && !isFailed(t)) return false;
      if(state.filter === 'skip' && t.status !== 'Skipped') return false;
      if(q){
        var hay = (t.title + ' ' + (t.errorMessage||'')).toLowerCase();
        if(hay.indexOf(q) === -1) return false;
      }
      return true;
    });
  }

  function pagerHtml(cur, total){
    var nums = [], last = 0;
    for(var i = 1; i <= total; i++){
      if(i === 1 || i === total || (i >= cur - 2 && i <= cur + 2)){
        if(last && i - last > 1) nums.push('gap');
        nums.push(i); last = i;
      }
    }
    var h = '<button class="page-btn" data-pg="prev"' + (cur <= 1 ? ' disabled' : '') + '>‹ Prev</button>';
    nums.forEach(function(n){
      h += n === 'gap' ? '<span class="muted">…</span>'
        : '<button class="page-btn' + (n === cur ? ' active' : '') + '" data-pg="' + n + '">' + n + '</button>';
    });
    return h + '<button class="page-btn" data-pg="next"' + (cur >= total ? ' disabled' : '') + '>Next ›</button>';
  }

  function renderTableOnly(){
    var filtered = applyTestFilters(getScopeTests());
    var totalPages = Math.max(1, Math.ceil(filtered.length / state.pageSize));
    state.totalPages = totalPages;
    if(state.page > totalPages) state.page = 1;
    var start = (state.page - 1) * state.pageSize;
    var slice = filtered.slice(start, start + state.pageSize);
    var showSpec = state.route !== 'spec';

    var tbody = byId('tbody');
    if(!slice.length){
      tbody.innerHTML = '<tr><td colspan="' + (showSpec ? 7 : 6) + '" class="empty">No test cases match the current filter.</td></tr>';
    } else {
      tbody.innerHTML = slice.map(function(t){
        var errCell = t.errorMessage
          ? '<span class="err-link" data-eid="' + t.id + '">View Error</span>'
          : '<span class="muted">-</span>';
        return '<tr class="clickable" tabindex="0" data-id="' + t.id + '"><td class="test-name">' + escHtml(t.title) + '</td>' +
          (showSpec ? '<td class="spec-cell" title="' + escHtml(t.filePath) + '">' + escHtml(t.testFile) + '</td>' : '') +
          '<td><span class="status-badge ' + statusClass(t.status) + '">' + escHtml(t.status) + '</span></td>' +
          '<td>' + fmtDate(t.startedAt) + '</td>' +
          '<td>' + fmtDuration(t.duration) + '</td>' +
          '<td>' + (t.retries||0) + '</td>' +
          '<td>' + errCell + '</td></tr>';
      }).join('');
    }

    byId('pagination').innerHTML = '<span>Showing ' + (filtered.length ? start+1 : 0) + '-' + Math.min(start+state.pageSize, filtered.length) +
      ' of ' + filtered.length + '</span><div class="page-btns">' + pagerHtml(state.page, totalPages) + '</div>';
  }

  function specTableHtml(p){
    var h = '<details class="spec-list"><summary>Spec Files (' + p.files.length + ')</summary><div class="table-scroll small"><table><thead><tr>' +
      '<th>Spec File</th><th>Total</th><th>Passed</th><th>Failed</th><th>Skipped</th><th>Pass %</th><th>Last Run</th></tr></thead><tbody>';
    p.files.forEach(function(fp){
      var fi = files[fp], total = fi.list.length;
      h += '<tr class="clickable" tabindex="0" data-spec="' + escHtml(fp) + '"><td class="test-name">' + escHtml(fi.name) + '</td><td>' + total +
        '</td><td style="color:var(--pass)">' + fi.pass + '</td><td style="color:var(--fail)">' + fi.fail +
        '</td><td style="color:var(--skip)">' + fi.skip + '</td><td>' + pct(fi.pass, total) + '%</td><td>' + fmtDate(fi.lastRunAt) + '</td></tr>';
    });
    return h + '</tbody></table></div></details>';
  }

  function renderPage(){
    var p = pages[state.pageKey];
    if(!p){ renderOverview(); return; }
    var isSpec = state.route === 'spec';
    var fi = isSpec ? files[state.specKey] : null;
    var tests = getScopeTests();
    var s = getSummary(tests);
    var lastRun = isSpec ? (Date.parse(fi.lastRunAt || '') || s.lastExec) : p.lastRun;
    var title = isSpec ? fi.name : p.name;
    var crumb = p.path.join(' / ') + (isSpec ? ' / ' + fi.name : '');

    var html = '';
    if(isSpec) html += '<a class="back-link" href="#/page/' + encodeURIComponent(p.key) + '">‹ All ' + escHtml(p.name) + ' tests</a>';
    html += '<div class="page-head"><div class="page-head-title"><h2>' + escHtml(title) + '</h2><div class="muted">' + escHtml(crumb) + '</div></div><div class="stats">';
    html += '<div class="stat"><span class="stat-lbl">Total</span><span class="stat-val">' + s.total + '</span></div>';
    html += '<div class="stat"><span class="stat-lbl">Passed</span><span class="stat-val" style="color:var(--pass)">' + s.pass + '</span></div>';
    html += '<div class="stat"><span class="stat-lbl">Failed</span><span class="stat-val" style="color:var(--fail)">' + s.fail + '</span></div>';
    html += '<div class="stat"><span class="stat-lbl">Skipped</span><span class="stat-val" style="color:var(--skip)">' + s.skip + '</span></div>';
    html += '<div class="stat"><span class="stat-lbl">Pass %</span><span class="stat-val">' + pct(s.pass, s.total) + '%</span></div>';
    html += '<div class="stat"><span class="stat-lbl">Last Run</span><span class="stat-val">' + escHtml(fmtDateTime(lastRun)) + '</span></div>';
    html += '</div></div>';

    html += compareHtml(isSpec ? [state.specKey] : p.files);
    if(!isSpec) html += specTableHtml(p);

    html += '<div class="controls">';
    html += '<input type="text" id="testSearch" placeholder="' + (isSpec ? 'Search in ' + escHtml(fi.name) + '…' : 'Search test case…') + '" value="' + escHtml(state.search) + '" autocomplete="off" />';
    html += '<div class="btn-group">';
    html += '<button class="btn-filter' + (state.filter==='all'?' active':'') + '" data-f="all">All</button>';
    html += '<button class="btn-filter' + (state.filter==='pass'?' active':'') + '" data-f="pass">Pass</button>';
    html += '<button class="btn-filter' + (state.filter==='fail'?' active':'') + '" data-f="fail">Fail</button>';
    html += '<button class="btn-filter' + (state.filter==='skip'?' active':'') + '" data-f="skip">Skipped</button>';
    html += '</div>';
    html += '<button class="btn" id="exportCsv">Export CSV</button>';
    html += '<button class="btn" id="exportXlsx">Export Excel</button>';
    html += '</div>';

    html += '<div class="table-wrap"><div class="table-scroll"><table><thead><tr><th>Test Case</th>' + (isSpec ? '' : '<th>Spec File</th>') +
      '<th>Status</th><th>Last Run</th><th>Duration</th><th>Retries</th><th>Error</th></tr></thead><tbody id="tbody"></tbody></table></div>';
    html += '<div class="pagination" id="pagination"></div></div>';

    byId('content').innerHTML = html;
    byId('pageTitle').textContent = title;
    byId('breadcrumb').textContent = crumb;
    renderTableOnly();
    byId('testSearch').focus();
  }

  // ---- Error modal (kept) ----
  var modal = byId('errorModal');
  byId('modalClose').addEventListener('click', function(){ modal.classList.remove('open'); });
  modal.addEventListener('click', function(e){ if(e.target === modal) modal.classList.remove('open'); });
  function showError(msg, stack){
    byId('errorContent').textContent = (msg||'') + (stack ? '\\n\\n--- Stack Trace ---\\n' + stack : '');
    modal.classList.add('open');
  }

  // ---- Test case detail drawer ----
  var drawer = byId('drawer'), drawerOverlay = byId('drawerOverlay');
  function closeDrawer(){
    drawer.classList.remove('open'); drawerOverlay.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
  }
  function drawerRow(k, v){ return '<div class="d-row"><span class="d-k">' + k + '</span><span class="d-v">' + v + '</span></div>'; }
  function openDrawer(id){
    var t = allTests[id];
    if(!t) return;
    var file = t.filePath.split('/').pop();
    var html = drawerRow('Test Name', escHtml(t.title)) +
      drawerRow('Spec File', escHtml(file) + '<div class="muted">' + escHtml(t.filePath) + '</div>') +
      drawerRow('Status', '<span class="status-badge ' + statusClass(t.status) + '">' + escHtml(t.status) + '</span>') +
      drawerRow('Duration', t.duration ? fmtDur(t.duration) : '-') +
      drawerRow('Retry Count', String(t.retries || 0)) +
      drawerRow('Last Run Time', escHtml(t.startedAt ? new Date(t.startedAt).toLocaleString() : '-')) +
      '<div class="d-k">Error Message</div><pre class="d-pre" id="dErr"></pre>' +
      '<div class="d-k">Stack Trace</div><pre class="d-pre" id="dStack"></pre>';
    byId('drawerBody').innerHTML = html;
    byId('dErr').textContent = stripAnsi(t.errorMessage) || 'No error recorded.';
    byId('dStack').textContent = stripAnsi(t.stackTrace) || 'No stack trace recorded.';
    drawer.classList.add('open'); drawerOverlay.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
    byId('drawerClose').focus();
  }
  byId('drawerClose').addEventListener('click', closeDrawer);
  drawerOverlay.addEventListener('click', closeDrawer);
  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape'){ closeDrawer(); modal.classList.remove('open'); }
  });

  // ---- Exports ----
  var EXPORT_HEAD = ['Site','Product','Module','Page','Test File','Test Case','Status','Duration(ms)','Started At','Retries','Error'];

  function exportCsv(tests){
    var headers = ['Site','Product','Module','Page','Test File','Test Case','Status','Duration(ms)','Started At','Error'];
    var rows = tests.map(function(t){
      return [t.site||'', t.product||'', t.module||'', t.page||'', t.testFile||'', t.title||'', t.status||'', t.duration||0, t.startedAt||'', (t.errorMessage||'').replace(/\\n/g,' ')];
    });
    function csvEsc(v){ v = String(v==null?'':v).replace(/"/g,'""'); return /[",\\n]/.test(v) ? '"'+v+'"' : v; }
    var csv = headers.map(csvEsc).join(',') + '\\n' + rows.map(function(r){ return r.map(csvEsc).join(','); }).join('\\n');
    download(new Blob([csv], {type:'text/csv;charset=utf-8;'}), 'master-report.csv');
  }

  function download(blob, name){
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name; a.click();
    setTimeout(function(){ URL.revokeObjectURL(a.href); }, 500);
  }

  // Minimal .xlsx writer: a stored (uncompressed) zip of the SpreadsheetML parts. No library.
  var crcTable = null;
  function crc32(b){
    if(!crcTable){
      crcTable = new Uint32Array(256);
      for(var n = 0; n < 256; n++){
        var k = n;
        for(var j = 0; j < 8; j++) k = (k & 1) ? (0xEDB88320 ^ (k >>> 1)) : (k >>> 1);
        crcTable[n] = k >>> 0;
      }
    }
    var c = 0xFFFFFFFF;
    for(var i = 0; i < b.length; i++) c = crcTable[(c ^ b[i]) & 255] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }

  function zipStore(entries, mime){
    var enc = new TextEncoder(), chunks = [], central = [], offset = 0;
    entries.forEach(function(e){
      var name = enc.encode(e.name), data = enc.encode(e.text);
      var crc = crc32(data), size = data.length;
      var lh = new DataView(new ArrayBuffer(30));
      lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true);
      lh.setUint16(8, 0, true); lh.setUint16(10, 0, true); lh.setUint16(12, 0x21, true);
      lh.setUint32(14, crc, true); lh.setUint32(18, size, true); lh.setUint32(22, size, true);
      lh.setUint16(26, name.length, true); lh.setUint16(28, 0, true);
      chunks.push(new Uint8Array(lh.buffer), name, data);
      var ch = new DataView(new ArrayBuffer(46));
      ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true);
      ch.setUint16(10, 0, true); ch.setUint16(12, 0, true); ch.setUint16(14, 0x21, true);
      ch.setUint32(16, crc, true); ch.setUint32(20, size, true); ch.setUint32(24, size, true);
      ch.setUint16(28, name.length, true); ch.setUint16(30, 0, true); ch.setUint16(32, 0, true);
      ch.setUint16(34, 0, true); ch.setUint16(36, 0, true); ch.setUint32(38, 0, true); ch.setUint32(42, offset, true);
      central.push(new Uint8Array(ch.buffer), name);
      offset += 30 + name.length + size;
    });
    var cdSize = 0;
    central.forEach(function(c){ cdSize += c.length; });
    var end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true); end.setUint16(4, 0, true); end.setUint16(6, 0, true);
    end.setUint16(8, entries.length, true); end.setUint16(10, entries.length, true);
    end.setUint32(12, cdSize, true); end.setUint32(16, offset, true); end.setUint16(20, 0, true);
    return new Blob(chunks.concat(central, [new Uint8Array(end.buffer)]), {type:mime});
  }

  function xe(v){
    var s = String(v == null ? '' : v).slice(0, 32000), o = '';
    for(var i = 0; i < s.length; i++){
      var c = s.charCodeAt(i);
      if(c < 32 && c !== 9 && c !== 10 && c !== 13) continue;
      var ch = s.charAt(i);
      o += ch === '&' ? '&amp;' : ch === '<' ? '&lt;' : ch === '>' ? '&gt;' : ch === '"' ? '&quot;' : ch;
    }
    return o;
  }
  function cellText(ref, text, style){
    return '<c r="' + ref + '" t="inlineStr" s="' + style + '"><is><t xml:space="preserve">' + xe(text) + '</t></is></c>';
  }
  function cellNum(ref, n){ return '<c r="' + ref + '"><v>' + (Number(n) || 0) + '</v></c>'; }

  function exportXlsx(tests, scopeName){
    var cols = EXPORT_HEAD.length;
    var rows = '<row r="1">' + EXPORT_HEAD.map(function(h, i){ return cellText(String.fromCharCode(65 + i) + '1', h, 1); }).join('') + '</row>';
    tests.forEach(function(t, idx){
      var r = idx + 2, st = statusClass(t.status) === 'pass' ? 2 : statusClass(t.status) === 'skip' ? 4 : 3;
      rows += '<row r="' + r + '">' +
        cellText('A' + r, t.site, 0) + cellText('B' + r, t.product, 0) + cellText('C' + r, t.module, 0) + cellText('D' + r, t.page, 0) +
        cellText('E' + r, t.testFile, 0) + cellText('F' + r, t.title, 0) + cellText('G' + r, t.status, st) + cellNum('H' + r, t.duration) +
        cellText('I' + r, t.startedAt, 0) + cellNum('J' + r, t.retries) + cellText('K' + r, stripAnsi(t.errorMessage), 0) + '</row>';
    });
    var widths = [16, 16, 16, 18, 26, 50, 12, 14, 26, 9, 60];
    var colsXml = '<cols>' + widths.map(function(w, i){ return '<col min="' + (i+1) + '" max="' + (i+1) + '" width="' + w + '" customWidth="1"/>'; }).join('') + '</cols>';
    var NS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
    var REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
    var sheet = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="' + NS + '"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>' +
      colsXml + '<sheetData>' + rows + '</sheetData><autoFilter ref="A1:' + String.fromCharCode(64 + cols) + (tests.length + 1) + '"/></worksheet>';
    var styles = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="' + NS + '">' +
      '<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><color rgb="FFFFFFFF"/><sz val="11"/><name val="Calibri"/></font></fonts>' +
      '<fills count="6"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>' +
      '<fill><patternFill patternType="solid"><fgColor rgb="FF1F2937"/></patternFill></fill>' +
      '<fill><patternFill patternType="solid"><fgColor rgb="FFDCFCE7"/></patternFill></fill>' +
      '<fill><patternFill patternType="solid"><fgColor rgb="FFFEE2E2"/></patternFill></fill>' +
      '<fill><patternFill patternType="solid"><fgColor rgb="FFFEF3C7"/></patternFill></fill></fills>' +
      '<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>' +
      '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
      '<cellXfs count="5"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>' +
      '<xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/>' +
      '<xf numFmtId="0" fontId="0" fillId="3" borderId="0" xfId="0" applyFill="1"/>' +
      '<xf numFmtId="0" fontId="0" fillId="4" borderId="0" xfId="0" applyFill="1"/>' +
      '<xf numFmtId="0" fontId="0" fillId="5" borderId="0" xfId="0" applyFill="1"/></cellXfs></styleSheet>';
    var entries = [
      { name:'[Content_Types].xml', text:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>' },
      { name:'_rels/.rels', text:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="' + REL + '/officeDocument" Target="xl/workbook.xml"/></Relationships>' },
      { name:'xl/workbook.xml', text:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="' + NS + '" xmlns:r="' + REL + '"><sheets><sheet name="Test Cases" sheetId="1" r:id="rId1"/></sheets></workbook>' },
      { name:'xl/_rels/workbook.xml.rels', text:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="' + REL + '/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="' + REL + '/styles" Target="styles.xml"/></Relationships>' },
      { name:'xl/styles.xml', text:styles },
      { name:'xl/worksheets/sheet1.xml', text:sheet }
    ];
    var safe = String(scopeName || 'report').replace(/[^A-Za-z0-9_-]+/g, '_');
    download(zipStore(entries, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'), 'master-report-' + safe + '.xlsx');
  }

  // ---- Delegated events for the content area (attached once) ----
  var content = byId('content');
  function go(hash){ location.hash = hash; }

  content.addEventListener('click', function(e){
    var t = e.target, el;
    if((el = t.closest('.err-link'))){
      var et = allTests[+el.getAttribute('data-eid')];
      if(et) showError(et.errorMessage, et.stackTrace);
      return;
    }
    if((el = t.closest('[data-pg]'))){
      var v = el.getAttribute('data-pg');
      if(v === 'prev') state.page = Math.max(1, state.page - 1);
      else if(v === 'next') state.page = Math.min(state.totalPages, state.page + 1);
      else state.page = parseInt(v, 10);
      renderTableOnly();
      return;
    }
    if((el = t.closest('.btn-filter'))){
      state.filter = el.getAttribute('data-f');
      state.page = 1;
      content.querySelectorAll('.btn-filter').forEach(function(x){ x.classList.remove('active'); });
      el.classList.add('active');
      renderTableOnly();
      return;
    }
    if(t.closest('#exportCsv')){ exportCsv(applyTestFilters(getScopeTests())); return; }
    if(t.closest('#exportXlsx')){
      exportXlsx(applyTestFilters(getScopeTests()), state.route === 'spec' ? files[state.specKey].name : pages[state.pageKey].name);
      return;
    }
    if((el = t.closest('[data-spec]'))){
      state.open[state.pageKey] = true;
      go('#/spec/' + encodeURIComponent(el.getAttribute('data-spec')));
      return;
    }
    if((el = t.closest('[data-pgkey]'))){ go('#/page/' + encodeURIComponent(el.getAttribute('data-pgkey'))); return; }
    if((el = t.closest('[data-id]'))){ openDrawer(+el.getAttribute('data-id')); }
  });
  content.addEventListener('keydown', function(e){
    if(e.key !== 'Enter') return;
    var el = e.target.closest('[data-id], [data-spec]');
    if(el) el.click();
  });
  content.addEventListener('input', function(e){
    if(e.target.id === 'testSearch'){
      state.search = e.target.value;
      state.page = 1;
      renderTableOnly();
    }
  });

  // ---- Render dispatcher ----
  function render(){
    renderNav();
    if(state.route === 'overview') renderOverview();
    else renderPage();
  }

  // ---- Init ----
  parseHash();
  renderWithLoader();
})();
`;