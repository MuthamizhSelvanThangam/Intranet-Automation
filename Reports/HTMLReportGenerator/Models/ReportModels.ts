/**
 * Report Data Models
 * Enterprise HTML Reporting Framework
 *
 * These TypeScript models define the complete data structure
 * used by html-reporter.ts to drive all generated HTML pages.
 */

export type TestStatus = 'Pass' | 'Failed' | 'Skipped' | 'TimedOut' | 'Interrupted';

export type Category = 'Site Test' | 'Database Test' | string;

export interface LogEntry {
  timestamp?: string;
  level: 'info' | 'warn' | 'error' | 'debug' | 'stdout' | 'stderr';
  message: string;
}

export interface TestRecord {
  testId: string;
  category: Category;
  pageType: string;
  subPageType: string;
  page: string;
  module: string;
  subModule: string;
  /**
   * Name of the *run* module that produced this test record (driven by
   * `process.env.MODULE`).  Used by the Combined dashboard to group tests
   * across per-module reports.  Empty string for legacy reports.
   */
  moduleName?: string;
  testCase: string;
  status: TestStatus;
  duration: number;          // ms
  startedAt: string;         // ISO
  endedAt: string;           // ISO
  logs: LogEntry[];
  errorMessage?: string;
  stackTrace?: string;
  screenshotPath?: string;
  videoPath?: string;
  tracePath?: string;
  projectName?: string;      // chromium / edge / firefox / webkit
  retries?: number;
  tags?: string[];
}

export interface ExecutionMeta {
  executionId: string;
  executionDate: string;     // dd-MM-yyyy
  executionTime: string;     // hh:mm AM/PM
  environment: string;       // UAT / PROD / DEV
  application: string;       // Intranet
  executionType: string;     // Full Regression / Smoke etc.
  framework: string;         // Playwright + TypeScript
  startedAt: string;         // ISO
  endedAt?: string;          // ISO
  durationMs: number;
  durationFormatted: string; // hh:mm:ss
  build?: string;
  branch?: string;
  triggeredBy?: string;
}

export interface PageAggregate {
  page: string;
  pageType: string;
  subPageType: string;
  category: Category;
  total: number;
  passed: number;
  failed: number;
  skipped: number;
  durationMs: number;
  modules: ModuleAggregate[];
  tests: TestRecord[];
}

export interface ModuleAggregate {
  module: string;
  subModule: string;
  page: string;
  pageType: string;
  subPageType: string;
  category: Category;
  total: number;
  passed: number;
  failed: number;
  skipped: number;
  durationMs: number;
  tests: TestRecord[];
}

export interface CoverageRecord {
  category: Category;
  pageType: string;
  subPageType: string;
  page: string;
  module: string;
  totalTestCases: number;
  automatedTestCases: number;
  coveragePct: number;
}

export interface ExecutionTrendPoint {
  executionDate: string;
  passed: number;
  failed: number;
  skipped: number;
  total: number;
}

export interface DashboardSummary {
  total: number;
  passed: number;
  failed: number;
  skipped: number;
  passPct: number;
  failPct: number;
  skipPct: number;
  durationMs: number;
  durationFormatted: string;
  pagesCovered: number;
  modulesCovered: number;
  totalLogs: number;
}

export interface ExecutionReport {
  meta: ExecutionMeta;
  tests: TestRecord[];
  summary: DashboardSummary;
  pages: PageAggregate[];
  modules: ModuleAggregate[];
  categoryDistribution: { name: string; value: number }[];
  moduleWiseExecution: { module: string; passed: number; failed: number; skipped: number }[];
  pageWiseExecution: { page: string; passed: number; failed: number; skipped: number }[];
  failureAnalysis: { module: string; failureCount: number }[];
  executionTrend: ExecutionTrendPoint[];
  coverage: CoverageRecord[];
  generatedAt: string;
  linkValidation?: LinkValidationReport;
}

export interface LinkValidationRow {
  link: string;
  statusCode: string | number;
  category: string;
  linkType: string;
  https: string;
  broken: string;
  pageType: string;
  column?: string;
}

export interface LinkValidationColumn {
  name: string;
  links: string[];
  rows: LinkValidationRow[];
}

export interface LinkValidationReport {
  page: string;
  module: string;
  generatedAt: string;
  columns: LinkValidationColumn[];
}
