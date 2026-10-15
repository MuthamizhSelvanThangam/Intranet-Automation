# API

Central API automation layer: requests, payloads, and validations shared
across page modules. Per-page API code lives under
`Tests/.../<PageName>/API/`.

| Subfolder | Purpose |
| --- | --- |
| `Requests/` | Shared request builders and helpers (`ApiRequestHelpers.ts`). |
| `Payloads/` | Reusable request payloads (JSON). |
| `Validations/` | Reusable response validators (`ApiResponseValidators.ts`). |
