/**
 * ExecutionSettings.ts
 * ----------------------------------------------------------------------------
 * Centralized execution configuration consumed by `playwright.config.ts`
 * and the CI/CD pipelines. Values can be overridden by environment variables.
 */

export interface ExecutionSettings {
    /** Target environment: Dev | Staging | Production */
    environment: 'Dev' | 'Staging' | 'Production';
    /** Application under test */
    application: string;
    /** Default browser channel for persistent contexts */
    browserChannel: 'msedge' | 'chrome' | 'chromium' | '';
    /** Run headless */
    headless: boolean;
    /** Playwright workers (1 = serial execution) */
    workers: number;
    /** Retry count */
    retries: number;
    /** Default per-test timeout (ms) */
    timeout: number;
    /** Report metadata overrides */
    report: {
        env: string;
        app: string;
        executionType: string;
        triggeredBy?: string;
        branch?: string;
        build?: string;
    };
}

const env = process.env;

export const ExecutionSettings: ExecutionSettings = {
    environment: (env.EXEC_ENV as ExecutionSettings['environment']) || 'Dev',
    application: env.EXEC_APP || 'Intranet',
    browserChannel: (env.BROWSER_CHANNEL as ExecutionSettings['browserChannel']) || 'msedge',
    headless: env.HEADLESS ? env.HEADLESS === 'true' : true,
    workers: Number(env.WORKERS || 1),
    retries: Number(env.RETRIES || 0),
    timeout: Number(env.TEST_TIMEOUT || 900000),
    report: {
        env: env.REPORT_ENV || 'UAT',
        app: env.REPORT_APP || 'Intranet',
        executionType: env.REPORT_EXEC_TYPE || 'Full Regression',
        triggeredBy: env.REPORT_TRIGGERED_BY || env.USERNAME || env.USER || 'CI',
        branch: env.REPORT_BRANCH || env.GIT_BRANCH || '',
        build: env.REPORT_BUILD || env.BUILD_NUMBER || ''
    }
};

export default ExecutionSettings;
