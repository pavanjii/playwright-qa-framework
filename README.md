# Playwright QA framework (Sauce Demo)

UI test automation for [Sauce Demo](https://www.saucedemo.com), a public practice shop, written in TypeScript with Playwright. It uses the Page Object Model and fixtures, ties each test to an acceptance criterion, and runs in Chromium, Firefox, and WebKit.

## Status

| Area | Status |
|---|---|
| Login (US-1) | 6 tests, each run in 3 browsers: 18 passing |
| Cart and checkout | Not written yet |
| API tests (Restful-Booker) | Not written yet |
| CI | GitHub Actions workflow runs the suite on every push and pull request (see the Actions tab) |

## Project layout

```
playwright.config.ts          # base URL, browsers, reporters, retries
data/users.ts                 # test users (the public ones shown on the Sauce Demo login page)
pages/LoginPage.ts            # page object: login form
pages/InventoryPage.ts        # page object: products page
tests/fixtures.ts             # fixtures that hand each test its page objects
tests/login.spec.ts           # login tests
docs/requirements.md          # user stories and acceptance criteria
.github/workflows/playwright.yml
```

## Design choices

- **Page Object Model.** Each page's locators and actions live in one class, so a UI change is one edit.
- **Fixtures.** `tests/fixtures.ts` gives every test a ready `loginPage` and `inventoryPage`, with no repeated setup code.
- **Data-driven failure cases.** The four login failure cases come from one data table and one test body.
- **Requirements traceability.** Test titles start with an acceptance-criterion ID (for example `[AC-1.3]`), and `docs/requirements.md` maps each ID to its test.
- **Web-first assertions.** Playwright's `expect` waits and retries automatically, so the tests use no manual sleeps.
- **Config.** `testIdAttribute` is set to `data-test` (the attribute Sauce Demo uses), so locators use `getByTestId`. The base URL can be overridden with `BASE_URL`. Traces are recorded on the first retry, screenshots on failure, and the HTML report is written without opening automatically. Retries (2) and a single worker apply only when the `CI` environment variable is set.

## Requirements covered

| ID | Acceptance criterion |
|---|---|
| AC-1.1 | A valid user is taken to the products page, which lists 6 products |
| AC-1.2 | A locked-out user is refused with a "locked out" message |
| AC-1.3 | A wrong password is refused with a "do not match" message |
| AC-1.4 | A missing username is rejected with "Username is required" |
| AC-1.5 | A missing password is rejected with "Password is required" |
| AC-1.6 | A visitor who is not logged in cannot open the products page directly |

These criteria were written from the observed behaviour of the public demo site, not from a supplied specification. See `docs/requirements.md`.

## Run it

Requires Node.js 18 or later.

```bash
npm ci
npx playwright install
npx playwright test
npx playwright show-report
```

Useful variations:

```bash
npx playwright test --project=chromium     # one browser
npx playwright test --headed               # watch the browser
npx playwright test --ui                   # interactive mode
```

To point the tests at a different base URL (PowerShell):

```powershell
$env:BASE_URL = "https://example.com"; npx playwright test
```

## Limitations

- The tests depend on a public site that can change or be slow. Individual tests took roughly 2 to 12 seconds per browser in local runs.
- Locators and message text are tied to the site's current markup. Error-message assertions match a distinctive part of the text, not the whole string.
- Only login is covered so far.

## Next

- Cart and checkout tests with new page objects
- API tests against Restful-Booker in the same framework

![Playwright Tests](https://github.com/pavanjii/playwright-qa-framework/actions/workflows/playwright.yml/badge.svg)