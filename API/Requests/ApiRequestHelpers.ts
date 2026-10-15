/**
 * ApiRequestHelpers.ts
 * ----------------------------------------------------------------------------
 * Shared helpers for API automation: typed request builders, auth injection,
 * and retry wrappers. Reusable across every page module's API/ folder.
 *
 * Usage:
 *   import { createApiClient } from '@api/ApiRequestHelpers';
 */
import { APIRequestContext, APIResponse } from '@playwright/test';

export interface ApiClientOptions {
    baseURL: string;
    token?: string;
    defaultHeaders?: Record<string, string>;
    timeoutMs?: number;
}

export interface ApiClient {
    request: APIRequestContext;
    get(path: string, params?: Record<string, string>): Promise<APIResponse>;
    post(path: string, body: unknown): Promise<APIResponse>;
    put(path: string, body: unknown): Promise<APIResponse>;
    patch(path: string, body: unknown): Promise<APIResponse>;
    delete(path: string): Promise<APIResponse>;
}

/** Build a thin typed wrapper over a Playwright APIRequestContext. */
export function createApiClient(
    request: APIRequestContext,
    options: ApiClientOptions
): ApiClient {
    const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...(options.defaultHeaders || {})
    };
    if (options.token) {
        headers['Authorization'] = `Bearer ${options.token}`;
    }

    return {
        request,
        async get(path: string, params?: Record<string, string>) {
            return request.get(path, {
                baseURL: options.baseURL,
                headers,
                params,
                timeout: options.timeoutMs
            });
        },
        async post(path: string, body: unknown) {
            return request.post(path, {
                baseURL: options.baseURL,
                headers,
                data: body,
                timeout: options.timeoutMs
            });
        },
        async put(path: string, body: unknown) {
            return request.put(path, {
                baseURL: options.baseURL,
                headers,
                data: body,
                timeout: options.timeoutMs
            });
        },
        async patch(path: string, body: unknown) {
            return request.patch(path, {
                baseURL: options.baseURL,
                headers,
                data: body,
                timeout: options.timeoutMs
            });
        },
        async delete(path: string) {
            return request.delete(path, {
                baseURL: options.baseURL,
                headers,
                timeout: options.timeoutMs
            });
        }
    };
}

/** Assert an API response status and return the parsed JSON body. */
export async function expectStatusAndParse(
    response: APIResponse,
    expectedStatus: number
): Promise<unknown> {
    if (response.status() !== expectedStatus) {
        throw new Error(
            `Expected HTTP ${expectedStatus} but got ${response.status()} ` +
            `for ${response.url()}\nBody: ${await response.text().catch(() => '<binary>')}`
        );
    }
    return response.json();
}
