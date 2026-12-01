/**
 * ============================================================================
 * MasterDataStore — Persistent single-source-of-truth for the Master Report
 * ----------------------------------------------------------------------------
 * Design goals (see requirements):
 *   1. ONE store for every module/page — no Combined/General/Pages split.
 *   2. Running a single spec file only updates *that file's* results.
 *   3. Other files' historical results are preserved untouched.
 *   4. Per-test-case "last run" metadata (status, duration, startedAt, error).
 *   5. Auto-cleanup: remove entries for files / folders that no longer exist
 *      on disk.  Do NOT remove tests merely because they were not executed
 *      in the latest run.
 *
 * Storage layout
 * --------------
 *   Reports/GeneratedReports/Master/master-report.json
 *
 * JSON structure
 * --------------
 *   {
 *     "version": 2,
 *     "lastUpdatedAt": "<ISO>",
 *     "files": {
 *       "<relative spec path>": {
 *         "filePath":  "<relative spec path>",
 *         "segments":  ["DevIntranetSite","BoldProducts","BoldBI","Tenants","specs","FilterValidation"],
 *         "site":      "DevIntranetSite",
 *         "product":   "BoldProducts",
 *         "module":    "BoldBI",
 *         "page":      "Tenants",
 *         "testFile":  "FilterValidation",
 *         "lastRunAt": "<ISO>",
 *         "tests": {
 *           "<testTitle>": {
 *             "title":     "<testTitle>",
 *             "status":    "Pass|Failed|Skipped|TimedOut|Interrupted",
 *             "duration":  <ms>,
 *             "startedAt": "<ISO>",
 *             "endedAt":   "<ISO>",
 *             "errorMessage": "<string>",
 *             "stackTrace":  "<string>",
 *             "projectName": "<browser>",
 *             "retries":     <number>
 *           }
 *         }
 *       },
 *       ...
 *     }
 *   }
 *
 * Key choice: the store is keyed by the *spec file's relative path* so a
 * Test Case is uniquely identified by (filePath + title).  This guarantees
 * the same test across runs is updated in place rather than duplicated.
 * ============================================================================
 */

import * as fs from 'fs';
import * as path from 'path';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type TestStatus = 'Pass' | 'Failed' | 'Skipped' | 'TimedOut' | 'Interrupted';

export interface StoredTest {
  title: string;
  status: TestStatus;
  duration: number;          // ms
  startedAt: string;         // ISO
  endedAt: string;           // ISO
  errorMessage?: string;
  stackTrace?: string;
  projectName?: string;
  retries?: number;
}

/** Lightweight per-spec-file result snapshot (one per run that touched the file). */
export interface RunSnapshot {
  at: string;                // ISO
  total: number;
  passed: number;
  failed: number;
  skipped: number;
}

/** Max snapshots kept per spec file — keeps the store small and the report fast. */
export const MAX_HISTORY = 10;

export interface StoredFile {
  filePath: string;          // relative to project root, POSIX separators
  segments: string[];        // full folder path + spec name (no extension)
  site: string;
  product: string;
  module: string;
  page: string;
  testFile: string;
  lastRunAt: string;         // ISO timestamp of the last run that touched this file
  history?: RunSnapshot[];   // oldest -> newest, capped at MAX_HISTORY
  tests: Record<string, StoredTest>;
}

export interface MasterStore {
  version: number;
  lastUpdatedAt: string;
  files: Record<string, StoredFile>;
  linkValidation?: StoredLinkValidationSection;
}

// ---------------------------------------------------------------------------
// LinkValidation dashboard types
// ---------------------------------------------------------------------------

export interface IncomingLinkValidationRow {
  link: string;
  statusCode: number | 'ERROR';
  category: string;
  linkType: string;
  https: string;
  broken: string;
  pageType: string;
  column: string;
}

export interface IncomingLinkValidationColumn {
  name: string;
  links: string[];
  rows: IncomingLinkValidationRow[];
}

export interface IncomingLinkValidationReport {
  page: string;
  module: string;
  generatedAt: string;
  testCaseName: string;
  durationMs: number;
  columns: IncomingLinkValidationColumn[];
}

export interface StoredLinkValidationHistoryEntry {
  status: TestStatus;
  statusCode: number | 'ERROR';
  category: string;
  broken: string;
  lastRunAt: string;
  duration: number;
}

export interface StoredLinkValidationRow {
  link: string;
  column: string;
  linkType: string;
  pageType: string;
  https: string;
  statusCode: number | 'ERROR';
  category: string;
  broken: string;
  status: TestStatus;
  duration: number;
  lastRunAt: string;
  history: StoredLinkValidationHistoryEntry[];
}

export interface StoredLinkValidationSection {
  filePath: string;
  page: string;
  module: string;
  testCaseName: string;
  generatedAt: string;
  lastRunAt: string;
  durationMs: number;
  rows: Record<string, StoredLinkValidationRow>;
}

// ---------------------------------------------------------------------------
// Path configuration
// ---------------------------------------------------------------------------

const PROJECT_ROOT = process.cwd();
const MASTER_DIR = path.resolve(PROJECT_ROOT, 'Reports', 'GeneratedReports', 'Master');
const STORE_PATH = path.join(MASTER_DIR, 'master-report.json');

/** Absolute path of the Master report directory. */
export function getMasterDir(): string { return MASTER_DIR; }

/** Absolute path of the store JSON. */
export function getStorePath(): string { return STORE_PATH; }

// ---------------------------------------------------------------------------
// Load / Save
// ---------------------------------------------------------------------------

export function loadStore(): MasterStore {
  try {
    if (!fs.existsSync(STORE_PATH)) {
      return { version: 2, lastUpdatedAt: new Date().toISOString(), files: {} };
    }
    const raw = fs.readFileSync(STORE_PATH, 'utf-8');
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && parsed.files) {
      return parsed as MasterStore;
    }
  } catch (e) {
    console.error('[master-store] Failed to load store, starting fresh:', e);
  }
  return { version: 2, lastUpdatedAt: new Date().toISOString(), files: {} };
}

export function saveStore(store: MasterStore): void {
  try {
    if (!fs.existsSync(MASTER_DIR)) fs.mkdirSync(MASTER_DIR, { recursive: true });
    store.lastUpdatedAt = new Date().toISOString();
    const tmp = `${STORE_PATH}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(store, null, 2), 'utf-8');
    fs.renameSync(tmp, STORE_PATH);
  } catch (e) {
    console.error('[master-store] Failed to save store:', e);
  }
}

// ---------------------------------------------------------------------------
// Hierarchy derivation
// ---------------------------------------------------------------------------

export interface HierarchySegments {
  /** Full folder chain + the bare spec name. E.g. ["DevIntranetSite","BoldProducts","BoldBI","Tenants","FilterValidation"] */
  segments: string[];
  site: string;
  product: string;
  module: string;
  page: string;
  testFile: string;
  /** POSIX-style relative path (e.g. "tests/Intranet/DevIntranetSite/BoldProducts/BoldBI/Tenants/specs/FilterValidation.spec.ts"). */
  filePath: string;
}

/**
 * Derive the hierarchy segments from a spec file's absolute path.
 *
 * The structure is mapped as follows (under `tests/Intranet`):
 *   tests/Intranet/<Site>/<Product>/<Module>/<Page>/specs/<TestFile>.spec.ts
 *
 * If the path is shallower than expected, the first segment becomes the site,
 * the second the product, etc., and missing levels fall back to "General".
 */
export function deriveHierarchy(absFilePath: string): HierarchySegments {
  if (!absFilePath) {
    return { segments: [], site: 'General', product: 'General', module: 'General', page: 'General', testFile: 'General', filePath: '' };
  }

  // Normalize to POSIX separators and make relative to project root.
  let normalized = absFilePath.replace(/\\/g, '/');
  const root = PROJECT_ROOT.replace(/\\/g, '/').replace(/\/$/, '');
  if (normalized.toLowerCase().startsWith(root.toLowerCase() + '/')) {
    normalized = normalized.slice(root.length + 1);
  }

  // Drop a leading "./" if present.
  while (normalized.startsWith('./')) normalized = normalized.slice(2);

  // Build the canonical relative path (used as the store key) BEFORE
  // stripping any folder anchors — it must match the file on disk exactly.
  const canonicalPath = normalized.replace(/^\.\//, '');

  const parts = normalized.split('/').filter(Boolean);
  const fileName = parts.pop() || '';
  const testFile = fileName.replace(/\.(spec|test)\.(ts|js|tsx|jsx|mjs|cjs)$/i, '');

  // Keep a copy of the full folder chain (between tests/Intranet and the
  // spec file) so the hierarchy segments include every folder.
  const fullFolders = parts.slice();

  // Drop leading "tests" / "e2e" anchors — kept for the hierarchy segments.
  while (parts.length && /^(tests|e2e)$/i.test(parts[0])) parts.shift();
  if (parts.length && /^intranet$/i.test(parts[0])) parts.shift();

  // Drop trailing "specs" / "spec" / "__tests__" folder for the hierarchy
  // grouping (we never want it as a hierarchy node).
  let hierarchyParts = parts.slice();
  while (hierarchyParts.length && /^(specs?|__tests__)$/i.test(hierarchyParts[hierarchyParts.length - 1])) {
    hierarchyParts.pop();
  }

  const seg = hierarchyParts;
  const site = seg[0] || 'General';
  const product = seg[1] || 'General';
  const module = seg[2] || 'General';
  const page = seg[3] || seg[seg.length - 1] || 'General';

  return {
    segments: [...seg, testFile],
    site,
    product,
    module,
    page,
    testFile,
    filePath: canonicalPath
  };
}

// ---------------------------------------------------------------------------
// Merge algorithm
// ---------------------------------------------------------------------------

export interface IncomingTest {
  title: string;
  status: TestStatus;
  duration: number;
  startedAt: string;
  endedAt: string;
  errorMessage?: string;
  stackTrace?: string;
  projectName?: string;
  retries?: number;
  absFilePath: string;
}

/**
 * Merge a batch of freshly-executed tests into the store.
 *
 * Rules:
 *   - Only the files actually executed in this batch are updated.
 *   - For each executed file we REPLACE its tests with the incoming set
 *     (so renamed/removed tests within the file reflect accurately).
 *   - For each executed file we refresh `lastRunAt`.
 *   - Files NOT present in `incoming` are left untouched — this is what
 *     preserves history across partial / module-only runs.
 *
 * After merging, callers should invoke `pruneMissingFiles` to drop entries
 * for spec files that were deleted from the project.
 */
function snapshotOf(tests: Record<string, StoredTest>, at: string): RunSnapshot {
  let passed = 0, failed = 0, skipped = 0, total = 0;
  for (const t of Object.values(tests)) {
    total++;
    if (t.status === 'Pass') passed++;
    else if (t.status === 'Skipped') skipped++;
    else failed++;
  }
  return { at, total, passed, failed, skipped };
}

/**
 * `recordHistory` appends a per-file RunSnapshot (capped at MAX_HISTORY). The
 * file's previous state seeds the history the first time, so a comparison is
 * available from the very next run. Bulk imports (MigrateToMaster) pass false.
 */
export function mergeRun(store: MasterStore, incoming: IncomingTest[], recordHistory = true): MasterStore {
  // Group incoming tests by their canonical file path.
  const byFile = new Map<string, { tests: IncomingTest[]; hierarchy: HierarchySegments }>();
  for (const t of incoming) {
    const h = deriveHierarchy(t.absFilePath);
    if (!byFile.has(h.filePath)) byFile.set(h.filePath, { tests: [], hierarchy: h });
    byFile.get(h.filePath)!.tests.push(t);
  }

  const now = new Date().toISOString();

  for (const [filePath, { tests, hierarchy }] of byFile) {
    const testsRecord: Record<string, StoredTest> = {};
    for (const t of tests) {
      testsRecord[t.title] = {
        title: t.title,
        status: t.status,
        duration: t.duration || 0,
        startedAt: t.startedAt,
        endedAt: t.endedAt,
        errorMessage: t.errorMessage,
        stackTrace: t.stackTrace,
        projectName: t.projectName,
        retries: t.retries
      };
    }

    const prevFile = store.files[filePath];
    let history: RunSnapshot[] = prevFile?.history ? prevFile.history.slice() : [];
    if (recordHistory) {
      if (!history.length && prevFile && Object.keys(prevFile.tests).length) {
        history.push(snapshotOf(prevFile.tests, prevFile.lastRunAt));
      }
      history.push(snapshotOf(testsRecord, now));
      if (history.length > MAX_HISTORY) history = history.slice(-MAX_HISTORY);
    }

    store.files[filePath] = {
      filePath,
      segments: hierarchy.segments,
      site: hierarchy.site,
      product: hierarchy.product,
      module: hierarchy.module,
      page: hierarchy.page,
      testFile: hierarchy.testFile,
      lastRunAt: now,
      history: history.length ? history : undefined,
      tests: testsRecord
    };
  }

  return store;
}

// ---------------------------------------------------------------------------
// Auto-cleanup
// ---------------------------------------------------------------------------

/**
 * Remove entries whose spec file no longer exists on disk.
 *
 * - Removes the file entry from the store when the `.spec.ts` is gone.
 * - Does NOT remove a file just because it was not run.
 *
 * Returns the list of removed file paths (for logging).
 */
export function pruneMissingFiles(store: MasterStore): string[] {
  const removed: string[] = [];
  for (const filePath of Object.keys(store.files)) {
    const abs = path.resolve(PROJECT_ROOT, filePath);
    if (!fs.existsSync(abs)) {
      delete store.files[filePath];
      removed.push(filePath);
    }
  }
  return removed;
}

/**
 * Remove empty hierarchy branches.  After `pruneMissingFiles` some site /
 * product / module / page groupings may have no files left; this function
 * is a no-op on the flat store (the tree is rebuilt dynamically by the
 * template engine), but is kept for symmetry and future use.
 */
export function compactStore(_store: MasterStore): void {
  // The store is keyed by file path; emptiness is naturally reflected by an
  // empty `files` map.  Nothing to compact here.
}

// ---------------------------------------------------------------------------
// LinkValidation merge / prune
// ---------------------------------------------------------------------------

/**
 * Locate the canonical relative path of the LinkValidation spec (if any)
 * under tests/.  Returns '' when no LinkValidation.spec.ts exists on disk.
 */
export function findLinkValidationSpecPath(): string {
  const TESTS_ROOT = path.resolve(PROJECT_ROOT, 'tests');
  if (!fs.existsSync(TESTS_ROOT)) return '';

  const results: string[] = [];
  const skip = /[\\/](node_modules|Downloads|Archive|\.git|\.vscode)[\\/]/i;
  const walk = (dir: string): void => {
    let entries: fs.Dirent[] = [];
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      if (results.length >= 5000) return; // safety cap
      const abs = path.join(dir, entry.name);
      const rel = path.relative(PROJECT_ROOT, abs).replace(/\\/g, '/');
      if (skip.test(rel)) continue;
      if (entry.isDirectory()) {
        walk(abs);
      } else if (/^LinkValidation\.spec\.(ts|js|tsx)$/i.test(entry.name)) {
        results.push(rel);
      }
    }
  };
  walk(TESTS_ROOT);

  const found = results.sort()[0];
  return found || '';
}

/**
 * Merge a fresh LinkValidation payload into the store.
 *
 * Rules:
 *   - `incoming === null` means the LinkValidation spec did not run this
 *     turn: only the tracked `filePath` is refreshed, rows/history untouched.
 *   - With a payload, the section's rows are REPLACED with the incoming set
 *     (renamed/removed links reflect accurately), and each link's previous
 *     state is APPENDED to its `history` for trend tracking.
 */
export function mergeLinkValidation(
  store: MasterStore,
  specFilePath: string,
  incoming: IncomingLinkValidationReport | null
): MasterStore {
  if (!specFilePath) return store;

  if (!incoming) {
    // No run this turn — keep every historical row untouched.
    if (store.linkValidation) {
      store.linkValidation.filePath = specFilePath;
    }
    return store;
  }

  const now = new Date().toISOString();
  const previous = store.linkValidation;
  const rows: Record<string, StoredLinkValidationRow> = {};

  const incomingRows: IncomingLinkValidationRow[] = [];
  for (const column of incoming.columns || []) {
    for (const row of column.rows || []) incomingRows.push(row);
  }

  const rowCount = incomingRows.length || 1;
  const perRowDuration = Math.round((incoming.durationMs || 0) / rowCount);

  for (const row of incomingRows) {
    const isBroken = row.statusCode === 'ERROR' || row.broken === 'Yes';
    const status: TestStatus = isBroken ? 'Failed' : 'Pass';
    const history: StoredLinkValidationHistoryEntry[] = [];

    // Carry over prior history entries for the same link, then append this run.
    const prior = previous?.rows[row.link];
    if (prior) {
      for (const entry of prior.history || []) history.push(entry);
    }
    history.push({
      status,
      statusCode: row.statusCode,
      category: row.category,
      broken: row.broken,
      lastRunAt: now,
      duration: perRowDuration
    });

    rows[row.link] = {
      link: row.link,
      column: row.column,
      linkType: row.linkType,
      pageType: row.pageType,
      https: row.https,
      statusCode: row.statusCode,
      category: row.category,
      broken: row.broken,
      status,
      duration: perRowDuration,
      lastRunAt: now,
      history
    };
  }

  store.linkValidation = {
    filePath: specFilePath,
    page: incoming.page,
    module: incoming.module,
    testCaseName: incoming.testCaseName,
    generatedAt: incoming.generatedAt,
    lastRunAt: now,
    durationMs: incoming.durationMs || 0,
    rows
  };

  return store;
}

/**
 * Remove the linkValidation section ONLY when its spec file no longer
 * exists on disk.  An empty `specFilePath` is an explicit no-op (the
 * reporter calls it with '' when the spec was never found).
 *
 * Returns the number of removed rows (for logging).
 */
export function pruneLinkValidation(store: MasterStore, specFilePath: string): number {
  const section = store.linkValidation;
  if (!section) return 0;
  if (!specFilePath) return 0; // no-op: never prune on an unknown path

  const abs = path.resolve(PROJECT_ROOT, specFilePath);
  if (fs.existsSync(abs)) return 0; // spec still on disk — keep history

  const removed = Object.keys(section.rows || {}).length;
  delete store.linkValidation;
  return removed;
}