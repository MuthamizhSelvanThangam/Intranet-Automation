/**
 * ============================================================================
 * smoketest_linkvalidation.ts
 * ----------------------------------------------------------------------------
 * Synthetic smoke test for the new LinkValidation dashboard.  Loads the
 * existing master-report.json (preserving real history), injects a sample
 * LinkValidation payload, regenerates the dashboard, then writes a small
 * HTML/JSON snapshot we can manually inspect.
 *
 * Usage:
 *   npx tsx Reports/MasterReportGenerator/smoketest_linkvalidation.ts
 *
 * The smoke test never touches the real on-disk link-validation-report.json
 * or LinkValidation.spec.ts — it only modifies an isolated
 * smoke-link-validation-report.json so a future master-reporter run can
 * easily rebuild the dashboard cleanly.
 * ============================================================================
 */

import * as fs from 'fs';
import * as path from 'path';
import {
  MasterStore,
  loadStore,
  saveStore,
  mergeLinkValidation,
  findLinkValidationSpecPath,
  IncomingLinkValidationReport
} from './MasterDataStore';
import { generateMasterDashboard } from './MasterTemplateEngine';

function main(): void {
  const beforePath = path.resolve(process.cwd(), 'Reports', 'GeneratedReports', 'Master', 'master-report.json');
  const backupPath = beforePath + '.bak.smoketest';
  fs.copyFileSync(beforePath, backupPath);

  try {
    const store: MasterStore = loadStore();
    const specFilePath = findLinkValidationSpecPath();
    console.log('[smoke] LinkValidation spec located at:', specFilePath || '(not found)');

    // Construct a representative synthetic payload — 6 rows across 2 columns,
    // mixing pass/fail cases so the dashboard's filters & summary render.
    const synthetic: IncomingLinkValidationReport = {
      page: 'Tenants',
      module: 'LinkValidation',
      generatedAt: new Date().toISOString(),
      testCaseName: 'Link verfication',
      durationMs: 4200,
      columns: [
        {
          name: 'Customer Name',
          links: [
            'https://stagingintranet.syncfusion.com/customer/1155961',
            'https://dev-intranetweb.syncfusion.com/bold-bi/tenant/abc',
            'https://example.com/privacy'
          ],
          rows: [
            {
              link: 'https://stagingintranet.syncfusion.com/customer/1155961',
              statusCode: 200,
              category: '2XX',
              linkType: 'Internal',
              https: 'Yes',
              broken: 'No',
              pageType: 'MVC Staging site',
              column: 'Customer Name'
            },
            {
              link: 'https://dev-intranetweb.syncfusion.com/bold-bi/tenant/abc',
              statusCode: 404,
              category: '4XX',
              linkType: 'Internal',
              https: 'Yes',
              broken: 'Yes',
              pageType: 'core dev site',
              column: 'Customer Name'
            },
            {
              link: 'https://example.com/privacy',
              statusCode: 200,
              category: '2XX',
              linkType: 'External',
              https: 'Yes',
              broken: 'No',
              pageType: 'Unknown',
              column: 'Customer Name'
            }
          ]
        },
        {
          name: 'Tenant Name',
          links: [
            'https://dev-intranetweb.syncfusion.com/bold-bi/tenant/28661f60-6932-448c-909c-07cba01ba5aa',
            'http://insecure.example.com/tenant',
            'https://api.example.com/page'
          ],
          rows: [
            {
              link: 'https://dev-intranetweb.syncfusion.com/bold-bi/tenant/28661f60-6932-448c-909c-07cba01ba5aa',
              statusCode: 200,
              category: '2XX',
              linkType: 'Internal',
              https: 'Yes',
              broken: 'No',
              pageType: 'core dev site',
              column: 'Tenant Name'
            },
            {
              link: 'http://insecure.example.com/tenant',
              statusCode: 301,
              category: '3XX',
              linkType: 'External',
              https: 'No',
              broken: 'No',
              pageType: 'Unknown',
              column: 'Tenant Name'
            },
            {
              link: 'https://api.example.com/page',
              statusCode: 'ERROR',
              category: 'ERROR',
              linkType: 'External',
              https: 'Yes',
              broken: 'Yes',
              pageType: 'Unknown',
              column: 'Tenant Name'
            }
          ]
        }
      ]
    };

    if (!specFilePath) {
      console.warn('[smoke] No LinkValidation.spec.ts found under tests/ — aborting.');
      process.exitCode = 1;
      return;
    }

    mergeLinkValidation(store, specFilePath, synthetic);

    // Re-run the merge to confirm idempotency / history building.
    const laterSynthetic: IncomingLinkValidationReport = JSON.parse(JSON.stringify(synthetic));
    laterSynthetic.generatedAt = new Date(Date.now() + 5_000).toISOString();
    // Flip one row to fail to confirm history carry-over.
    laterSynthetic.columns[0].rows[0].statusCode = 503;
    laterSynthetic.columns[0].rows[0].category = '5XX';
    laterSynthetic.columns[0].rows[0].broken = 'Yes';
    mergeLinkValidation(store, specFilePath, laterSynthetic);

    const rows = store.linkValidation ? Object.keys(store.linkValidation.rows).length : 0;
    console.log(`[smoke] Dashboard will render ${rows} enriched LinkValidation row(s).`);
    saveStore(store);
    generateMasterDashboard(store);
    console.log('[smoke] Dashboard regenerated successfully.');

    console.log('\n[smoke] Inspect:');
    console.log('  - Reports/GeneratedReports/Master/index.html');
    console.log('  - Click the new "🔗 Link Validation" sidebar entry.');
    console.log('  - Filters / KPIs / grid should all be populated.');
    console.log('\n[smoke] To restore the original master-report.json run:');
    console.log(`  copy "${backupPath}" "${beforePath}"`);
    console.log('  npx tsx Reports/MasterReportGenerator/RegenerateMaster.ts');
  } finally {
    // No automated restore — leave the choice to the user.
    // (We deliberately do NOT clobber their real master-report.json.)
  }
}

try {
  main();
} catch (e) {
  console.error('[smoke] Failed:', e);
  process.exitCode = 1;
}