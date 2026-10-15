/**
 * ============================================================================
 * smoketest_orphan_prune.ts
 * ----------------------------------------------------------------------------
 * Verifies that `pruneLinkValidation` clears the section ONLY when the
 * LinkValidation.spec.ts is no longer on disk anywhere under `tests/`.
 * ----------------------------------------------------------------------------
 */

import {
  MasterStore,
  loadStore,
  pruneLinkValidation,
  saveStore
} from './MasterDataStore';

function main(): void {
  const before: MasterStore = loadStore();
  if (!before.linkValidation) {
    console.log('[orphan] No linkValidation section present.');
    process.exitCode = 1;
    return;
  }
  const beforeRows = Object.keys(before.linkValidation.rows).length;

  // 1. Asking to prune with an EMPTY filePath must NOT remove anything
  //    (existing regular call from inside the reporter with `''` when
  //    the spec was never found).
  pruneLinkValidation(before, '');
  // Restore by reloading.
  let store: MasterStore = loadStore();
  const afterEmptyRows = store.linkValidation ? Object.keys(store.linkValidation.rows).length : 0;
  if (afterEmptyRows !== beforeRows) {
    console.error('[orphan] ERROR: Empty specFilePath must not prune rows.');
    process.exitCode = 1;
    return;
  }
  console.log('[orphan] Pruning with empty specFilePath is a no-op (' + beforeRows + ' rows kept).');

  // 2. Asking to prune with an explicit non-existent path SHOULD prune
  //    everything — this is the "test caller deleted the file" expectation.
  store = loadStore();
  const removed = pruneLinkValidation(store, 'tests/Intranet/__deleted__/LinkValidation.spec.ts');
  if (removed !== beforeRows) {
    console.error('[orphan] Expected to prune ' + beforeRows + ' rows, got ' + removed);
    process.exitCode = 1;
    return;
  }
  saveStore(store);
  console.log('[orphan] Pruning with non-existent path removed ' + removed + ' row(s). section.clear() OK.');

  // 3. Re-running smoketest_linkvalidation.ts repopulates the section
  //    (not done here — left as a manual step).
  console.log('[orphan] Run smoketest_linkvalidation.ts to repopulate.');
}

try { main(); } catch (e) { console.error(e); process.exitCode = 1; }