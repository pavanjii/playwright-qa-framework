# Requirements: Sauce Demo (https://www.saucedemo.com)

These acceptance criteria were written from the observed behaviour of the public demo site, not from a supplied specification.

## US-1 Login

As a shopper, I want to log in so that I can browse and buy products.

| ID | Acceptance criterion | Test |
|---|---|---|
| AC-1.1 | A valid user is taken to the products page, which lists 6 products | `tests/login.spec.ts` |
| AC-1.2 | A locked-out user is refused with a "locked out" message | `tests/login.spec.ts` |
| AC-1.3 | A wrong password is refused with a "do not match" message | `tests/login.spec.ts` |
| AC-1.4 | A missing username is rejected with "Username is required" | `tests/login.spec.ts` |
| AC-1.5 | A missing password is rejected with "Password is required" | `tests/login.spec.ts` |
| AC-1.6 | A visitor who is not logged in cannot open the products page directly | `tests/login.spec.ts` |