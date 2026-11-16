# AuthLeftovers

Files moved here because nothing in the framework uses them any more.
The framework needs **no login**: the application opens automatically in the
local Edge browser, so there is no `storageState` / `auth.json` step.

| File | What it was |
| --- | --- |
| `GlobalSetup.ts` | A Playwright `globalSetup` that saved a login session to `storageState.json`. `playwright.config.ts` never registered it. |
| `storageState.json` | The saved session file written by `GlobalSetup.ts`. Nothing reads it. |
| `weblink.ts` | An empty placeholder file. |

If you ever need a login step again, move `GlobalSetup.ts` back to `Common/`
and register it in `playwright.config.ts` with `globalSetup`.

Excluded from the TypeScript build (see `exclude` in `tsconfig.json`).
