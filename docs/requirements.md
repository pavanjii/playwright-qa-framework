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


## US-2 Cart

As a shopper, I want to collect products in a cart so that I can buy them together.

| ID | Acceptance criterion | Test |
|---|---|---|
| AC-2.1 | Adding products updates the cart badge count | `tests/cart.spec.ts` |
| AC-2.2 | Added products appear in the cart | `tests/cart.spec.ts` |
| AC-2.3 | Removing a product removes it from the cart and updates the badge | `tests/cart.spec.ts` |

## US-3 Checkout

As a shopper, I want to check out so that I can place my order.

| ID | Acceptance criterion | Test |
|---|---|---|
| AC-3.1 | Checkout is refused when the first name is missing | `tests/checkout.spec.ts` |
| AC-3.2 | Checkout is refused when the last name is missing | `tests/checkout.spec.ts` |
| AC-3.3 | Checkout is refused when the postal code is missing | `tests/checkout.spec.ts` |
| AC-3.4 | The overview item total equals the sum of item prices, and the total equals item total plus tax | `tests/checkout.spec.ts` |
| AC-3.5 | Finishing the order shows the confirmation | `tests/checkout.spec.ts` |
## US-4 Bookings API (Restful-Booker, https://restful-booker.herokuapp.com)

As an API client, I want to manage bookings so that reservations can be created, read, changed and removed.

| ID | Acceptance criterion | Test |
|---|---|---|
| AC-4.1 | The service is up | `tests/api/booking.spec.ts` |
| AC-4.2 | Valid admin credentials return a token | `tests/api/booking.spec.ts` |
| AC-4.3 | Bad credentials do not return a token | `tests/api/booking.spec.ts` |
| AC-4.4 | Creating a booking returns an id and echoes the data | `tests/api/booking.spec.ts` |
| AC-4.5 | A created booking can be read back | `tests/api/booking.spec.ts` |
| AC-4.6 | A full update replaces the stored booking | `tests/api/booking.spec.ts` |
| AC-4.7 | A partial update changes only the given fields | `tests/api/booking.spec.ts` |
| AC-4.8 | Updating without a token is forbidden and changes nothing | `tests/api/booking.spec.ts` |
| AC-4.9 | Deleting a booking removes it | `tests/api/booking.spec.ts` |
| AC-4.10 | An unknown booking id returns 404 | `tests/api/booking.spec.ts` |

These criteria were written from the observed behaviour of the public practice API, not from a supplied specification.

## US-5 Bookings API contract and validation

As an API client, I want responses to keep a predictable shape and invalid requests to be refused, so that I can rely on the service.

| ID | Acceptance criterion | Test |
|---|---|---|
| AC-5.1 | The booking list returns objects with numeric ids | `tests/api/booking-contract.spec.ts` |
| AC-5.2 | A created booking's response has the documented shape and types | `tests/api/booking-contract.spec.ts` |
| AC-5.3 | A booking read back has the documented shape and types | `tests/api/booking-contract.spec.ts` |
| AC-5.4 | The booking list can be filtered by first name | `tests/api/booking-contract.spec.ts` |
| AC-5.5 | A booking missing a required field is rejected | `tests/api/booking-contract.spec.ts` |
| AC-5.6 | Deleting without a token is forbidden and keeps the booking | `tests/api/booking-contract.spec.ts` |
| AC-5.7 | An invalid token is refused | `tests/api/booking-contract.spec.ts` |

These criteria were written from the observed behaviour of the public practice API, not from a supplied specification.
