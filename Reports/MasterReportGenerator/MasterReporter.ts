/**
 * ============================================================================
 * MasterReporter — Playwright reporter that maintains the single Master Report
 * ----------------------------------------------------------------------------
 * This is a NEW reporter that runs alongside the existing HtmlReporter.
 * Existing test code, locators, fixtures, global setup, folder structure and
 * execution commands are NOT affected.
 *
 * Add it to `playwright.config.ts` `reporter` array to activate:
 *   [path.resolve(ROOT, 'Reports', 'MasterReportGenerator', 'MasterReporter.ts')]
 *
 * Flow (per Playwright run):
 *   1. onTestEnd  : collect (title, status, duration, startedAt, error).
 *   2. onEnd      :
 *      a. load the existing master-report.json (if any).
 *      b. prune entries whose spec file no longer exists on disk.
 *      c. merge the current run's tests into the store (only files that
 *         were executed are updated; other files keep their history).
 *      d. save the store.
 *      e. regenerate the single index.html dashboard.
 * ============================================================================
 */

import * as fs from 'fs';
import * as path from 'path';
import type {
  Reporter,
  TestCase,
  TestResult,
  FullResult
} from '@playwright/test/reporter';

import {
  MasterStore,
  loadStore,
  saveStore,
  mergeRun,
  pruneMissingFiles,
  IncomingTest
} from './MasterDataStore';
import { generateMasterDashboard } from './MasterTemplateEngine';

function normalizeStatus(s: string): 'Pass' | 'Failed' | 'Skipped' | 'TimedOut' | 'Interrupted' {
  const v = (s || '').toLowerCase();
  if (v === 'passed') return 'Pass';
  if (v === 'failed') return 'Failed';
  if (v === 'skipped') return 'Skipped';
  if (v === 'timedout') return 'TimedOut';
  if (v === 'interrupted') return 'Interrupted';
  return 'Failed';
}

class MasterReporter implements Reporter {
  private incoming: IncomingTest[] = [];
  private startedAt: Date = new Date();

  onBegin(): void {
    this.incoming = [];
    this.startedAt = new Date();
  }

  onTestEnd(test: TestCase, result: TestResult): void {
    const absFilePath: string = (test as any).location?.file || '';
    this.incoming.push({
      title: test.title || 'Untitled',
      status: normalizeStatus(result.status),
      duration: result.duration || 0,
      startedAt: result.startTime?.toISOString() || new Date().toISOString(),
      endedAt: new Date().toISOString(),
      errorMessage: result.error?.message,
      stackTrace: result.error?.stack,
      projectName: test.parent?.project?.name,
      retries: result.retry,
      absFilePath
    });
  }

  onEnd(_result: FullResult): void {
    try {
      // 1. Load the existing store (creates empty if missing).
      const store: MasterStore = loadStore();

      // 2. Auto-cleanup: drop files whose spec file no longer exists on disk.
      const pruned = pruneMissingFiles(store);
      if (pruned.length) {
        console.log(`[master-reporter] Removed ${pruned.length} orphaned file(s): ${pruned.join(', ')}`);
      }

      // 3. Merge the current run — only files executed now are updated.
      mergeRun(store, this.incoming);

      // 4. Persist the store.
      saveStore(store);

      // 5. (Re)generate the single dashboard HTML.
      generateMasterDashboard(store);

      // Friendly console summary.
      const fileCount = Object.keys(store.files).length;
      let testCount = 0;
      for (const f of Object.values(store.files)) testCount += Object.keys(f.tests).length;
      console.log('\n================ MASTER REPORT UPDATED ================');
      console.log(`  Files tracked : ${fileCount}`);
      console.log(`  Total tests   : ${testCount}`);
      console.log(`  This run      : ${this.incoming.length} test(s) across ${new Set(this.incoming.map(t => t.absFilePath)).size} file(s)`);
      console.log(`  Dashboard     : ${path.join('Reports', 'GeneratedReports', 'Master', 'index.html')}`);
      console.log('======================================================\n');
    } catch (e) {
      console.error('[master-reporter] Failed to update master report:', e);
    }
  }
}

export = MasterReporter;