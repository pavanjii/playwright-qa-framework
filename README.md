![Playwright Tests](https://github.com/pavanjii/playwright-qa-framework/actions/workflows/playwright.yml/badge.svg)

# Playwright QA framework (UI and API)

Test automation written in TypeScript with Playwright, covering two public practice systems:

- **UI:** [Sauce Demo](https://www.saucedemo.com), a practice online shop. Tests use the Page Object Model and fixtures and run in Chromium, Firefox, and WebKit.
- **API:** [Restful-Booker](https://restful-booker.herokuapp.com), a practice booking REST API. Tests use a small reusable client class and run as their own Playwright project.

Every test is tied to an acceptance criterion in `docs/requirements.md`.

## Status

| Area | Tests | Runs |
|---|---|---|
| Login (US-1) | 6 | 18 (3 browsers) |
| Cart (US-2) | 3 | 9 |
| Checkout (US-3) | 5 | 15 |
| Bookings API (US-4) | 10 | 10 |
| Bookings API contract and validation (US-5) | 11 | 11 |
| Saved-login setup | 1 | 1 |
| **Total** | **36** | **64 passing (about 1 minute locally, about 1.5 minutes in CI)** |

CI: a GitHub Actions workflow runs the whole suite on every push and pull request (see the Actions tab and the badge above).

![Playwright HTML report showing all tests passed](docs/images/playwright-report.png)

## Project layout

```
playwright.config.ts          # base URLs, browsers, setup and api projects, timeouts, workers, reporters
data/users.ts                 # UI test users (the public ones shown on the Sauce Demo login page)
data/shop.ts                  # product names and customer details used by the UI tests
data/api.ts                   # Restful-Booker admin credentials (published in its docs; env overrides)
pages/LoginPage.ts            # page object: login form
pages/InventoryPage.ts        # page object: products page
pages/CartPage.ts             # page object: cart
pages/CheckoutPage.ts         # page object: checkout form
api/bookingClient.ts          # API client: ping, token, create, list, get, update, patch, delete
api/bookingData.ts            # builder for booking test data
tests/auth.setup.ts           # signs in once through the UI and saves the session
tests/fixtures.ts             # UI fixtures: page objects and a loggedIn fixture
tests/login.spec.ts           # UI login tests (start signed out)
tests/cart.spec.ts            # UI cart tests
tests/checkout.spec.ts        # UI checkout tests
tests/api/fixtures.ts         # API fixtures: client, auth token, self-cleaning booking creator
tests/api/booking.spec.ts     # bookings API lifecycle tests
tests/api/booking-contract.spec.ts  # API response shape and validation tests
utils/auth.ts                 # path of the saved session file
utils/money.ts                # turns text like "Item total: $39.98" into a number
docs/requirements.md          # user stories and acceptance criteria
.github/workflows/playwright.yml
```

The saved session (`playwright/.auth/`) is created on each run and is not committed.

## Design choices

**Shared**

- **Requirements traceability.** Test titles start with an acceptance-criterion ID (for example `[AC-3.4]`), and `docs/requirements.md` maps each ID to its test.
- **Web-first assertions.** Playwright's `expect` waits and retries automatically, so the tests use no manual sleeps.
- **Separate projects.** The three browser projects ignore `tests/api`; the `api` project runs those tests once, not once per browser.
- **Config.** Base URLs can be overridden with `BASE_URL` (UI) and `BOOKER_URL` (API). Traces are recorded on the first retry, screenshots on failure, and the HTML report is written without opening automatically. Retries (2) and a single worker apply only when the `CI` environment variable is set.
- **Timeouts and workers tuned for public sites.** Checks and actions wait up to 15 seconds, a test up to 60 seconds, and 3 tests run in parallel locally. Six parallel workers made the demo site and the test machine slow enough to cause timeouts.

**UI**

- **Page Object Model.** Each page's locators and actions live in one class, so a UI change is one edit.
- **Saved login session.** A `setup` project signs in once through the UI and saves the session. The browser projects depend on it and start each test already signed in, so the cart and checkout tests no longer repeat the login and send fewer requests to the demo site. The login tests ignore the saved session so they start signed out.
- **Fixtures.** Tests get ready-made page objects. Tests that need a signed-in shopper ask for the `loggedIn` fixture, which opens the products page.
- **Data-driven failure cases.** The login failures and the missing-field checkout failures each come from one data table and one test body.
- **Computed expectations.** The order-overview test reads the prices from the page and checks the arithmetic (item total equals the sum of prices, total equals item total plus tax), so it does not depend on hard-coded amounts.
- `testIdAttribute` is set to `data-test` (the attribute Sauce Demo uses), so locators use `getByTestId`.

**API**

- **Client class.** Tests call `BookingClient` methods and never build URLs or headers themselves.
- **Self-cleaning test data.** The `createBooking` fixture creates a booking through the API and deletes it after the test, because the practice service is shared with other people.
- **Read-after-write checks.** Update and delete tests read the booking back to prove the change happened, not just that the response was successful.
- **Contract checks.** Response bodies are matched against the documented shape using types (string, number, boolean, date format) instead of fixed values.
- **Negative cases.** A bad login returns no token, update and delete without a token are forbidden, an invalid token is refused, an unknown id returns 404, and a booking missing a required field is rejected.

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
| AC-4.1 | The booking service is up |
| AC-4.2 | Valid admin credentials return a token |
| AC-4.3 | Bad credentials do not return a token |
| AC-4.4 | Creating a booking returns an id and echoes the data |
| AC-4.5 | A created booking can be read back |
| AC-4.6 | A full update replaces the stored booking |
| AC-4.7 | A partial update changes only the given fields |
| AC-4.8 | Updating without a token is forbidden and changes nothing |
| AC-4.9 | Deleting a booking removes it |
| AC-4.10 | An unknown booking id returns 404 |
| AC-5.1 | The booking list returns objects with numeric ids |
| AC-5.2 | A created booking's response has the documented shape and types |
| AC-5.3 | A booking read back has the documented shape and types |
| AC-5.4 | The booking list can be filtered by first name |
| AC-5.5 | A booking missing a required field is rejected (five fields, one test each) |
| AC-5.6 | Deleting without a token is forbidden and keeps the booking |
| AC-5.7 | An invalid token is refused |

These criteria were written from the observed behaviour of the public practice systems, not from supplied specifications. See `docs/requirements.md`.

## Observed API behaviour

Restful-Booker answers some calls in non-standard ways, and the tests encode what the service actually does: `ping` returns 201, creating a booking returns 200, deleting a booking returns 201, and a login with bad credentials returns 200 with a `reason` field instead of a token. For a booking with a missing required field the tests assert only that the status is 400 or higher, because the exact code for that case is not documented.

## A flaky test, and how it was fixed

Repeating one checkout test in WebKit (`--repeat-each`) showed occasional failures where the page stayed on the "Your Information" step. The saved page snapshot showed the First Name box empty while the other two fields were filled, and the site correctly displayed "First Name is required". The first value typed right after the page loads was sometimes lost in WebKit.

`CheckoutPage.fillInformation` now fills all three fields and confirms each holds its value, retrying the whole fill until it does. After the change, a 20-run repeat passed 20 of 20 and the full suite passed. The cause of the lost value was not investigated further.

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
npx playwright test --project=api          # API tests only
npx playwright test --project=chromium     # UI tests in one browser (the login setup runs first)
npx playwright test --headed               # watch the browser
npx playwright test --ui                   # interactive mode
```

To point the tests at different targets (PowerShell):

```powershell
$env:BASE_URL = "https://example.com"; npx playwright test
$env:BOOKER_URL = "https://example.com"; npx playwright test --project=api
```

## Limitations

- Both systems are public practice sites that can change, be slow, or reset. The API is shared with other people; the tests clean up what they create, but another user's activity could still affect a run.
- Locators and message text are tied to the site's current markup. Error-message assertions match a distinctive part of the text, not the whole string.
- The API response checks match types, not a formal schema document, and the tests do not cover every field combination.
- The saved session assumes Sauce Demo keeps its session in cookies and browser storage; if the site changes how it signs users in, the setup step is the place to update.

## Next

- Validate API responses against a formal JSON Schema
- Add more UI areas (product sorting, logout) with new page objects
