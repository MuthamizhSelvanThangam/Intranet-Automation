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

export interface StoredFile {
  filePath: string;          // relative to project root, POSIX separators
  segments: string[];        // full folder path + spec name (no extension)
  site: string;
  product: string;
  module: string;
  page: string;
  testFile: string;
  lastRunAt: string;         // ISO timestamp of the last run that touched this file
  tests: Record<string, StoredTest>;
}

export interface MasterStore {
  version: number;
  lastUpdatedAt: string;
  files: Record<string, StoredFile>;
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
export function mergeRun(store: MasterStore, incoming: IncomingTest[]): MasterStore {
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

    store.files[filePath] = {
      filePath,
      segments: hierarchy.segments,
      site: hierarchy.site,
      product: hierarchy.product,
      module: hierarchy.module,
      page: hierarchy.page,
      testFile: hierarchy.testFile,
      lastRunAt: now,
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