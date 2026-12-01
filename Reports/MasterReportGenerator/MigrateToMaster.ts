/**
 * ============================================================================
 * MigrateToMaster — One-time migration from the old 3-folder layout
 * ----------------------------------------------------------------------------
 * Reads every per-module `execution-report.json` under
 *   Reports/GeneratedReports/HTML/<Module>/execution-report.json
 * and the legacy `Reports/GeneratedReports/HTML/Combined/execution-report.json`
 * (if present) and merges their tests into the new single Master store at
 *   Reports/GeneratedReports/Master/master-report.json
 *
 * Run once:
 *   npx tsx Reports/MasterReportGenerator/MigrateToMaster.ts
 *
 * After verifying the Master dashboard looks correct, the old
 * Combined/General/Pages folders can be archived or deleted.
 * ============================================================================
 */

import * as fs from 'fs';
import * as path from 'path';
import {
  MasterStore,
  loadStore,
  saveStore,
  mergeRun,
  pruneMissingFiles,
  IncomingTest
} from './MasterDataStore';
import { generateMasterDashboard } from './MasterTemplateEngine';

const HTML_ROOT = path.resolve(process.cwd(), 'Reports', 'GeneratedReports', 'HTML');
const TESTS_ROOT = path.resolve(process.cwd(), 'tests');

function normalizeStatus(s: string): 'Pass' | 'Failed' | 'Skipped' | 'TimedOut' | 'Interrupted' {
  const v = (s || '').toLowerCase();
  if (v === 'passed') return 'Pass';
  if (v === 'failed') return 'Failed';
  if (v === 'skipped') return 'Skipped';
  if (v === 'timedout') return 'TimedOut';
  if (v === 'interrupted') return 'Interrupted';
  return 'Failed';
}

function loadLegacyJson(filePath: string): any[] {
  try {
    if (!fs.existsSync(filePath)) return [];
    const raw = fs.readFileSync(filePath, 'utf-8');
    const parsed = JSON.parse(raw);
    return (parsed && Array.isArray(parsed.tests)) ? parsed.tests : [];
  } catch (e) {
    console.warn(`[migrate] Could not read ${filePath}:`, e);
    return [];
  }
}

/**
 * Cache of spec-file basenames -> absolute path(s) found under tests/.
 * Built once so per-test lookups stay fast.
 */
let specFileIndex: Map<string, string[]> | null = null;

function buildSpecFileIndex(): Map<string, string[]> {
  const idx = new Map<string, string[]>();
  if (!fs.existsSync(TESTS_ROOT)) return idx;
  const stack: string[] = [TESTS_ROOT];
  const MAX = 5000;
  let checked = 0;
  while (stack.length && checked < MAX) {
    const current = stack.pop()!;
    checked++;
    let entries: fs.Dirent[];
    try { entries = fs.readdirSync(current, { withFileTypes: true }); } catch { continue; }
    for (const e of entries) {
      if (e.isDirectory()) {
        if (/^(node_modules|\.git|\.cache|playwright-report|test-results|Downloads|Archive)$/i.test(e.name)) continue;
        stack.push(path.join(current, e.name));
      } else if (/\.(spec|test)\.(ts|js|tsx|jsx|mjs|cjs)$/i.test(e.name)) {
        const base = e.name.toLowerCase();
        if (!idx.has(base)) idx.set(base, []);
        idx.get(base)!.push(path.join(current, e.name));
      }
    }
  }
  return idx;
}

/**
 * Resolve the absolute spec file path for a legacy test record.
 * Priority:
 *   1. Parse the absolute path from `stackTrace` (most reliable).
 *   2. Parse the spec file name from `testId` and look it up in the index.
 *   3. Return '' (test will be skipped — its file no longer exists).
 */
function resolveSpecPath(test: any): string {
  // 1. Absolute path embedded in stackTrace
  if (test.stackTrace && typeof test.stackTrace === 'string') {
    const m = test.stackTrace.match(/((?:[A-Za-z]:[\\\\/]|\.{0,2}[\\/]|\/)[^\s:]+?\.(?:spec|test)\.(?:ts|js|tsx|jsx|mjs|cjs))/i);
    if (m && fs.existsSync(m[1])) return m[1];
  }

  // 2. Spec name from testId ("PaginationValidation.spec.ts::Title::line")
  if (test.testId && typeof test.testId === 'string') {
    const specName = test.testId.split('::')[0];
    if (specName) {
      if (!specFileIndex) specFileIndex = buildSpecFileIndex();
      const matches = specFileIndex.get(specName.toLowerCase());
      if (matches && matches.length) {
        // If multiple match, pick the one closest to the legacy hierarchy.
        const site = (test.pageType || '').toLowerCase();
        const product = (test.subPageType || '').toLowerCase();
        const mod = (test.page || '').toLowerCase();
        const ranked = matches.slice().sort((a, b) => score(b, site, product, mod) - score(a, site, product, mod));
        return ranked[0];
      }
    }
  }
  return '';
}

function score(absPath: string, site: string, product: string, module: string): number {
  const p = absPath.toLowerCase();
  let s = 0;
  if (site && p.includes(site)) s += 4;
  if (product && p.includes(product)) s += 2;
  if (module && p.includes(module)) s += 1;
  return s;
}

function main(): void {
  console.log('[migrate] Starting migration to Master report store...');

  const store: MasterStore = loadStore();
  specFileIndex = buildSpecFileIndex();
  console.log(`[migrate] Indexed ${specFileIndex.size} unique spec file name(s) under tests/.`);

  // Collect every legacy module report.
  const modules: string[] = [];
  if (fs.existsSync(HTML_ROOT)) {
    for (const entry of fs.readdirSync(HTML_ROOT, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      if (['Combined', 'assets'].includes(entry.name)) continue;
      if (entry.name.startsWith('.')) continue;
      const jsonPath = path.join(HTML_ROOT, entry.name, 'execution-report.json');
      if (fs.existsSync(jsonPath)) modules.push(entry.name);
    }
  }

  // Also include the Combined report at the end so its tests fill any gaps.
  const sources: { label: string; jsonPath: string }[] = modules.map(m => ({
    label: m,
    jsonPath: path.join(HTML_ROOT, m, 'execution-report.json')
  }));
  const combinedPath = path.join(HTML_ROOT, 'Combined', 'execution-report.json');
  if (fs.existsSync(combinedPath)) sources.push({ label: 'Combined', jsonPath: combinedPath });

  let totalImported = 0;
  let totalSkipped = 0;

  for (const src of sources) {
    const tests = loadLegacyJson(src.jsonPath);
    const incoming: IncomingTest[] = [];

    for (const t of tests) {
      const absPath = resolveSpecPath(t);
      if (!absPath) {
        totalSkipped++;
        continue;
      }
      incoming.push({
        title: t.testCase || 'Untitled',
        status: normalizeStatus(t.status || 'Failed'),
        duration: t.duration || 0,
        startedAt: t.startedAt || new Date().toISOString(),
        endedAt: t.endedAt || new Date().toISOString(),
        errorMessage: t.errorMessage,
        stackTrace: t.stackTrace,
        projectName: t.projectName,
        retries: t.retries,
        absFilePath: absPath
      });
    }

    if (incoming.length) {
      mergeRun(store, incoming, false);
      totalImported += incoming.length;
      console.log(`[migrate] Imported ${incoming.length} test(s) from "${src.label}" (skipped ${tests.length - incoming.length})`);
    } else {
      console.log(`[migrate] No importable tests in "${src.label}" (all ${tests.length} skipped — spec files not found)`);
    }
  }

  // Clean up entries whose underlying spec files don't exist anymore.
  const pruned = pruneMissingFiles(store);
  if (pruned.length) console.log(`[migrate] Pruned ${pruned.length} orphaned file(s): ${pruned.join(', ')}`);

  // Save + render.
  saveStore(store);
  generateMasterDashboard(store);

  const fileCount = Object.keys(store.files).length;
  let testCount = 0;
  for (const f of Object.values(store.files)) testCount += Object.keys(f.tests).length;

  console.log('\n================ MIGRATION COMPLETE ================');
  console.log(`  Sources scanned       : ${sources.length}`);
  console.log(`  Tests imported        : ${totalImported}`);
  console.log(`  Tests skipped (no file): ${totalSkipped}`);
  console.log(`  Files in master store : ${fileCount}`);
  console.log(`  Tests in master store: ${testCount}`);
  console.log(`  Master dashboard      : ${path.join('Reports', 'GeneratedReports', 'Master', 'index.html')}`);
  console.log('====================================================\n');
  console.log('Next steps:');
  console.log('  1. Open the dashboard and verify the data is correct.');
  console.log('  2. The MasterReporter is already active in playwright.config.ts.');
  console.log('  3. After a few runs, the old Combined/General/Pages folders can be archived.');
}

try {
  main();
} catch (e) {
  console.error('[migrate] Migration failed:', e);
  process.exitCode = 1;
}