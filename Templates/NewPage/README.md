# New Page Template

A ready-made starting point for automating a new application page.
Nothing in this folder runs as a test: it is outside `tests/`, and the example
spec ends in `.spec.ts.template` so Playwright ignores it.

## How to use it (5 minutes)

1. Copy the whole `NewPage` folder to where the page belongs, for example
   `tests/Intranet/DevIntranetSite/Customer/MyNewPage/`.
2. In the copied folder, find-and-replace **`PAGE_NAME`** with your page name
   written without spaces (for example `MyNewPage`) - in every file.
3. Rename `Specs/PAGE_NAME.spec.ts.template` to `Specs/<AnyName>.spec.ts`.
4. Fix the import depth if needed. Each file has a line like
   `'../../../../../../Common/PageFactory'`. Count how many folders your page is
   below the project root and use that many `../`.
5. Fill in `Utils/weblink.ts` (the page URL) and the locators in `helpers/`.
6. Run `npm run typecheck`, then `npm run test:list`.

## What each file is for

| File | Purpose |
| --- | --- |
| `helpers/GlobalSetup.ts` | `defaultBrowser()` - starts Edge and builds this page's objects |
| `helpers/Filter.ts` | Locators for the filter dialog (delete if the page has none) |
| `helpers/Other.ts` | All other locators: buttons, links, counters |
| `Utils/functions.ts` | Actions only this page needs. Inherits `clickAndWait`, `hoverAndWait`, `waitForProcessing`, `navigateToFirstPage`, `fullReload`, `simpleReload` |
| `Utils/weblink.ts` | The page URL |
| `Specs/PAGE_NAME.spec.ts.template` | Example test with the standard setup / teardown |

## Rules to keep

- Put selectors in `helpers/`, actions in `Utils/`, checks in `Specs/`.
- Mark any locator you are unsure about with `// TODO verify`.
- Reuse `Common/` before writing a new helper.
- Run with `--workers=1` (all pages share one browser profile).

See `docs/FRAMEWORK_GUIDE.md` for the full guide.
