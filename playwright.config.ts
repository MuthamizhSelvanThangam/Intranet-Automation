import { defineConfig, devices } from '@playwright/test';
import * as path from 'path';

/**
 * Intranet Automation — Playwright configuration.
 * See ./README.md for the full framework overview and execution steps.
 */

// ---------------------------------------------------------------------------
// Resolve the project root so file references stay stable regardless of CWD.
// ---------------------------------------------------------------------------
const ROOT = __dirname;

export default defineConfig({

  testDir: './tests',

  use: {

    headless: true,

    channel: 'msedge',

    ignoreHTTPSErrors: true,

    trace: 'retain-on-failure',

    video: 'retain-on-failure',

    screenshot: 'off'
  },

  fullyParallel: true,

  workers: 4,

  timeout: 10000000,


  /* -----------------------------------------------------------------------
   * Reporters
   *  - list             : real-time console output
   *  - ExcelReporter    : writes Reports/GeneratedReports/Excel/*.xlsx
   *  - MasterReporter   : writes the single Master dashboard at
   *                       Reports/GeneratedReports/Master/index.html
   *
   *  Note: The legacy HtmlReporter (Combined/General/Pages three-folder
   *        layout) has been retired in favour of the single Master report.
   * ----------------------------------------------------------------------- */


  
  reporter: [
    // The html reporter only accepts `outputFolder` (not `outputFile`).
    // `open: 'never'` stops it from launching a browser after the run.
    ['html', { outputFolder: 'Reports/GeneratedReports/JsonReport/html', open: 'never' }],
    ['json', {outputFile: 'Reports/GeneratedReports/JsonReport/report.json'}],
    // [path.resolve(ROOT, 'Reports', 'ExcelReportGenerator', 'ExcelReporter.ts')],
    // [path.resolve(ROOT, 'Reports', 'MasterReportGenerator', 'MasterReporter.ts')]
  ],


  // reporter: 'html',

  /* Shared settings for all the projects below. */
  // use: {
  //   /* Collect trace when retrying the failed test. */
  //   trace: 'retain-on-failure',
  //   video: 'retain-on-failure'
  // },

  /* Output directory for Playwright's native artifacts (screenshots,
     traces, videos) — redirected to Downloads/ per the framework layout. */
  outputDir: path.resolve(ROOT, 'Downloads', 'TemporaryDownloads', 'PlaywrightOutput'),

  /* Configure projects for major browsers */
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'Edge',
      use: {
        browserName: 'chromium',
        channel: 'msedge',
      },
    },
    {
      name: 'Chrome',
      use: {
        browserName: 'chromium',
        channel: 'chrome'
      },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
  ],
});
