# TestSuites

Group execution suites for selective runs. Each subfolder holds a Playwright
project config snippet that can be referenced from `playwright.config.ts` or
invoked directly.

| Suite | Purpose |
| --- | --- |
| `Smoke/` | Critical-path checks run on every push. |
| `Sanity/` | Post-deployment verification of major flows. |
| `Regression/` | Full coverage of all automated test cases. |
| `E2E/` | End-to-end business workflows crossing multiple pages. |

## Running a Suite

```bash
# Smoke (by tag)
npx playwright test --grep @Smoke

# Regression (full)
npx playwright test --project=Edge --reporter=list
```

Tag your spec tests with the corresponding suite tag, e.g. `test('...', { tag: ['@Smoke'] })`.
