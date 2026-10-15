/**
 * DateTimeUtilities.ts
 * ----------------------------------------------------------------------------
 * Reusable date/time helpers shared across all page modules. Replaces the
 * `siteDateFormat` / `DBDateFormat` / `formatDate` helpers that were
 * previously duplicated in `fixtures/GlobalSetup.ts` and
 * `helpers/btn&more.ts`.
 */

/** Format a Date as yyyy-m-d (site form format). */
export function siteDateFormat(date: Date): string {
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const year = date.getFullYear();
    return `${year}-${month}-${day}`;
}

/** Format a Date as m/d/yyyy (database form format). */
export function DBDateFormat(date: Date): string {
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const year = date.getFullYear();
    return `${month}/${day}/${year}`;
}

/** Format a Date as m/d/yyyy (generic form format). */
export function formatDate(date: Date): string {
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const year = date.getFullYear();
    return `${month}/${day}/${year}`;
}

/** Format a Date as dd-MM-yyyy (report display format). */
export function formatExecutionDate(date: Date): string {
    const dd = String(date.getDate()).padStart(2, '0');
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const yyyy = date.getFullYear();
    return `${dd}-${mm}-${yyyy}`;
}

/** Return a date offset from today by `days` (negative = past). */
export function dateOffset(days: number, from: Date = new Date()): Date {
    const d = new Date(from);
    d.setDate(d.getDate() + days);
    return d;
}
