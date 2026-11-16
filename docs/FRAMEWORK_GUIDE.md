# Framework Guide

A simple guide to how this Playwright + TypeScript project is organised, how to
add a new page, and how to run tests.

> This guide describes the project **as it works today**. The browser is
> Microsoft Edge, opened from the local machine. There is **no login step**:
> the application opens by itself in that browser.

---

## 1. Folder structure

```
Intranet-Automation/
├── tests/                  All test code, one folder per application page
│   └── Intranet/
│       ├── DevIntranetSite/   Dev site pages (Customer, Orders, Company, BoldProducts ...)
│       └── LiveIntranetSite/  Live site pages
├── Common/                 Code shared by EVERY page (see section 2)
│   ├── CommonLocators/        Grid, pagination, filter locators
│   ├── CommonFunctions/       Shared actions (read a column, wait, paginate ...)
│   ├── PageFactory.ts         Opens Edge + builds the shared objects
│   └── PageActions.ts         Small actions every page class inherits
├── Config/                 URLs and settings (SiteUrls.ts is the URL source)
├── Templates/NewPage/      Copy this folder to start a new page
├── TestData/               Shared static data (JSON / Excel / CSV)
├── Reports/                Report generators and generated output
├── Downloads/              Files created while tests run (git-ignored)
├── Archive/                Old / unused files kept for reference
├── docs/                   This guide
├── playwright.config.ts    Playwright settings
└── tsconfig.json           TypeScript settings
```

Generated folders (`Downloads/`, `Reports/GeneratedReports/JsonReport/`) are
rewritten on every run and are ignored by git.

---

## 2. What each page folder contains

Every page follows the same three-folder pattern:

```
tests/Intranet/DevIntranetSite/<Module>/<PageName>/
├── helpers/                LOCATORS and setup
│   ├── Filter.ts              Filter-related locators
│   ├── Other.ts               All other locators (buttons, links, cards ...)
│   └── GlobalSetup.ts         defaultBrowser() - starts Edge, builds this page's objects
├── Utils/                  PAGE FUNCTIONS
│   ├── functions.ts           Actions that only this page needs
│   └── weblink.ts             The page URL (`site.<Name>`)
└── Specs/                  TESTS
    └── *.spec.ts              One file per area (Filter, Sorting, Pagination ...)
```

**The rule of thumb**

| You want to change... | Edit this |
| --- | --- |
| A selector (locator) | `helpers/` |
| How the page is operated (click, read, wait) | `Utils/functions.ts` |
| What is checked | `Specs/*.spec.ts` |
| The page address | `Utils/weblink.ts` |
| Something every page needs | `Common/` |

**How the pieces connect**

```
spec file ──calls──▶ defaultBrowser()            (helpers/GlobalSetup.ts)
                          │
                          ├─ createCommonPage()   (Common/PageFactory.ts)
                          │     opens Edge + builds grid / pagination / filter objects
                          └─ builds this page's own Filter, Locators and Functions
                              (Functions extends PageActions → clickAndWait, hoverAndWait,
                               waitForProcessing, navigateToFirstPage, fullReload, simpleReload)
```

A spec reads it like this:

```ts
let setup: Awaited<ReturnType<typeof defaultBrowser>>;

test.beforeAll(async () => {
    setup = await defaultBrowser();
    await setup.page.goto(site.Dev_Orders);
});

test('TC_Example', async () => {
    await setup.thisPageFunctions.clickAndWait(setup.thisPageLocators.RefreshBtn);
});
```

> Different older pages use slightly different key names in the object that
> `defaultBrowser()` returns (for example CustomerList returns `table` and
> `tab`, newer pages return `gridLocators` and `thisPageTab`). Each page's
> specs match its own `GlobalSetup.ts`, so do not rename keys on an existing page.

---

## 3. Naming rules for NEW pages

| Item | Rule | Example |
| --- | --- | --- |
| Tests folder | `Specs` (capital S) | `Specs/` |
| Locator files | `Filter.ts`, `Other.ts` | `helpers/Other.ts` |
| Setup file | `GlobalSetup.ts` | `helpers/GlobalSetup.ts` |
| Page functions | `Utils/functions.ts` | `class ThisPageFunctions` |
| URL file | `Utils/weblink.ts` | `export const site = {...}` |
| Test names | `TC_Verify_<What>_<Detail>` | `TC_Verify_Amount_Column_sorting` |
| URL keys | `<Env>_<Page>` | `Dev_Orders` |

Older pages use lowercase names such as `specs`, `filter.ts` or `tab.ts`. Leave
those as they are. They work on Windows, but a Linux machine treats upper and
lower case as different names, so new pages should use one consistent style.

---

## 4. How to add a new page (6 steps)

1. **Copy the template.** Copy `Templates/NewPage/` into the right module, e.g.
   `tests/Intranet/DevIntranetSite/Customer/MyNewPage/`.
2. **Rename.** Find-and-replace `PAGE_NAME` with your page name in every file.
3. **Set the URL.** Put the address in `Utils/weblink.ts`.
4. **Add locators.** Fill `helpers/Other.ts` (and `Filter.ts` if the page has a
   filter dialog). Reuse `Common/CommonLocators` for grid and pagination.
5. **Write the spec.** Start from the example spec; reuse
   `Common/CommonFunctions` helpers (`dataContainsInColumn`, ...) before writing new ones.
6. **Check it.** Run the checklist below.

**Copy-paste checklist**

```
[ ] Folder created: helpers/ Utils/ Specs/
[ ] PAGE_NAME replaced everywhere
[ ] Utils/weblink.ts has the page URL
[ ] Locators added; ones I was unsure about are marked  // TODO verify
[ ] GlobalSetup.ts returns every key the spec destructures
[ ] npm run typecheck                -> no errors
[ ] npm run test:list                -> my tests appear
[ ] Ran the spec once:  npx playwright test <spec file> --project=Edge --workers=1
```

---

## 5. How to run tests

All commands run from the project root. Always use `--project=Edge`.

```bash
# the whole suite
npx playwright test --project=Edge --workers=1

# one page (a folder)
npx playwright test tests/Intranet/DevIntranetSite/Orders/Orders --project=Edge --workers=1

# one spec file
npx playwright test tests/Intranet/DevIntranetSite/Orders/Orders/Specs/LinkValidation.spec.ts --project=Edge

# one test, by name
npx playwright test --project=Edge -g "TC_Verify_OrderID_Links_Navigate"

# just list tests (runs nothing) - quick check that everything still loads
npm run test:list

# check the TypeScript for the whole project
npm run typecheck
```

Handy npm shortcuts that already exist: `npm run test:boldbi`,
`npm run test:boldreports`, `npm run test:list`, `npm run typecheck`.

**Reports** are written to `Reports/GeneratedReports/JsonReport/`
(`html/` folder for the HTML report, `report.json` for the data).
Open the HTML report with:

```bash
npx playwright show-report Reports/GeneratedReports/JsonReport/html
```

---

## 6. Known limits (please read)

1. **Edge only.** The application can only be opened in the local Edge browser,
   so only the `Edge` project is used. Other browsers listed in
   `playwright.config.ts` are not used.
2. **One shared browser profile.** Every page opens Edge with the same profile
   folder (`Downloads/TemporaryDownloads/BrowserProfile`). Two tests cannot use
   that folder at the same time.
3. **So run with `--workers=1`** whenever you run more than one spec file.
   `playwright.config.ts` currently says `workers: 4` and `fullyParallel: true`;
   running many files at once without `--workers=1` can make the browser fail to start.
4. **Fixed waits.** Many helpers wait a fixed number of seconds
   (`waitForTimeout`). This is intentional for now: it keeps timing exactly as
   the tests were written. Do not replace them without re-testing the page.
5. **Live data.** Tests read real data from the site, so results can change
   when the data changes.

---

## 7. Things that are not set up yet

Not part of the current structure (planned for later): CI/CD pipeline,
database checks, API tests, other browsers.
