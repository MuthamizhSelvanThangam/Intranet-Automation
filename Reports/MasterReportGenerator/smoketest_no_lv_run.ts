/**
 * ============================================================================
 * smoketest_no_lv_run.ts
 * ----------------------------------------------------------------------------
 * Simulates a Playwright run where LinkValidation.spec.ts was NOT executed
 * (e.g. a different module was run).  Verifies that:
 *   - The MasterReporter does NOT remove the LinkValidation rows.
 *   - The Last Run Date and individual row states are UNCHANGED.
 *
 * Usage:
 *   npx tsx Reports/MasterReportGenerator/smoketest_linkvalidation.ts
 *   npx tsx Reports/MasterReportGenerator/smoketest_no_lv_run.ts
 * ============================================================================
 */

import * as fs from 'fs';
import * as path from 'path';
import {
  MasterStore,
  loadStore,
  mergeLinkValidation,
  pruneLinkValidation,
  findLinkValidationSpecPath
} from './MasterDataStore';
import { mergeRun, pruneMissingFiles, IncomingTest } from './MasterDataStore';

function main(): void {
  const before: MasterStore = loadStore();
  if (!before.linkValidation) {
    console.log('[no-lv] No linkValidation section present. Run smoketest_linkvalidation.ts first.');
    process.exitCode = 1;
    return;
  }
  const snapshotBefore = JSON.stringify({
    rows: Object.keys(before.linkValidation.rows || {}).length,
    generatedAt: before.linkValidation.generatedAt,
    firstRow: before.linkValidation.rows && Object.keys(before.linkValidation.rows)[0]
      ? {
          status: before.linkValidation.rows[Object.keys(before.linkValidation.rows)[0]].status,
          statusCode: before.linkValidation.rows[Object.keys(before.linkValidation.rows)[0]].statusCode,
          lastRunAt: before.linkValidation.rows[Object.keys(before.linkValidation.rows)[0]].lastRunAt,
          historyLen: before.linkValidation.rows[Object.keys(before.linkValidation.rows)[0]].history.length
        }
      : null
  });

  // Simulate the master reporter running with NO LinkValidation tests in
  // the incoming batch.  We mimic both branches used by MasterReporter:
  //   1. mergeRun with an empty / unrelated incoming batch.
  //   2. mergeLinkValidation invoked with null incoming (which is a no-op
  //      save filePath refresh).
  const incomingUnrelated: IncomingTest[] = [
    {
      title: 'Some Other Test',
      status: 'Pass',
      duration: 100,
      startedAt: new Date().toISOString(),
      endedAt: new Date().toISOString(),
      absFilePath: 'tests/Intranet/DevIntranetSite/BoldProducts/BoldBI/Tenants/specs/PaginationValidation.spec.ts'
    }
  ];
  mergeRun(before, incomingUnrelated);
  // findLinkValidationSpecPath still resolves because the spec file is on disk.
  const specFilePath = findLinkValidationSpecPath();
  // Passing null incoming simulates "spec did not run this turn but spec
  // file is still on disk" — historical rows must remain.
  mergeLinkValidation(before, specFilePath || '', null);

  // Run the same orphan-prune the reporter would do.
  pruneMissingFiles(before);
  pruneLinkValidation(before, specFilePath);

  const snapshotAfter = JSON.stringify({
    rows: before.linkValidation ? Object.keys(before.linkValidation.rows || {}).length : 0,
    generatedAt: before.linkValidation?.generatedAt,
    firstRow: before.linkValidation && before.linkValidation.rows && Object.keys(before.linkValidation.rows)[0]
      ? {
          status: before.linkValidation.rows[Object.keys(before.linkValidation.rows)[0]].status,
          statusCode: before.linkValidation.rows[Object.keys(before.linkValidation.rows)[0]].statusCode,
          lastRunAt: before.linkValidation.rows[Object.keys(before.linkValidation.rows)[0]].lastRunAt,
          historyLen: before.linkValidation.rows[Object.keys(before.linkValidation.rows)[0]].history.length
        }
      : null
  });

  if (snapshotBefore !== snapshotAfter) {
    console.error('[no-lv] Detected unintended mutation of LinkValidation:');
    console.error('  before:', snapshotBefore);
    console.error('  after :', snapshotAfter);
    process.exitCode = 1;
    return;
  }

  console.log('[no-lv] LinkValidation historical data preserved across a non-LV run.');
  console.log('[no-lv] Snapshot:', snapshotAfter);
}

try { main(); } catch (e) { console.error(e); process.exitCode = 1; }