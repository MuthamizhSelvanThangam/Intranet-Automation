import { Browser, BrowserContext, Page, Response, chromium } from '@playwright/test';
import { SiteUrls } from '../Config/SiteUrls';

/**
 * EdgeSession.ts
 * ----------------------------------------------------------------------------
 * Shared local Edge connection/authentication for CDP mode.
 *
 * CDP mode is enabled by setting EDGE_CDP_URL (default endpoint documented in
 * README/azure-pipelines.yml: http://127.0.0.1:9222).
 * It never launches or closes the main Edge browser.
 */

export const DEFAULT_EDGE_CDP_URL = 'http://127.0.0.1:9222';

export const CDP_REAUTH_MESSAGE =
    'Intranet authentication is required: the Edge session is signed out, expired, ' +
    'or Microsoft requires fresh MFA/Conditional Access. Open the Edge automation ' +
    'profile, complete Microsoft SSO manually, then rerun. MFA is not bypassed.';

export function isCdpMode(): boolean {
    return Boolean(process.env.EDGE_CDP_URL);
}

export function edgeCdpUrl(): string {
    return process.env.EDGE_CDP_URL || DEFAULT_EDGE_CDP_URL;
}

export function intranetUrl(): string {
    return process.env.INTRANET_URL || SiteUrls.DevSite;
}

/**
 * Connect to the already-running local Edge. Connection failures are surfaced
 * with the action required instead of silently launching another browser.
 */
export async function connectToEdge(): Promise<Browser> {
    const endpoint = edgeCdpUrl();
    try {
        return await chromium.connectOverCDP(endpoint, { timeout: 30000 });
    } catch (error) {
        const reason = error instanceof Error ? error.message : String(error);
        throw new Error(
            `Unable to connect to local Microsoft Edge at ${endpoint}. ` +
            'Start Edge with --remote-debugging-port=9222 using the authenticated ' +
            `automation profile, then rerun. Details: ${reason}`,
        );
    }
}

/** The persistent Edge profile context exposed over CDP. */
export function connectedContext(browser: Browser): BrowserContext {
    const context = browser.contexts()[0];
    if (!context) {
        throw new Error(
            `Connected to Edge at ${edgeCdpUrl()} but found no browser context. ` +
            'Open the authenticated Edge profile window and rerun.',
        );
    }
    return context;
}

/**
 * Opens the Intranet home page and verifies it did not land on Microsoft SSO
 * or the application sign-in page. Does not inspect or print cookies/tokens.
 */
export async function validateIntranetSession(page: Page): Promise<void> {
    const url = intranetUrl();
    let response: Response | null;
    try {
        response = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
    } catch (error) {
        const reason = error instanceof Error ? error.message : String(error);
        throw new Error(`${CDP_REAUTH_MESSAGE} Navigation to ${url} failed: ${reason}`);
    }

    // Allow the SSO redirect chain to settle.
    await page.waitForTimeout(1500);

    const currentUrl = page.url();
    const title = await page.title().catch(() => '');
    const bodyStart = await page.locator('body').innerText({ timeout: 5000 })
        .then(text => text.slice(0, 500))
        .catch(() => '');

    const redirectedToSso =
        /login\.microsoftonline\.com/i.test(currentUrl) ||
        /\/customer\/login(?:[/?#]|$)/i.test(currentUrl) ||
        /sign in to your account/i.test(title) ||
        /sign in to your account/i.test(bodyStart);

    if (redirectedToSso || (response && response.status() >= 400)) {
        throw new Error(
            `${CDP_REAUTH_MESSAGE} Intranet URL: ${url}. Current URL: ${currentUrl}`,
        );
    }
}

/**
 * Existing specs type `browser` as the BrowserContext returned by the old
 * persistent-context factory. In CDP mode we return the same type, but its
 * close() is a no-op so tests never close the authenticated Edge window.
 */
export function sharedCdpContext(context: BrowserContext): BrowserContext {
    return new Proxy(context, {
        get(target, property) {
            if (property === 'close') {
                return async () => { /* keep the authenticated Edge open */ };
            }
            const value = Reflect.get(target, property, target);
            return typeof value === 'function' ? value.bind(target) : value;
        },
    });
}
