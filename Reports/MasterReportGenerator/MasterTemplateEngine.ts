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
 *   - Hash-based routing: #/overview  and  #/page/<encodedPageKey>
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
  --radius:8px;--shadow:0 1px 3px rgba(15,23,42,.06);
}
[data-theme="dark"]{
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
.page-head h2{margin:0 0 4px;font-size:18px;font-weight:600;color:var(--text)}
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
table{width:100%;border-collapse:collapse;font-size:13px}
thead th{background:var(--bg);text-align:left;padding:10px 14px;font-weight:600;color:var(--muted);font-size:11px;text-transform:uppercase;letter-spacing:.03em;border-bottom:1px solid var(--border);white-space:nowrap;position:sticky;top:0}
[data-theme="dark"] thead th{background:#0f172a}
tbody td{padding:10px 14px;border-bottom:1px solid var(--border);color:var(--text);vertical-align:top}
tbody tr:last-child td{border-bottom:none}
tbody tr:hover{background:var(--hover)}
.test-name{font-weight:500;color:var(--text)}
.status-badge{display:inline-flex;align-items:center;gap:5px;padding:3px 10px;border-radius:999px;font-size:11px;font-weight:600;white-space:nowrap}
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
/* Responsive */
@media(max-width:900px){
  .sidebar{position:fixed;left:0;z-index:30;width:250px}
  .sidebar.collapsed{transform:translateX(-100%);width:250px}
  .content{padding:16px}
}
`;

// ---------------------------------------------------------------------------
// Client-side JS — minimal, fast, hash-routed SPA
// ---------------------------------------------------------------------------

const JS = `
(function(){
  'use strict';
  var store = JSON.parse(document.getElementById('reportData').textContent);
  var state = { route:'overview', pageKey:null, filter:'all', search:'', page:1, pageSize:50, navFilter:'' };

  // ---- Theme ----
  var theme = localStorage.getItem('mr-theme') || 'light';
  document.body.setAttribute('data-theme', theme);
  document.getElementById('themeToggle').textContent = theme === 'dark' ? '☀' : '🌙';
  document.getElementById('themeToggle').addEventListener('click', function(){
    theme = theme === 'dark' ? 'light' : 'dark';
    document.body.setAttribute('data-theme', theme);
    localStorage.setItem('mr-theme', theme);
    document.getElementById('themeToggle').textContent = theme === 'dark' ? '☀' : '🌙';
  });

  // ---- Sidebar toggle ----
  document.getElementById('sidebarToggle').addEventListener('click', function(){
    document.getElementById('sidebar').classList.toggle('collapsed');
  });
  document.getElementById('navSearch').addEventListener('input', function(e){
    state.navFilter = e.target.value.toLowerCase().trim();
    renderNav();
  });

  // ---- Build flat index ----
  var allTests = [];
  var pages = {};  // pageKey -> { name, path[], tests[], stats }
  Object.keys(store.files).forEach(function(fp){
    var f = store.files[fp];
    var pageKey = f.site + '/' + f.product + '/' + f.module + '/' + f.page;
    var pagePath = [f.site, f.product, f.module, f.page];
    if(!pages[pageKey]) pages[pageKey] = { key:pageKey, name:f.page, path:pagePath, tests:[], pass:0, fail:0, skip:0, lastRun:null };
    Object.keys(f.tests).forEach(function(title){
      var t = f.tests[title];
      allTests.push({ title:title, status:t.status, duration:t.duration||0, startedAt:t.startedAt,
        errorMessage:t.errorMessage, stackTrace:t.stackTrace, projectName:t.projectName, retries:t.retries||0,
        filePath:fp, testFile:f.testFile, pageKey:pageKey,
        site:f.site, product:f.product, module:f.module, page:f.page });
      pages[pageKey].tests.push(title);
      if(t.status === 'Pass') pages[pageKey].pass++;
      else if(t.status === 'Skipped') pages[pageKey].skip++;
      else pages[pageKey].fail++;
      var ts = Date.parse(t.startedAt || '');
      if(!isNaN(ts) && (!pages[pageKey].lastRun || ts > pages[pageKey].lastRun)) pages[pageKey].lastRun = ts;
    });
  });

  function statusClass(s){ return s === 'Pass' ? 'pass' : s === 'Skipped' ? 'skip' : 'fail'; }

  function escHtml(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]}); }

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
  function fmtDateTime(ts){
    if(!ts) return '-';
    return new Date(ts).toLocaleString();
  }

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

  // ---- Routing ----
  function parseHash(){
    var h = location.hash.replace(/^#\\/?/, '');
    if(!h || h === 'overview'){ state.route = 'overview'; state.pageKey = null; }
    else if(h.indexOf('page/') === 0){ state.route = 'page'; state.pageKey = decodeURIComponent(h.slice(5)); }
    else { state.route = 'overview'; state.pageKey = null; }
  }
  window.addEventListener('hashchange', function(){ parseHash(); state.page = 1; render(); });

  // ---- Sidebar nav ----
  function renderNav(){
    var nav = document.getElementById('nav');
    var overviewActive = state.route==='overview' ? ' active' : '';
    var html = '<div class="nav-item overview' + overviewActive + '" data-nav="overview"><span>📊</span><span>Overview</span><span class="count">' + allTests.length + '</span></div>';

    // Build tree: site -> product -> module -> page
    var tree = {};
    Object.keys(pages).forEach(function(key){
      if(state.navFilter){
        var hay = key.toLowerCase();
        if(hay.indexOf(state.navFilter) === -1) return;
      }
      var p = pages[key];
      var s = p.path[0], pr = p.path[1], m = p.path[2], pg = p.path[3];
      if(!tree[s]) tree[s] = {};
      if(!tree[s][pr]) tree[s][pr] = {};
      if(!tree[s][pr][m]) tree[s][pr][m] = [];
      tree[s][pr][m].push({ key:key, name:pg, pass:p.pass, fail:p.fail, skip:p.skip });
    });

    Object.keys(tree).sort().forEach(function(site){
      html += '<div class="nav-group"><div class="nav-group-label" data-toggle="group"><span class="caret open">▶</span>' + escHtml(site) + '</div><div class="nav-children">';
      Object.keys(tree[site]).sort().forEach(function(product){
        html += '<div class="nav-group"><div class="nav-group-label" data-toggle="group"><span class="caret open">▶</span>' + escHtml(product) + '</div><div class="nav-children">';
        Object.keys(tree[site][product]).sort().forEach(function(module){
          html += '<div class="nav-group"><div class="nav-group-label" data-toggle="group"><span class="caret open">▶</span>' + escHtml(module) + '</div><div class="nav-children">';
          tree[site][product][module].forEach(function(pg){
            var dot = pg.fail ? 'fail' : (pg.skip && !pg.pass ? 'mixed' : 'pass');
            var active = state.route==='page' && state.pageKey === pg.key ? ' active' : '';
            html += '<div class="nav-item' + active + '" data-nav="page" data-key="' + escHtml(pg.key) + '"><span class="dot ' + dot + '"></span><span>' + escHtml(pg.name) + '</span><span class="count">' + (pg.pass+pg.fail+pg.skip) + '</span></div>';
          });
          html += '</div></div>';
        });
        html += '</div></div>';
      });
      html += '</div></div>';
    });
    nav.innerHTML = html;

    // Wire up with event delegation (avoids inline onclick escaping issues)
    nav.querySelectorAll('[data-nav="overview"]').forEach(function(el){
      el.addEventListener('click', function(){ location.hash = '#/overview'; });
    });
    nav.querySelectorAll('[data-nav="page"]').forEach(function(el){
      el.addEventListener('click', function(){ location.hash = '#/page/' + encodeURIComponent(el.getAttribute('data-key')); });
    });
    nav.querySelectorAll('[data-toggle="group"]').forEach(function(el){
      el.addEventListener('click', function(){
        var next = el.nextElementSibling;
        if(next) next.classList.toggle('collapsed');
        var caret = el.querySelector('.caret');
        if(caret) caret.classList.toggle('open');
      });
    });
  }

  // ---- Overview page ----
  function renderOverview(){
    var s = getSummary(allTests);
    var passPct = s.total ? Math.round(s.pass/s.total*100) : 0;
    var failPct = s.total ? Math.round(s.fail/s.total*100) : 0;
    var moduleSet = new Set();
    Object.keys(pages).forEach(function(k){ moduleSet.add(pages[k].path[2]); });

    var html = '';
    // KPI cards
    html += '<div class="kpi-grid">';
    html += kpi('Total Test Cases', s.total, '');
    html += kpi('Passed', s.pass, 'pass');
    html += kpi('Failed', s.fail, 'fail');
    html += kpi('Skipped', s.skip, 'skip');
    html += kpi('Total Modules', moduleSet.size, '');
    html += kpi('Pass Rate', passPct + '%', 'pass');
    html += kpi('Fail Rate', failPct + '%', 'fail');
    html += kpi('Last Execution', fmtDateTime(s.lastExec), '');
    html += '</div>';

    // Summary chart + module list
    html += '<div class="chart-row">';
    html += '<div class="chart-card"><h3>Pass vs Fail Summary</h3>' + donutSvg(s.pass, s.fail, s.skip) + '</div>';
    html += '<div class="chart-card"><h3>Pages Summary</h3>';
    html += '<table style="font-size:12px" id="pagesTable"><thead><tr><th>Page</th><th>Total</th><th>Pass</th><th>Fail</th><th>Skip</th><th>Pass %</th></tr></thead><tbody>';
    Object.keys(pages).sort().forEach(function(key){
      var p = pages[key];
      var total = p.pass + p.fail + p.skip;
      var pct = total ? Math.round(p.pass/total*100) : 0;
      html += '<tr style="cursor:pointer" data-pgkey="' + escHtml(key) + '"><td>' + escHtml(p.name) + '</td><td>' + total + '</td><td style="color:var(--pass)">' + p.pass + '</td><td style="color:var(--fail)">' + p.fail + '</td><td style="color:var(--skip)">' + p.skip + '</td><td>' + pct + '%</td></tr>';
    });
    html += '</tbody></table>';
    html += '</div></div>';

    document.getElementById('content').innerHTML = html;
    document.getElementById('pageTitle').textContent = 'Overview';
    document.getElementById('breadcrumb').textContent = 'All Modules';

    // Wire up page rows
    document.querySelectorAll('#pagesTable tbody tr').forEach(function(row){
      row.addEventListener('click', function(){ location.hash = '#/page/' + encodeURIComponent(row.getAttribute('data-pgkey')); });
    });
  }

  function kpi(label, value, cls){
    return '<div class="kpi"><div class="kpi-label">' + escHtml(label) + '</div><div class="kpi-value ' + cls + '">' + escHtml(value) + '</div></div>';
  }

  // ---- Page detail ----
  // We split rendering into two passes:
  //   1. renderPage()        — builds the page shell (header, controls, table skeleton) ONCE.
  //   2. renderTableOnly()   — re-renders ONLY the tbody + pagination on search/filter/page changes,
  //                            so the search input never loses focus.

  function getPageTests(){
    return allTests.filter(function(t){ return t.pageKey === state.pageKey; });
  }

  function applyTestFilters(tests){
    return tests.filter(function(t){
      if(state.filter === 'pass' && t.status !== 'Pass') return false;
      if(state.filter === 'fail' && t.status !== 'Failed' && t.status !== 'TimedOut' && t.status !== 'Interrupted') return false;
      if(state.filter === 'skip' && t.status !== 'Skipped') return false;
      if(state.search){
        var hay = (t.title + ' ' + (t.errorMessage||'')).toLowerCase();
        if(hay.indexOf(state.search.toLowerCase()) === -1) return false;
      }
      return true;
    });
  }

  function renderTableOnly(){
    var tests = getPageTests();
    var filtered = applyTestFilters(tests);
    var totalPages = Math.max(1, Math.ceil(filtered.length / state.pageSize));
    if(state.page > totalPages) state.page = 1;
    var start = (state.page - 1) * state.pageSize;
    var slice = filtered.slice(start, start + state.pageSize);

    var tbody = document.getElementById('tbody');
    if(!slice.length){
      tbody.innerHTML = '<tr><td colspan="6" class="empty">No test cases match the current filter.</td></tr>';
    } else {
      tbody.innerHTML = slice.map(function(t){
        var errCell = t.errorMessage
          ? '<span class="err-link" data-err="' + encodeURIComponent(JSON.stringify({m:t.errorMessage,s:t.stackTrace})) + '">View Error</span>'
          : '<span class="muted">-</span>';
        return '<tr><td class="test-name">' + escHtml(t.title) + '</td>' +
          '<td><span class="status-badge ' + statusClass(t.status) + '">' + escHtml(t.status) + '</span></td>' +
          '<td>' + fmtDate(t.startedAt) + '</td>' +
          '<td>' + fmtDuration(t.duration) + '</td>' +
          '<td>' + (t.retries||0) + '</td>' +
          '<td>' + errCell + '</td></tr>';
      }).join('');
    }

    // Pagination
    var pag = document.getElementById('pagination');
    var pgHtml = '<span>Showing ' + (filtered.length ? start+1 : 0) + '-' + Math.min(start+state.pageSize, filtered.length) + ' of ' + filtered.length + '</span><div class="page-btns">';
    pgHtml += '<button class="page-btn" data-pg="prev"' + (state.page<=1?' disabled':'') + '>‹ Prev</button>';
    for(var i=1; i<=totalPages && i<=10; i++){
      pgHtml += '<button class="page-btn' + (i===state.page?' active':'') + '" data-pg="' + i + '">' + i + '</button>';
    }
    if(totalPages > 10) pgHtml += '<span class="muted">…' + totalPages + '</span>';
    pgHtml += '<button class="page-btn" data-pg="next"' + (state.page>=totalPages?' disabled':'') + '>Next ›</button>';
    pgHtml += '</div>';
    pag.innerHTML = pgHtml;

    // Wire up (only the elements that were just re-rendered)
    document.querySelectorAll('.page-btn').forEach(function(b){
      b.addEventListener('click', function(){
        var v = b.getAttribute('data-pg');
        if(v === 'prev') state.page = Math.max(1, state.page - 1);
        else if(v === 'next') state.page = Math.min(totalPages, state.page + 1);
        else state.page = parseInt(v, 10);
        renderTableOnly();
      });
    });
    document.querySelectorAll('.err-link').forEach(function(el){
      el.addEventListener('click', function(e){
        e.stopPropagation();
        var d = JSON.parse(decodeURIComponent(el.getAttribute('data-err')));
        showError(d.m, d.s);
      });
    });
  }

  function renderPage(){
    var p = pages[state.pageKey];
    if(!p){ renderOverview(); return; }
    var tests = getPageTests();
    var s = getSummary(tests);
    var passPct = s.total ? Math.round(s.pass/s.total*100) : 0;

    var html = '';
    // Page header
    html += '<div class="page-head"><div><h2>' + escHtml(p.name) + '</h2><div class="muted">' + escHtml(p.path.join(' / ')) + '</div></div><div class="stats">';
    html += '<div class="stat"><span class="stat-lbl">Total</span><span class="stat-val">' + s.total + '</span></div>';
    html += '<div class="stat"><span class="stat-lbl">Passed</span><span class="stat-val" style="color:var(--pass)">' + s.pass + '</span></div>';
    html += '<div class="stat"><span class="stat-lbl">Failed</span><span class="stat-val" style="color:var(--fail)">' + s.fail + '</span></div>';
    html += '<div class="stat"><span class="stat-lbl">Skipped</span><span class="stat-val" style="color:var(--skip)">' + s.skip + '</span></div>';
    html += '<div class="stat"><span class="stat-lbl">Pass %</span><span class="stat-val">' + passPct + '%</span></div>';
    html += '<div class="stat"><span class="stat-lbl">Last Run</span><span class="stat-val">' + escHtml(fmtDateTime(p.lastRun)) + '</span></div>';
    html += '</div></div>';

    // Controls
    html += '<div class="controls">';
    html += '<input type="text" id="testSearch" placeholder="Search test case…" value="' + escHtml(state.search) + '" autocomplete="off" />';
    html += '<div class="btn-group">';
    html += '<button class="btn-filter' + (state.filter==='all'?' active':'') + '" data-f="all">All</button>';
    html += '<button class="btn-filter' + (state.filter==='pass'?' active':'') + '" data-f="pass">Pass</button>';
    html += '<button class="btn-filter' + (state.filter==='fail'?' active':'') + '" data-f="fail">Fail</button>';
    html += '<button class="btn-filter' + (state.filter==='skip'?' active':'') + '" data-f="skip">Skipped</button>';
    html += '</div>';
    html += '<button class="btn" id="exportCsv">Export CSV</button>';
    html += '</div>';

    // Table skeleton (tbody + pagination filled by renderTableOnly)
    html += '<div class="table-wrap"><table><thead><tr><th>Test Case</th><th>Status</th><th>Last Run</th><th>Duration</th><th>Retries</th><th>Error</th></tr></thead><tbody id="tbody"></tbody></table>';
    html += '<div class="pagination" id="pagination"></div></div>';

    document.getElementById('content').innerHTML = html;
    document.getElementById('pageTitle').textContent = p.name;
    document.getElementById('breadcrumb').textContent = p.path.join(' / ');

    // Fill the table (does NOT touch the search input)
    renderTableOnly();

    // Wire up controls ONCE — these elements are not re-rendered by renderTableOnly()
    var searchInput = document.getElementById('testSearch');
    searchInput.addEventListener('input', function(e){
      state.search = e.target.value;
      state.page = 1;
      renderTableOnly();   // only re-render the table, keep focus in the input
    });
    // Restore focus after any re-render of the shell (e.g. filter button clicks call renderPage)
    searchInput.focus();

    document.querySelectorAll('.btn-filter').forEach(function(b){
      b.addEventListener('click', function(){
        state.filter = b.getAttribute('data-f');
        state.page = 1;
        // Update active button visually without full shell rebuild
        document.querySelectorAll('.btn-filter').forEach(function(x){ x.classList.remove('active'); });
        b.classList.add('active');
        renderTableOnly();
      });
    });

    document.getElementById('exportCsv').addEventListener('click', function(){
      var filtered = applyTestFilters(getPageTests());
      exportCsv(filtered);
    });
  }

  // ---- Error modal ----
  var modal = document.getElementById('errorModal');
  document.getElementById('modalClose').addEventListener('click', function(){ modal.classList.remove('open'); });
  modal.addEventListener('click', function(e){ if(e.target === modal) modal.classList.remove('open'); });
  function showError(msg, stack){
    document.getElementById('errorContent').textContent = (msg||'') + (stack ? '\\n\\n--- Stack Trace ---\\n' + stack : '');
    modal.classList.add('open');
  }

  // ---- CSV export ----
  function exportCsv(tests){
    var headers = ['Site','Product','Module','Page','Test File','Test Case','Status','Duration(ms)','Started At','Error'];
    var rows = tests.map(function(t){
      return [t.site||'', t.product||'', t.module||'', t.page||'', t.testFile||'', t.title||'', t.status||'', t.duration||0, t.startedAt||'', (t.errorMessage||'').replace(/\\n/g,' ')];
    });
    function csvEsc(v){ v = String(v==null?'':v).replace(/"/g,'""'); return /[",\\n]/.test(v) ? '"'+v+'"' : v; }
    var csv = headers.map(csvEsc).join(',') + '\\n' + rows.map(function(r){ return r.map(csvEsc).join(','); }).join('\\n');
    var blob = new Blob([csv], {type:'text/csv;charset=utf-8;'});
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'master-report.csv'; a.click();
    setTimeout(function(){ URL.revokeObjectURL(a.href); }, 500);
  }

  // ---- Render dispatcher ----
  function render(){
    renderNav();
    if(state.route === 'overview') renderOverview();
    else renderPage();
  }

  // ---- Init ----
  parseHash();
  render();
})();
`;