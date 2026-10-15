/**
 * Report Utilities
 * Helper functions for aggregation, formatting, and calculations.
 */
import {
  TestRecord,
  TestStatus,
  PageAggregate,
  ModuleAggregate,
  DashboardSummary,
  ExecutionReport,
  ExecutionMeta,
  CoverageRecord,
  ExecutionTrendPoint,
  Category,
  LogEntry
} from './report-models';

export function normalizeStatus(s: string): TestStatus {
  const v = (s || '').toLowerCase();
  if (v === 'passed') return 'Pass';
  if (v === 'failed') return 'Failed';
  if (v === 'skipped') return 'Skipped';
  if (v === 'timedout') return 'TimedOut';
  if (v === 'interrupted') return 'Interrupted';
  return 'Failed';
}

export function isPassing(s: TestStatus): boolean {
  return s === 'Pass';
}

export function isFailing(s: TestStatus): boolean {
  return s === 'Failed' || s === 'TimedOut' || s === 'Interrupted';
}

export function isSkipped(s: TestStatus): boolean {
  return s === 'Skipped';
}

export function safeDiv(n: number, d: number): number {
  if (!d) return 0;
  return Math.round((n / d) * 10000) / 100;
}

export function formatDuration(ms: number): string {
  if (!ms || ms < 0) ms = 0;
  const totalSec = Math.floor(ms / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function formatExecutionDate(d: Date): string {
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

export function formatExecutionTime(d: Date): string {
  let h = d.getHours();
  const m = String(d.getMinutes()).padStart(2, '0');
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${h}:${m} ${ampm}`;
}

export function sanitizeFileName(name: string): string {
  return (name || 'page')
    .replace(/[<>:"/\\|?*\u0000-\u001F]/g, '')
    .replace(/\s+/g, '')
    .trim() || 'page';
}

export function pageToFileName(page: string): string {
  return `${sanitizeFileName(page)}.html`;
}

export function buildSummary(tests: TestRecord[]): DashboardSummary {
  const total = tests.length;
  let passed = 0, failed = 0, skipped = 0;
  let durationMs = 0;
  let totalLogs = 0;
  const pageSet = new Set<string>();
  const moduleSet = new Set<string>();

  for (const t of tests) {
    durationMs += t.duration || 0;
    totalLogs += (t.logs?.length || 0);
    if (t.page) pageSet.add(t.page);
    if (t.module) moduleSet.add(t.module);
    if (isPassing(t.status)) passed++;
    else if (isFailing(t.status)) failed++;
    else if (isSkipped(t.status)) skipped++;

  }

  return {
    total,
    passed,
    failed,
    skipped,
    passPct: safeDiv(passed, total),
    failPct: safeDiv(failed, total),
    skipPct: safeDiv(skipped, total),
    durationMs,
    durationFormatted: formatDuration(durationMs),
    pagesCovered: pageSet.size,
    modulesCovered: moduleSet.size,
    totalLogs
  };
}

export function buildModuleAggregates(tests: TestRecord[]): ModuleAggregate[] {
  const map = new Map<string, ModuleAggregate>();
  for (const t of tests) {
    const key = `${t.category}|${t.pageType}|${t.subPageType}|${t.page}|${t.module}|${t.subModule}`;
    if (!map.has(key)) {
      map.set(key, {
        module: t.module,
        subModule: t.subModule,
        page: t.page,
        pageType: t.pageType,
        subPageType: t.subPageType,
        category: t.category,
        total: 0,
        passed: 0,
        failed: 0,
        skipped: 0,
        durationMs: 0,
        tests: []
      });
    }
    const a = map.get(key)!;
    a.total++;
    a.durationMs += t.duration || 0;
    if (isPassing(t.status)) a.passed++;
    else if (isFailing(t.status)) a.failed++;
    else if (isSkipped(t.status)) a.skipped++;
    a.tests.push(t);
  }
  return Array.from(map.values()).sort(
    (a, b) => a.page.localeCompare(b.page) || a.module.localeCompare(b.module)
  );
}

export function buildPageAggregates(tests: TestRecord[]): PageAggregate[] {
  const map = new Map<string, PageAggregate>();
  for (const t of tests) {
    const key = `${t.category}|${t.pageType}|${t.subPageType}|${t.page}`;
    if (!map.has(key)) {
      map.set(key, {
        page: t.page,
        pageType: t.pageType,
        subPageType: t.subPageType,
        category: t.category,
        total: 0,
        passed: 0,
        failed: 0,
        skipped: 0,
        durationMs: 0,
        modules: [],
        tests: []
      });
    }
    const a = map.get(key)!;
    a.total++;
    a.durationMs += t.duration || 0;
    if (isPassing(t.status)) a.passed++;
    else if (isFailing(t.status)) a.failed++;
    else if (isSkipped(t.status)) a.skipped++;
    a.tests.push(t);
  }
  // Add module aggregates
  for (const a of map.values()) {
    a.modules = buildModuleAggregates(a.tests);
  }
  return Array.from(map.values()).sort(
    (a, b) => a.pageType.localeCompare(b.pageType) || a.subPageType.localeCompare(b.subPageType) || a.page.localeCompare(b.page)
  );
}

export function buildCategoryDistribution(tests: TestRecord[]) {
  const map = new Map<string, number>();
  for (const t of tests) {
    const c = t.category || 'Uncategorized';
    map.set(c, (map.get(c) || 0) + 1);
  }
  return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
}

export function buildModuleWiseExecution(modules: ModuleAggregate[]) {
  return modules.map(m => ({
    module: m.subModule ? `${m.module} / ${m.subModule}` : m.module,
    passed: m.passed,
    failed: m.failed,
    skipped: m.skipped
  }));
}

export function buildPageWiseExecution(pages: PageAggregate[]) {
  return pages.map(p => ({
    page: p.page,
    passed: p.passed,
    failed: p.failed,
    skipped: p.skipped
  }));
}

export function buildFailureAnalysis(modules: ModuleAggregate[]) {
  return modules
    .filter(m => m.failed > 0)
    .map(m => ({ module: m.subModule ? `${m.module} / ${m.subModule}` : m.module, failureCount: m.failed }))
    .sort((a, b) => b.failureCount - a.failureCount);
}

export function buildCoverage(modules: ModuleAggregate[]): CoverageRecord[] {
  // For now, every test is considered automated. Coverage = automated / total
  return modules.map(m => ({
    category: m.category,
    pageType: m.pageType,
    subPageType: m.subPageType,
    page: m.page,
    module: m.subModule ? `${m.module} / ${m.subModule}` : m.module,
    totalTestCases: m.total,
    automatedTestCases: m.total,
    coveragePct: safeDiv(m.total, m.total)
  }));
}

export function buildExecutionTrend(tests: TestRecord[]): ExecutionTrendPoint[] {
  const map = new Map<string, ExecutionTrendPoint>();
  for (const t of tests) {
    const d = formatExecutionDate(new Date(t.startedAt || new Date().toISOString()));
    if (!map.has(d)) {
      map.set(d, { executionDate: d, passed: 0, failed: 0, skipped: 0, total: 0 });
    }
    const p = map.get(d)!;
    p.total++;
    if (isPassing(t.status)) p.passed++;
    else if (isFailing(t.status)) p.failed++;
    else if (isSkipped(t.status)) p.skipped++;
  }
  return Array.from(map.values()).sort((a, b) =>
    a.executionDate.localeCompare(b.executionDate)
  );
}

export function buildFullReport(tests: TestRecord[], meta: ExecutionMeta): ExecutionReport {
  const summary = buildSummary(tests);
  const pages = buildPageAggregates(tests);
  const modules = buildModuleAggregates(tests);
  return {
    meta,
    tests,
    summary,
    pages,
    modules,
    categoryDistribution: buildCategoryDistribution(tests),
    moduleWiseExecution: buildModuleWiseExecution(modules),
    pageWiseExecution: buildPageWiseExecution(pages),
    failureAnalysis: buildFailureAnalysis(modules),
    executionTrend: buildExecutionTrend(tests),
    coverage: buildCoverage(modules),
    generatedAt: new Date().toISOString()
  };
}

/**
 * Convert a list of LogEntry into a printable HTML string.
 */
export function logsToHtml(logs: LogEntry[]): string {
  if (!logs || !logs.length) return '<span class="log-empty">No logs captured</span>';
  return logs.map(l => {
    const cls = `log-${(l.level || 'info').toLowerCase()}`;
    const safeMsg = (l.message || '').replace(/[&<>"']/g, ch =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' } as any)[ch]);
    return `<div class="log-line ${cls}"><span class="log-level">${l.level.toUpperCase()}</span><span class="log-msg">${safeMsg}</span></div>`;
  }).join('');
}

export function logsToText(logs: LogEntry[]): string {
  if (!logs || !logs.length) return '';
  return logs.map(l => `[${(l.level || 'INFO').toUpperCase()}] ${l.message}`).join('\n');
}
