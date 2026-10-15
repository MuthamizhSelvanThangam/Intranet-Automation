/**
 * ============================================================================
 * Enterprise HTML Reporter for Playwright + TypeScript
 * ----------------------------------------------------------------------------
 *  - Captures every executed test (status, duration, logs, errors, artifacts)
 *  - Builds a hierarchical model:
 *        Category → Page Type → Sub Page Type → Page → Module → Test Case
 *  - Persists a single JSON source of truth: execution-report.json
 *  - Renders a complete enterprise-grade HTML dashboard at the end:
 *        index.html
 *        execution-report.html
 *        failed-testcases.html
 *        automation-coverage.html
 *        metrics-dashboard.html
 *        pages/<PageName>.html
 *        assets/styles.css
 *        assets/charts.js
 *        assets/navigation.js
 *        assets/search.js
 *        assets/filters.js
 *        assets/report-data.js   (exposes window.__REPORT_DATA__)
 * ============================================================================
 */

import * as fs from 'fs';
import * as path from 'path';
import type {
  Reporter,
  TestCase,
  TestResult,
  FullResult,
  Suite
} from '@playwright/test/reporter';

import { TestRecord, LogEntry, ExecutionMeta } from './Models/ReportModels';
import { buildFullReport, normalizeStatus } from './Models/ReportUtils';
import { generateAllHtml, generateCombinedHtml } from './ReportTemplateEngine';
import {
  resolveModuleName,
  getModuleReportDir,
  registerRun,
  pruneOrphanedReports,
  listAvailableModules,
  loadModuleReports
} from './ModuleRegistry';

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------

/**
 * Active module name for the current run.
 *
 * Driven by `process.env.MODULE` (e.g. `MODULE=BoldBI npx playwright test ...`)
 * and falling back to `'General'` when not supplied.  Each module's HTML
 * report is written to its own folder so a run of one module never overwrites
 * the report of a previously-run module.
 */
const MODULE_NAME = resolveModuleName();

/** Per-module report folder (created on demand). */
const REPORT_DIR = getModuleReportDir(MODULE_NAME);
const ASSETS_DIR = path.join(REPORT_DIR, 'assets');
const PAGES_DIR = path.join(REPORT_DIR, 'pages');
// Canonical artifact stores (per Downloads/ requirement).
const SCREENSHOTS_DIR = path.resolve(process.cwd(), 'Downloads', 'Screenshots');
const VIDEOS_DIR = path.resolve(process.cwd(), 'Downloads', 'Videos');
const TRACES_DIR = path.resolve(process.cwd(), 'Downloads', 'Traces');
// Mirrored artifact folders inside the generated report so the dashboard
// remains a self-contained, portable artifact (relative links resolve
// without needing the Downloads/ folder to be co-located).
const REPORT_SCREENSHOTS_DIR = path.join(REPORT_DIR, 'screenshots');
const REPORT_VIDEOS_DIR = path.join(REPORT_DIR, 'videos');
const REPORT_TRACES_DIR = path.join(REPORT_DIR, 'traces');
const JSON_PATH = path.join(REPORT_DIR, 'execution-report.json');

const ENV = process.env.REPORT_ENV || 'UAT';
const APP = process.env.REPORT_APP || 'Intranet';
const EXEC_TYPE = process.env.REPORT_EXEC_TYPE || 'Full Regression';
const FRAMEWORK = 'Playwright + TypeScript';
const TRIGGERED_BY =
  process.env.REPORT_TRIGGERED_BY ||
  process.env.USERNAME ||
  process.env.USER ||
  'CI';
const BRANCH = process.env.REPORT_BRANCH || process.env.GIT_BRANCH || '';
const BUILD = process.env.REPORT_BUILD || process.env.BUILD_NUMBER || '';

// ---------------------------------------------------------------------------
// Reporter Implementation
// ---------------------------------------------------------------------------

class HtmlReporter implements Reporter {
  private tests: TestRecord[] = [];
  private currentLogs: LogEntry[] = [];
  private currentStdoutBuffer: string = '';
  private startedAt: Date = new Date();

  constructor() {
    this.ensureDirs();
  }

  private ensureDirs() {
    for (const d of [
      REPORT_DIR,
      ASSETS_DIR,
      PAGES_DIR,
      SCREENSHOTS_DIR,
      VIDEOS_DIR,
      TRACES_DIR,
      REPORT_SCREENSHOTS_DIR,
      REPORT_VIDEOS_DIR,
      REPORT_TRACES_DIR
    ]) {
      if (!fs.existsSync(d)) {
        fs.mkdirSync(d, { recursive: true });
      }
    }
  }

  // -----------------------------------------------------------------------
  // Playwright lifecycle hooks
  // -----------------------------------------------------------------------

  onBegin(): void {
    this.tests = [];
    this.currentLogs = [];
    this.currentStdoutBuffer = '';
    this.startedAt = new Date();
  }

  onStdOut(chunk: Buffer | string, test?: TestCase): void {
    const text = (typeof chunk === 'string' ? chunk : chunk.toString()).trimEnd();
    if (!text) return;
    if (test) {
      this.currentLogs.push({ level: 'stdout', message: text });
    }
  }

  onStdErr(chunk: Buffer | string, test?: TestCase): void {
    const text = (typeof chunk === 'string' ? chunk : chunk.toString()).trimEnd();
    if (!text) return;
    if (test) {
      this.currentLogs.push({ level: 'stderr', message: text });
    }
  }

  onTestEnd(test: TestCase, result: TestResult): void {
    const hierarchy = this.collectHierarchy(test);
    const filePath: string = (test as any).location?.file || '';
    const derived = this.deriveSegmentsFromFile(filePath, process.cwd());
    const [category, pageType, subPageType, page, module, subModule] =
      this.resolveHierarchy(hierarchy, test, derived.folders, derived.spec);

    const status = normalizeStatus(result.status);
    const errorMessage = result.error?.message;
    const stackTrace = result.error?.stack;

    const artifacts = this.collectArtifacts(test, result);

    const record: TestRecord = {
      testId: this.testId(test),
      category: category || 'Uncategorized',
      pageType: pageType || 'General',
      subPageType: subPageType || 'General',
      page: page || 'General',
      module: module || 'General',
      subModule: subModule || '',
      moduleName: MODULE_NAME,
      testCase: test.title || 'Untitled',
      status,
      duration: result.duration || 0,
      startedAt: result.startTime?.toISOString() || new Date().toISOString(),
      endedAt: new Date().toISOString(),
      logs: this.currentLogs.slice(),
      errorMessage,
      stackTrace,
      screenshotPath: artifacts.screenshot,
      videoPath: artifacts.video,
      tracePath: artifacts.trace,
      projectName: test.parent?.project?.name,
      retries: result.retry,
      tags: (test as any).tags || []
    };

    this.tests.push(record);
    this.currentLogs = [];
  }

  onEnd(result: FullResult): void {
    const endedAt = new Date();
    const meta: ExecutionMeta = {
      executionId: this.generateExecutionId(),
      executionDate: this.formatDate(this.startedAt),
      executionTime: this.formatTime(this.startedAt),
      environment: ENV,
      application: APP,
      executionType: EXEC_TYPE,
      framework: FRAMEWORK,
      startedAt: this.startedAt.toISOString(),
      endedAt: endedAt.toISOString(),
      durationMs: endedAt.getTime() - this.startedAt.getTime(),
      durationFormatted: this.formatDuration(endedAt.getTime() - this.startedAt.getTime()),
      build: BUILD,
      branch: BRANCH,
      triggeredBy: TRIGGERED_BY
    };

    const report = buildFullReport(this.tests, meta);

    // Attach the LinkValidation data (if the spec wrote it) so the dashboard
    // can render the link-status table on its dedicated page.
    try {
      const linkReportPath = path.join(REPORT_DIR, 'link-validation-report.json');
      if (fs.existsSync(linkReportPath)) {
        const raw = fs.readFileSync(linkReportPath, 'utf-8');
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.columns)) {
          report.linkValidation = parsed;
        }
      }
    } catch (e) {
      console.error('[html-reporter] Failed to load link-validation-report.json:', e);
    }

    try {
      fs.writeFileSync(JSON_PATH, JSON.stringify(report, null, 2), 'utf-8');
    } catch (e) {
      console.error('[html-reporter] Failed to write execution-report.json:', e);
    }

    try {
      generateAllHtml(report, {
        reportDir: REPORT_DIR,
        assetsDir: ASSETS_DIR,
        pagesDir: PAGES_DIR,
        screenshotsDir: SCREENSHOTS_DIR,
        videosDir: VIDEOS_DIR,
        tracesDir: TRACES_DIR
      });
      this.printSummary(report);
    } catch (e) {
      console.error('[html-reporter] Failed to render HTML:', e);
    }

    // ---------------------------------------------------------------------
    // Per-module persistence + Combined dashboard
    //
    //  1. Register the module run so the dashboard knows its source path.
    //  2. Prune orphaned reports whose `tests/<Module>` folder has been
    //     deleted from the project — they automatically disappear from the
    //     dashboard without touching other modules' reports.
    //  3. Rebuild the Combined dashboard so it reflects every currently
    //     available module report (and the one we just wrote).
    // ---------------------------------------------------------------------
    try {
      registerRun(MODULE_NAME);
      const pruned = pruneOrphanedReports();
      if (pruned.length) {
        console.log(`[html-reporter] Pruned orphaned module reports: ${pruned.join(', ')}`);
      }

      const available = listAvailableModules();
      const moduleReports = loadModuleReports(available);
      if (moduleReports.length) {
        generateCombinedHtml({
          reportDir: path.join(path.dirname(REPORT_DIR), 'Combined'),
          modules: moduleReports.map(m => ({ module: m.module, report: m.report }))
        });
      }
    } catch (e) {
      console.error('[html-reporter] Failed to generate Combined report:', e);
    }
  }

  // -----------------------------------------------------------------------
  // Helpers
  // -----------------------------------------------------------------------

  private testId(test: TestCase): string {
    const file = (test as any).location?.file || '';
    const line = (test as any).location?.line || 0;
    return `${path.basename(file || 'spec')}::${test.title}::${line}`;
  }

  /**
   * Walk up the parent chain and collect titles from each Suite.
   * The very first parent is the spec-file Suite, which has a file-path-like
   * title; we keep it but mark it for special handling downstream.
   */
  private collectHierarchy(test: TestCase): string[] {
    const titles: string[] = [];
    let current: Suite | undefined = test.parent as Suite | undefined;
    while (current) {
      if (current.title && current.title.trim() !== '') {
        titles.unshift(current.title);
      }
      current = current.parent as Suite | undefined;
    }
    return titles;
  }

  /**
   * Resolve the 6-level hierarchy:
   *   [Category, PageType, SubPageType, Page, Module, SubModule]
   *
   * Strategy:
   *   1. Walk the parent chain and separate "real" describe-block titles from
   *      the spec-file suite (which has a file-path style title).
   *   2. The describe-block titles form the natural hierarchy, in order.
   *   3. If the chain has no describe blocks (most common case in this
   *      project), derive the hierarchy from the spec file path so the
   *      sidebar shows real folder names instead of "General".
   */
  private resolveHierarchy(
    titles: string[],
    _test: TestCase,
    folders: string[],
    spec: string
  ): string[] {
    // Drop the top-level "project" suite (browser name like "Edge", "chromium")
    // and the root suite – keep only real describe-block titles.
    const describeTitles = titles.filter(
      t => !this.looksLikeFilePath(t) && !this.looksLikeProjectName(t)
    );

    if (describeTitles.length > 0) {
      // Pad with empty strings so we always have 6 slots
      const padded = [...describeTitles, '', '', '', '', '', ''].slice(0, 6);
      const [cat, pt, spt, pg, mod, sm] = padded;
      return [
        cat || 'Uncategorized',
        pt || 'General',
        spt || 'General',
        pg || 'General',
        mod || 'General',
        sm || ''
      ];
    }

    // No describe blocks – derive from spec file path
    return this.mapFoldersToHierarchy(folders, spec);
  }

  private looksLikeProjectName(t: string): boolean {
    if (!t) return false;
    // The top-level project suite in Playwright holds the browser name.
    // Common values: "chromium", "firefox", "webkit", "Edge", "Chrome", "Mobile Chrome"…
    return /^(chromium|firefox|webkit|edge|chrome|msedge|google chrome|microsoft edge|mobile chrome|mobile safari|iphone \d+|pixel \d+|desktop chrome|desktop firefox|desktop safari|desktop edge)$/i.test(
      t.trim()
    );
  }

  private looksLikeFilePath(t: string): boolean {
    if (!t) return false;
    return /[\\/]/.test(t) || /\.(spec|test)\.(ts|js|tsx|jsx|mjs|cjs)$/i.test(t);
  }

  /**
   * Split the spec file path into folder segments and the bare spec name.
   * The path is first resolved relative to the project root (CWD) so that
   * absolute Windows paths like "D:\MST SYNC\...\tests\SiteTests\..." become
   * just ["tests","SiteTests",...].
   *
   * Example:
   *   tests/SiteTests/BoldProducts/BoldBI/Tenants/specs/FilterValidation.spec.ts
   *   -> { folders: ['SiteTests','BoldProducts','BoldBI','Tenants','specs'],
   *        spec:   'FilterValidation' }
   */
  private deriveSegmentsFromFile(filePath: string, projectRoot: string = process.cwd()): {
    folders: string[];
    spec: string;
  } {
    if (!filePath) return { folders: [], spec: '' };

    // Normalize separators
    let normalized = filePath.replace(/\\/g, '/');

    // Make absolute Windows path relative to the project root
    if (/^[a-z]:\//i.test(normalized) && projectRoot) {
      const root = projectRoot.replace(/\\/g, '/').replace(/\/$/, '');
      if (normalized.toLowerCase().startsWith(root.toLowerCase() + '/')) {
        normalized = normalized.slice(root.length + 1);
      } else {
        // try to find a common anchor like "tests" or "e2e"
        const m = normalized.match(/(?:^|\/)(tests|e2e)\b/i);
        if (m) {
          normalized = normalized.slice(normalized.toLowerCase().indexOf(m[1].toLowerCase()));
        }
      }
    }

    const parts = normalized.split('/').filter(Boolean);
    const fileName = parts.pop() || '';
    const spec = fileName.replace(/\.(spec|test)\.(ts|js|tsx|jsx|mjs|cjs)$/i, '');
    // Drop a leading 'tests' / 'e2e' folder
    while (parts.length && /^(tests|e2e)$/i.test(parts[0])) parts.shift();
    // Drop a trailing 'specs' / 'spec' folder
    while (parts.length && /^(specs?|__tests__)$/i.test(parts[parts.length - 1])) parts.pop();
    return { folders: parts, spec };
  }

  /**
   * Map folder segments to the 6-slot hierarchy.
   * Heuristic that produces useful, specific names in the sidebar:
   *
   *   1 segment -> [segment, '', '', spec, '', '']
   *   2         -> [seg1, seg2, '', spec, '', '']
   *   3         -> [seg1, seg2, seg3, spec, '', '']
   *   4         -> [seg1, seg2, seg3, seg4, spec, '']
   *   5+        -> [seg1, seg2, seg3, seg4, join(seg5..n,spec), '']
   */
  private mapFileSegmentsToHierarchy(segments: string[]): string[] {
    void this;
    return this.mapFoldersToHierarchy(segments, '');
  }

  private mapFoldersToHierarchy(folders: string[], spec: string): string[] {
    const f = folders.filter(Boolean);
    if (f.length === 0 && !spec) {
      return ['Uncategorized', 'General', 'General', 'General', 'General', ''];
    }
    if (f.length === 0) {
      return ['Uncategorized', 'General', 'General', spec || 'General', 'General', ''];
    }
    if (f.length === 1) {
      return [f[0], 'General', 'General', spec || 'General', 'General', ''];
    }
    if (f.length === 2) {
      return [f[0], f[1], 'General', spec || 'General', 'General', ''];
    }
    if (f.length === 3) {
      return [f[0], f[1], f[2], spec || 'General', 'General', ''];
    }
    if (f.length === 4) {
      return [f[0], f[1], f[2], f[3], spec || 'General', ''];
    }
    // 5+: first 4 become Category/PageType/SubPageType/Page, rest + spec become Module
    const cat = f[0];
    const pt = f[1];
    const spt = f[2];
    const pg = f[3];
    const mod = [...f.slice(4), spec].filter(Boolean).join(' / ');
    return [cat, pt, spt, pg, mod || 'General', ''];
  }

  private collectArtifacts(test: TestCase, result: TestResult) {
    const artifacts: { screenshot?: string; video?: string; trace?: string } = {};
    try {
      const attachments = (result as any).attachments || [];
      for (const att of attachments) {
        if (!att || !att.path) continue;
        const name = (att.name || '').toLowerCase();
        const ext = path.extname(att.path).toLowerCase();
        if (name.includes('screenshot') || ext === '.png' || ext === '.jpg') {
          artifacts.screenshot = this.copyArtifact(
            att.path,
            SCREENSHOTS_DIR,
            REPORT_SCREENSHOTS_DIR
          );
        } else if (name.includes('video') || ext === '.webm' || ext === '.mp4') {
          artifacts.video = this.copyArtifact(
            att.path,
            VIDEOS_DIR,
            REPORT_VIDEOS_DIR
          );
        } else if (name.includes('trace') || ext === '.zip') {
          artifacts.trace = this.copyArtifact(
            att.path,
            TRACES_DIR,
            REPORT_TRACES_DIR
          );
        }
      }
    } catch {
      // ignore
    }
    return artifacts;
  }

  /**
   * Copy an artifact into:
   *   1. the canonical Downloads/ store (per the framework Downloads/ rule)
   *   2. a mirrored folder inside the generated HTML report so the dashboard
   *      remains portable (relative links resolve without the Downloads/
   *      folder being co-located).
   * Returns the report-relative path (used by the HTML template).
   */
  private copyArtifact(src: string, canonicalDir: string, mirrorDir: string): string | undefined {
    try {
      if (!fs.existsSync(src)) return undefined;
      const baseName = `${Date.now()}_${path.basename(src)}`;

      // 1. Canonical store
      const canonicalDest = path.join(canonicalDir, baseName);
      fs.copyFileSync(src, canonicalDest);

      // 2. Report mirror (used for the relative link)
      const mirrorDest = path.join(mirrorDir, baseName);
      fs.copyFileSync(src, mirrorDest);

      // Report-relative path with forward slashes for URL friendliness
      return path.relative(REPORT_DIR, mirrorDest).replace(/\\/g, '/');
    } catch {
      return undefined;
    }
  }

  private generateExecutionId(): string {
    const d = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    return `EXE_${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}_${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
  }

  private formatDate(d: Date): string {
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${pad(d.getDate())}-${pad(d.getMonth() + 1)}-${d.getFullYear()}`;
  }

  private formatTime(d: Date): string {
    let h = d.getHours();
    const m = String(d.getMinutes()).padStart(2, '0');
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return `${h}:${m} ${ampm}`;
  }

  private formatDuration(ms: number): string {
    if (!ms || ms < 0) ms = 0;
    const s = Math.floor(ms / 1000);
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  }

  private printSummary(report: any) {
    const s = report.summary;
    const combinedDir = path.join(path.dirname(REPORT_DIR), 'Combined');
    // eslint-disable-next-line no-console
    console.log('\n================ HTML REPORT GENERATED ================');
    console.log(`Module         : ${MODULE_NAME}`);
    console.log(`Module report  : ${REPORT_DIR}`);
    console.log(`Open (module)  : ${path.join(REPORT_DIR, 'index.html')}`);
    console.log(`Combined       : ${combinedDir}`);
    console.log(`Open (combined): ${path.join(combinedDir, 'index.html')}`);
    console.log(`Total Tests    : ${s.total}`);
    console.log(`Passed         : ${s.passed}`);
    console.log(`Failed         : ${s.failed}`);
    console.log(`Skipped        : ${s.skipped}`);
    console.log(`Pass %         : ${s.passPct}%`);
    console.log(`Duration       : ${s.durationFormatted}`);
    console.log('========================================================\n');
  }
}

export default HtmlReporter;
