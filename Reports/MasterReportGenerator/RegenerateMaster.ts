/**
 * ============================================================================
 * RegenerateMaster — Rebuild the Master Dashboard HTML from the existing store
 * ----------------------------------------------------------------------------
 * Use this when you want to refresh the dashboard without running tests
 * (e.g. after manually editing master-report.json or after deleting old
 * spec files).
 *
 * Run:
 *   npx tsx Reports/MasterReportGenerator/RegenerateMaster.ts
 * ============================================================================
 */

import { loadStore, pruneMissingFiles, saveStore } from './MasterDataStore';
import { generateMasterDashboard } from './MasterTemplateEngine';

function main(): void {
  const store = loadStore();
  const pruned = pruneMissingFiles(store);
  if (pruned.length) {
    console.log(`[regen] Pruned ${pruned.length} orphaned file(s): ${pruned.join(', ')}`);
    saveStore(store);
  }
  generateMasterDashboard(store);

  const fileCount = Object.keys(store.files).length;
  let testCount = 0;
  for (const f of Object.values(store.files)) testCount += Object.keys(f.tests).length;
  console.log(`[regen] Master dashboard regenerated (${fileCount} files, ${testCount} tests).`);
}

try { main(); } catch (e) { console.error('[regen] Failed:', e); process.exitCode = 1; }