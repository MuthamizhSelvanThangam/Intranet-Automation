# CICD

Pipeline definitions for the Intranet Automation framework. The canonical
source of each pipeline lives in this folder; for GitHub Actions the file is
mirrored to `.github/workflows/` (the location GitHub requires).

| Subfolder | Purpose |
| --- | --- |
| `AzureDevOps/` | `azure-pipelines.yml` definitions. |
| `GitHubActions/` | `*.yml` workflows. Mirrored to `.github/workflows/`. |
| `Jenkins/` | `Jenkinsfile` definitions. |

> `CICD/GitHubActions/PlaywrightTests.yml` is the source of truth and is
> mirrored at `.github/workflows/playwright.yml`.
