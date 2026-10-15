/**
 * ApiResponseValidators.ts
 * ----------------------------------------------------------------------------
 * Reusable assertion helpers for API responses (status code, schema shape,
 * field presence, array length). Combine with `ApiRequestHelpers.ts`.
 */
import { APIResponse, expect } from '@playwright/test';

export async function assertStatus(response: APIResponse, expected: number): Promise<void> {
    expect(
        response.status(),
        `Expected ${expected} for ${response.url()} but got ${response.status()}`
    ).toBe(expected);
}

export async function assertJsonField(
    response: APIResponse,
    field: string
): Promise<unknown> {
    const body = await response.json();
    expect(body, `Response body for ${response.url()} was not JSON`).toBeTruthy();
    expect(
        body[field],
        `Expected field "${field}" in response from ${response.url()}`
    ).toBeDefined();
    return body[field];
}

export async function assertJsonArrayMinLength(
    response: APIResponse,
    field: string,
    minLength: number
): Promise<unknown[]> {
    const arr = (await assertJsonField(response, field)) as unknown[];
    expect(arr.length, `Field "${field}" must contain at least ${minLength} items`).toBeGreaterThanOrEqual(minLength);
    return arr;
}
