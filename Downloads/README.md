# Downloads

This folder is the **single canonical store** for all automation-generated and
downloaded files at runtime. It is git-ignored — never commit its contents.

| Subfolder | Purpose |
| --- | --- |
| `Screenshots/` | Failure screenshots captured by Playwright + report artifacts. |
| `Videos/` | Test execution videos. |
| `Traces/` | Playwright trace archives (`.zip`) for failed tests. |
| `Pdfs/` | Generated or downloaded PDF artifacts. |
| `ExcelFiles/` | Exported Excel files (separate from generated reports). |
| `Documents/` | Downloaded documents produced by the application under test. |
| `Logs/` | Runtime log files written by specs/utilities. |
| `ExportedFiles/` | Misc. exported data (CSV, XML, etc.). |
| `TemporaryDownloads/` | Browser downloads in progress / scratch files. |

> Playwright's native `outputDir` is redirected to
> `Downloads/TemporaryDownloads/PlaywrightOutput/` via `playwright.config.ts`.
