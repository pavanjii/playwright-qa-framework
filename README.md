![Playwright Tests](https://github.com/pavanjii/playwright-qa-framework/actions/workflows/playwright.yml/badge.svg)

# Playwright QA framework (Sauce Demo)

UI test automation for [Sauce Demo](https://www.saucedemo.com), a public practice shop, written in TypeScript with Playwright. It uses the Page Object Model and fixtures, ties each test to an acceptance criterion, and runs in Chromium, Firefox, and WebKit.

## Status

| Area | Status |
|---|---|
| Login (US-1) | 6 tests |
| Cart (US-2) | 3 tests |
| Checkout (US-3) | 5 tests |
| **Total** | **14 tests, each run in 3 browsers: 42 passing (about 50 seconds locally)** |
| API tests (Restful-Booker) | Not written yet |
| CI | GitHub Actions workflow runs the suite on every push and pull request (see the Actions tab) |

## Project layout

```
playwright.config.ts          # base URL, browsers, timeouts, workers, reporters
data/users.ts                 # test users (the public ones shown on the Sauce Demo login page)
data/shop.ts                  # product names and customer details used by the tests
pages/LoginPage.ts            # page object: login form
pages/InventoryPage.ts        # page object: products page
pages/CartPage.ts             # page object: cart
pages/CheckoutPage.ts         # page object: checkout form
tests/fixtures.ts             # page-object fixtures and a loggedIn fixture
tests/login.spec.ts           # login tests
tests/cart.spec.ts            # cart tests
tests/checkout.spec.ts        # checkout tests
utils/money.ts                # turns text like "Item total: $39.98" into a number
docs/requirements.md          # user stories and acceptance criteria
.github/workflows/playwright.yml
```

## Design choices

- **Page Object Model.** Each page's locators and actions live in one class, so a UI change is one edit.
- **Fixtures.** `tests/fixtures.ts` gives every test ready-made page objects. Tests that need a logged-in shopper ask for the `loggedIn` fixture, which signs in as the standard user.
- **Data-driven failure cases.** The login failures and the missing-field checkout failures each come from one data table and one test body.
- **Requirements traceability.** Test titles start with an acceptance-criterion ID (for example `[AC-3.4]`), and `docs/requirements.md` maps each ID to its test.
- **Computed expectations.** The order-overview test reads the item prices from the page and checks the arithmetic (item total equals the sum of prices, and total equals item total plus tax), so it does not depend on hard-coded amounts.
- **Web-first assertions.** Playwright's `expect` waits and retries automatically, so the tests use no manual sleeps.
- **Config.** `testIdAttribute` is set to `data-test` (the attribute Sauce Demo uses), so locators use `getByTestId`. The base URL can be overridden with `BASE_URL`. Traces are recorded on the first retry, screenshots on failure, and the HTML report is written without opening automatically. Retries (2) and a single worker apply only when the `CI` environment variable is set.
- **Timeouts and workers tuned for a public site.** Checks and actions wait up to 15 seconds, a test up to 60 seconds, and 3 tests run in parallel locally. Six parallel workers made the demo site and the test machine slow enough to cause timeouts.

## Requirements covered

| ID | Acceptance criterion |
|---|---|
| AC-1.1 | A valid user is taken to the products page, which lists 6 products |
| AC-1.2 | A locked-out user is refused with a "locked out" message |
| AC-1.3 | A wrong password is refused with a "do not match" message |
| AC-1.4 | A missing username is rejected with "Username is required" |
| AC-1.5 | A missing password is rejected with "Password is required" |
| AC-1.6 | A visitor who is not logged in cannot open the products page directly |
| AC-2.1 | Adding products updates the cart badge count |
| AC-2.2 | Added products appear in the cart |
| AC-2.3 | Removing a product removes it from the cart and updates the badge |
| AC-3.1 | Checkout is refused when the first name is missing |
| AC-3.2 | Checkout is refused when the last name is missing |
| AC-3.3 | Checkout is refused when the postal code is missing |
| AC-3.4 | The overview item total equals the sum of item prices, and the total equals item total plus tax |
| AC-3.5 | Finishing the order shows the confirmation |

These criteria were written from the observed behaviour of the public demo site, not from a supplied specification. See `docs/requirements.md`.

## A flaky test, and how it was fixed

Repeating one checkout test in WebKit (`--repeat-each`) showed occasional failures where the page stayed on the "Your Information" step. The saved page snapshot showed the First Name box empty while the other two fields were filled, and the site correctly displayed "First Name is required". The first value typed right after the page loads was sometimes lost in WebKit.

`CheckoutPage.fillInformation` now fills all three fields and confirms each holds its value, retrying the whole fill until it does. After the change, a 20-run repeat passed 20 of 20 and the full suite passed 42 of 42. The cause of the lost value was not investigated further.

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

- The tests depend on a public site that can change or be slow.
- Every test that needs a logged-in shopper signs in through the UI. Reusing a saved session would be faster and would put less load on the site; this is not done yet.
- Locators and message text are tied to the site's current markup. Error-message assertions match a distinctive part of the text, not the whole string.
- Only UI behaviour is covered so far.

## Next

- API tests against Restful-Booker in the same framework
- Reuse a logged-in session across tests
