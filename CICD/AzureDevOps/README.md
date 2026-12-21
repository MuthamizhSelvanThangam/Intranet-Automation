# Azure DevOps Pipeline Template

Place/update the root `azure-pipelines.yml` when wiring the framework into
Azure DevOps. The pipeline targets a **self-hosted Windows agent running in the
same interactive session as the authenticated Edge automation profile**.

## Prerequisites

- Node.js 20.x and Microsoft Edge installed on the agent.
- Edge started with remote debugging (default `http://127.0.0.1:9222`) using
  the existing automation profile:
  `Downloads/TemporaryDownloads/BrowserProfile`.
- Microsoft SSO completed manually in that Edge profile. The pipeline reuses
  the session; it does not bypass MFA or Conditional Access.
- `pool.name` in `azure-pipelines.yml` set to your self-hosted Windows pool.
- No `checkout` step: configure repository checkout in the pipeline/UI.

## Artifacts

The pipeline publishes:

- `Reports/GeneratedReports/JsonReport/html/` — Playwright HTML report
- `Downloads/TemporaryDownloads/PlaywrightOutput/` — local traces/screenshots
