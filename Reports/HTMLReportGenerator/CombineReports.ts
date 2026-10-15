/**
 * ============================================================================
 * CombineReports — standalone Combined-dashboard regenerator
 * ----------------------------------------------------------------------------
 * Rebuilds `Reports/GeneratedReports/HTML/Combined/` from whatever per-module
 * report folders currently exist on disk, *without* running any tests.
 *
 * Use this after you have manually deleted a module folder (or after a CI
 * step that only ran some modules) to refresh the Combined dashboard so it
 * reflects exactly the modules that are present right now.
 *
 * Run:
 *   npm run report:combine
 *   # or
 *   npx tsx Reports/HTMLReportGenerator/CombineReports.ts
 *
 * Behaviour:
 *   - Scans `Reports/GeneratedReports/HTML/<Module>/execution-report.json`.
 *   - Skips `Combined/` and hidden folders.
 *   - Prunes orphaned reports first (a module whose `tests/<Module>` source
 *     folder is gone is removed from disk + the registry).
 *   - Writes `Combined/index.html`, `Combined/execution-report.json` and
 *     `Combined/assets/...`.
 * ============================================================================
 */

import * as path from 'path';

import {
  pruneOrphanedReports,
  listAvailableModules,
  loadModuleReports,
  getCombinedDir
} from './ModuleRegistry';
import { generateCombinedHtml } from './ReportTemplateEngine';

// ---------------------------------------------------------------------------
// Entry
// ---------------------------------------------------------------------------

function main(): void {
  const pruned = pruneOrphanedReports();
  if (pruned.length) {
    console.log(`[combine] Pruned orphaned module reports: ${pruned.join(', ')}`);
  }

  const available = listAvailableModules();
  if (!available.length) {
    console.warn(
      '[combine] No module reports found under Reports/GeneratedReports/HTML. ' +
        'Run a module first with MODULE=<Name> npx playwright test ...'
    );
    return;
  }

  const moduleReports = loadModuleReports(available);
  const combinedDir = getCombinedDir();

  generateCombinedHtml({
    reportDir: combinedDir,
    modules: moduleReports.map(m => ({ module: m.module, report: m.report }))
  });

  console.log('\n================ COMBINED REPORT REGENERATED ================');
  console.log(`Modules merged : ${moduleReports.length} (${moduleReports.map(m => m.module).join(', ')})`);
  console.log(`Output folder   : ${combinedDir}`);
  console.log(`Open            : ${path.join(combinedDir, 'index.html')}`);
  console.log('=============================================================\n');
}

// Run unconditionally — this file is an entry-point script, not a library.
try {
  main();
} catch (e) {
  console.error('[combine] Failed to regenerate Combined report:', e);
  process.exitCode = 1;
}
