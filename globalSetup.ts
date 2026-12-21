import { FullConfig } from '@playwright/test';
import {
    connectToEdge,
    connectedContext,
    intranetUrl,
    isCdpMode,
    validateIntranetSession,
} from './Common/EdgeSession';

/**
 * Root Playwright global setup.
 *
 * - Default local mode: no-op, preserving the existing persistent Edge flow.
 * - CDP mode (EDGE_CDP_URL set): connect to the already-authenticated local
 *   Edge and validate the Intranet before any worker starts.
 *
 * No credentials, MFA, cookies or tokens are handled here. The main Edge
 * browser is intentionally not closed.
 */
export default async function globalSetup(_config: FullConfig): Promise<void> {
    if (!isCdpMode()) return;

    const browser = await connectToEdge();
    const context = connectedContext(browser);
    const page = await context.newPage();

    try {
        await validateIntranetSession(page);
        console.log(`Intranet session validated at ${intranetUrl()}`);
    } finally {
        // Close only the validation tab, never the shared browser.
        await page.close().catch(() => { });
    }
}
