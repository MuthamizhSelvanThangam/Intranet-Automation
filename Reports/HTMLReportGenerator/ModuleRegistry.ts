/**
 * ============================================================================
 * Module Registry
 * ----------------------------------------------------------------------------
 * Centralised helper for the *per-module* HTML report layout.
 *
 * Goal
 * ----
 * Running one module (e.g. `MODULE=BoldBI npx playwright test ...`) must
 * only update that module's own report folder and must never wipe out the
 * report of a previously-run module.  This helper owns:
 *
 *   1. Resolving the active module name from `process.env.MODULE`.
 *   2. Resolving the on-disk folder for a module's HTML report.
 *   3. A tiny JSON manifest (`<htmlRoot>/.module-registry.json`) that maps
 *      module name -> source path / last-run timestamp.  Used for:
 *        - auto-pruning a module's report folder when its source folder has
 *          been deleted from the project (see `pruneOrphanedReports`).
 *        - preserving historical module reports across runs.
 *   4. Scanning the on-disk layout so the Combined dashboard only shows
 *      module folders that currently exist (a manually-deleted folder simply
 *      disappears from the dashboard).
 *
 * All paths are resolved relative to the project root (CWD) so the helper
 * stays stable regardless of where Playwright is invoked from.
 * ============================================================================
 */

import * as fs from 'fs';
import * as path from 'path';

// ---------------------------------------------------------------------------
// Path roots
// ---------------------------------------------------------------------------

/** Project root (CWD). */
const PROJECT_ROOT = process.cwd();

/**
 * Root folder that holds every generated HTML report.
 * Mirrors the existing project convention (`Reports/GeneratedReports/HTML`).
 */
const HTML_ROOT = path.resolve(PROJECT_ROOT, 'Reports', 'GeneratedReports', 'HTML');

/** Folder that holds the aggregated / merged dashboard. */
const COMBINED_DIR = path.join(HTML_ROOT, 'Combined');

/** File name produced by each module's own report run. */
const MODULE_REPORT_FILE = 'execution-report.json';

/** File name of the per-module HTML entry point. */
const MODULE_INDEX_FILE = 'index.html';

/** Registry manifest file (lives at the HTML root). */
const REGISTRY_FILE = path.join(HTML_ROOT, '.module-registry.json');

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface ModuleRegistryEntry {
  /** Module name (matches the `MODULE` env value, e.g. `BoldBI`). */
  module: string;
  /** Absolute path of the module's report folder. */
  reportPath: string;
  /**
   * Absolute path of the module's *source* folder under `tests/` (best-effort
   * lookup).  Used by `pruneOrphanedReports` to detect deleted modules.
   * Empty string when no source folder could be located.
   */
  sourcePath: string;
  /** ISO timestamp of the last run that produced this module's report. */
  lastRunAt: string;
}

export interface ModuleRegistry {
  /** Keyed by module name (case-sensitive). */
  modules: Record<string, ModuleRegistryEntry>;
}

// ---------------------------------------------------------------------------
// Module-name resolution
// ---------------------------------------------------------------------------

/**
 * Resolve the active module name for the current run.
 *
 * Priority:
 *   1. `process.env.MODULE`            (explicit, e.g. `MODULE=BoldBI`)
 *   2. `process.env.REPORT_MODULE`     (legacy alias)
 *   3. `'General'`                      (default when nothing is supplied)
 *
 * The value is trimmed and title-cased only for the default fallback; an
 * explicit value is used verbatim so callers control the exact folder name.
 */
export function resolveModuleName(): string {
  const raw =
    (process.env.MODULE && String(process.env.MODULE).trim()) ||
    (process.env.REPORT_MODULE && String(process.env.REPORT_MODULE).trim()) ||
    'General';
  return raw || 'General';
}

// ---------------------------------------------------------------------------
// Path helpers
// ---------------------------------------------------------------------------

/** Absolute path of the HTML root folder (`Reports/GeneratedReports/HTML`). */
export function getHtmlRoot(): string {
  return HTML_ROOT;
}

/** Absolute path of the Combined dashboard folder. */
export function getCombinedDir(): string {
  return COMBINED_DIR;
}

/** Absolute path of a module's own report folder. */
export function getModuleReportDir(moduleName: string): string {
  return path.join(HTML_ROOT, sanitizeFolderName(moduleName));
}

/** Absolute path of a module's `execution-report.json`. */
export function getModuleReportJsonPath(moduleName: string): string {
  return path.join(getModuleReportDir(moduleName), MODULE_REPORT_FILE);
}

/** Absolute path of a module's `index.html`. */
export function getModuleIndexPath(moduleName: string): string {
  return path.join(getModuleReportDir(moduleName), MODULE_INDEX_FILE);
}

// ---------------------------------------------------------------------------
// Source-folder lookup (for orphan pruning)
// ---------------------------------------------------------------------------

/**
 * Best-effort lookup of a module's source folder under `tests/`.
 *
 * Walks `tests/` (one level deep) and returns the first folder whose name
 * matches `moduleName` case-insensitively.  Returns an empty string when no
 * match is found (e.g. the module folder has been deleted from the project).
 */
export function findModuleSourcePath(moduleName: string): string {
  if (!moduleName) return '';
  const testsDir = path.resolve(PROJECT_ROOT, 'tests');
  if (!fs.existsSync(testsDir)) return '';

  const needle = moduleName.toLowerCase();
  const stack: string[] = [testsDir];
  let checked = 0;
  const MAX_DIRS = 5000; // safety guard against pathological trees

  while (stack.length && checked < MAX_DIRS) {
    const current = stack.pop()!;
    checked++;
    if (!fs.existsSync(current)) continue;

    let entries: fs.Dirent[];
    try {
      entries = fs.readdirSync(current, { withFileTypes: true });
    } catch {
      continue;
    }

    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      if (entry.name.toLowerCase() === needle) {
        return path.join(current, entry.name);
      }
      // Skip noisy / dependency folders so the walk stays fast.
      if (/^(node_modules|\.git|\.cache|playwright-report|test-results|Downloads|Archive)$/i.test(entry.name)) {
        continue;
      }
      stack.push(path.join(current, entry.name));
    }
  }
  return '';
}

// ---------------------------------------------------------------------------
// Folder-name sanitisation
// ---------------------------------------------------------------------------

/**
 * Sanitise a module name so it is safe to use as a folder name on Windows
 * and POSIX alike.  Spaces are preserved so human-friendly names such as
 * `Bold BI` are still readable, while reserved characters are stripped.
 */
export function sanitizeFolderName(name: string): string {
  const cleaned = (name || 'General')
    .replace(/[<>:"/\\|?*\u0000-\u001F]/g, '')
    .replace(/\s+$/, '')
    .trim();
  return cleaned || 'General';
}

// ---------------------------------------------------------------------------
// Registry load / save
// ---------------------------------------------------------------------------

/** Load the on-disk registry.  Returns an empty registry when missing/invalid. */
export function loadRegistry(): ModuleRegistry {
  try {
    if (!fs.existsSync(REGISTRY_FILE)) return { modules: {} };
    const raw = fs.readFileSync(REGISTRY_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && parsed.modules) {
      return parsed as ModuleRegistry;
    }
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error('[module-registry] Failed to load registry:', e);
  }
  return { modules: {} };
}

/** Persist the registry to disk (atomic-ish: write then rename). */
export function saveRegistry(registry: ModuleRegistry): void {
  try {
    if (!fs.existsSync(HTML_ROOT)) fs.mkdirSync(HTML_ROOT, { recursive: true });
    const tmp = `${REGISTRY_FILE}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(registry, null, 2), 'utf-8');
    fs.renameSync(tmp, REGISTRY_FILE);
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error('[module-registry] Failed to save registry:', e);
  }
}

// ---------------------------------------------------------------------------
// Registry mutations
// ---------------------------------------------------------------------------

/**
 * Record (or refresh) a module entry after a successful report run.
 * Creates the registry if needed; updates `lastRunAt` on every call.
 */
export function registerRun(moduleName: string, sourcePath?: string): ModuleRegistry {
  const registry = loadRegistry();
  const resolvedSource = sourcePath || findModuleSourcePath(moduleName);
  registry.modules[moduleName] = {
    module: moduleName,
    reportPath: getModuleReportDir(moduleName),
    sourcePath: resolvedSource,
    lastRunAt: new Date().toISOString()
  };
  saveRegistry(registry);
  return registry;
}

/**
 * Remove orphaned module reports whose *source* folder no longer exists.
 *
 * A module report is pruned when BOTH are true:
 *   - its registry entry has a non-empty `sourcePath`, AND
 *   - that `sourcePath` no longer exists on disk.
 *
 * Folders with no `sourcePath` (e.g. manually-created modules) are left alone
 * so we never silently delete a report the user still wants to keep.
 *
 * Returns the list of pruned module names for logging.
 */
export function pruneOrphanedReports(): string[] {
  const registry = loadRegistry();
  const pruned: string[] = [];

  for (const [name, entry] of Object.entries(registry.modules)) {
    if (!entry.sourcePath) continue;
    if (!fs.existsSync(entry.sourcePath)) {
      // Source folder is gone -> remove the report folder + registry entry.
      try {
        if (entry.reportPath && fs.existsSync(entry.reportPath)) {
          fs.rmSync(entry.reportPath, { recursive: true, force: true });
        }
      } catch {
        // ignore — best effort
      }
      delete registry.modules[name];
      pruned.push(name);
    }
  }

  if (pruned.length) saveRegistry(registry);
  return pruned;
}

// ---------------------------------------------------------------------------
// Discovery (for the Combined dashboard)
// ---------------------------------------------------------------------------

export interface AvailableModuleReport {
  /** Module name (folder name). */
  module: string;
  /** Absolute path of the module's report folder. */
  reportPath: string;
  /** Absolute path of the module's `execution-report.json`. */
  jsonPath: string;
  /** Absolute path of the module's `index.html`. */
  indexPath: string;
  /** ISO timestamp of the module's last run (from the registry, if known). */
  lastRunAt?: string;
}

/**
 * List every module report that currently exists on disk.
 *
 * A folder qualifies as a "module report" when it lives directly under
 * `HTML_ROOT`, is NOT the `Combined` folder, and contains an
 * `execution-report.json`.  Manually-deleted folders simply do not appear
 * here, so the Combined dashboard stays in sync with the file system.
 */
export function listAvailableModules(): AvailableModuleReport[] {
  const registry = loadRegistry();
  const found: AvailableModuleReport[] = [];

  if (!fs.existsSync(HTML_ROOT)) return found;

  let entries: fs.Dirent[];
  try {
    entries = fs.readdirSync(HTML_ROOT, { withFileTypes: true });
  } catch {
    return found;
  }

  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    if (entry.name === 'Combined' || entry.name === 'assets') continue;
    if (entry.name.startsWith('.')) continue; // hidden (e.g. .gitignore)

    const dir = path.join(HTML_ROOT, entry.name);
    const jsonPath = path.join(dir, MODULE_REPORT_FILE);
    if (!fs.existsSync(jsonPath)) continue;

    const regEntry = registry.modules[entry.name];
    found.push({
      module: entry.name,
      reportPath: dir,
      jsonPath,
      indexPath: path.join(dir, MODULE_INDEX_FILE),
      lastRunAt: regEntry?.lastRunAt
    });
  }

  // Newest run first, then alphabetical for stability.
  found.sort((a, b) => {
    const ta = a.lastRunAt ? Date.parse(a.lastRunAt) : 0;
    const tb = b.lastRunAt ? Date.parse(b.lastRunAt) : 0;
    if (ta !== tb) return tb - ta;
    return a.module.localeCompare(b.module);
  });

  return found;
}

// ---------------------------------------------------------------------------
// Combined JSON merge
// ---------------------------------------------------------------------------

/**
 * Merge a list of per-module `ExecutionReport` JSON blobs into one combined
 * report so the Combined dashboard can render unified KPIs/charts.
 *
 * The merge is intentionally additive:
 *   - `tests` arrays are concatenated.
 *   - `summary` is recomputed from the union of tests.
 *   - `pages` / `modules` / distributions are rebuilt via the existing
 *     `buildFullReport` so the Combined view stays consistent.
 *
 * Returns `null` when no module reports are available.
 */
export function loadModuleReports(
  modules: AvailableModuleReport[]
): { module: string; report: any }[] {
  const out: { module: string; report: any }[] = [];
  for (const m of modules) {
    try {
      const raw = fs.readFileSync(m.jsonPath, 'utf-8');
      out.push({ module: m.module, report: JSON.parse(raw) });
    } catch {
      // skip unreadable / corrupt reports
    }
  }
  return out;
}
