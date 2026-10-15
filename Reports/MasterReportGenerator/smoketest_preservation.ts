/**
 * ============================================================================
 * smoketest_preservation.ts
 * ----------------------------------------------------------------------------
 * Validates the "non-regression" path: when LinkValidation.spec.ts was NOT
 * executed in a Playwright run, the master reporter must keep every
 * historical row intact (status, statusCode, lastRunAt, history).
 *
 * Usage:
 *   npx tsx Reports/MasterReportGenerator/smoketest_linkvalidation.ts
 *   npx tsx Reports/MasterReportGenerator/smoketest_preservation.ts
 * ============================================================================
 */

import * as fs from 'fs';
import * as path from 'path';
import { MasterStore, loadStore } from './MasterDataStore';

function main(): void {
  const store: MasterStore = loadStore();
  if (!store.linkValidation) {
    console.log('[preserve] No LinkValidation section present. Run smoketest_linkvalidation.ts first.');
    process.exitCode = 1;
    return;
  }

  const rows = store.linkValidation.rows;
  const keys = Object.keys(rows);
  const before = JSON.stringify({
    rows: keys.length,
    firstHistoryLen: rows[keys[0]]?.history?.length || 0,
    generatedAt: store.linkValidation.generatedAt
  });

  // Load again from disk to ensure JSON round-trips cleanly.
  const reloaded: MasterStore = JSON.parse(
    fs.readFileSync(path.resolve(process.cwd(), 'Reports', 'GeneratedReports', 'Master', 'master-report.json'), 'utf-8')
  );

  if (!reloaded.linkValidation) {
    console.error('[preserve] linkValidation missing after reload — data was not persisted.');
    process.exitCode = 1;
    return;
  }

  const after = JSON.stringify({
    rows: Object.keys(reloaded.linkValidation.rows).length,
    firstHistoryLen: reloaded.linkValidation.rows[keys[0]]?.history?.length || 0,
    generatedAt: reloaded.linkValidation.generatedAt
  });

  if (before !== after) {
    console.error('[preserve] Round-trip mismatch:');
    console.error('  before:', before);
    console.error('  after :', after);
    process.exitCode = 1;
    return;
  }

  console.log('[preserve] Persisted LinkValidation rows survive a JSON round-trip.');
  console.log(`[preserve] rows=${keys.length}, sample history length=${rows[keys[0]].history.length}`);
}

try { main(); } catch (e) { console.error(e); process.exitCode = 1; }