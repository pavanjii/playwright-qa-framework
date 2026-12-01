import { test, expect } from './fixtures';
import { newBooking } from '../../api/bookingData';

const DATE = /^\d{4}-\d{2}-\d{2}$/;

// The documented shape of a booking, with types instead of fixed values.
const bookingShape = {
  firstname: expect.any(String),
  lastname: expect.any(String),
  totalprice: expect.any(Number),
  depositpaid: expect.any(Boolean),
  bookingdates: {
    checkin: expect.stringMatching(DATE),
    checkout: expect.stringMatching(DATE),
  },
  additionalneeds: expect.any(String),
};

test.describe('US-5 Bookings API contract and validation', () => {
  test('[AC-5.1] the booking list returns objects with numeric ids', async ({
    bookings,
    createBooking,
  }) => {
    await createBooking();
    const res = await bookings.list();
    expect(res.status()).toBe(200);

    const body = await res.json();
    expect(Array.isArray(body)).toBe(true);
    expect(body.length).toBeGreaterThan(0);
    for (const item of body.slice(0, 20)) {
      expect(item).toEqual({ bookingid: expect.any(Number) });
    }
  });

  test('[AC-5.2] a created booking response has the documented shape and types', async ({
    createBooking,
  }) => {
    const created = await createBooking();
    expect(created.body).toMatchObject({
      bookingid: expect.any(Number),
      booking: bookingShape,
    });
  });

  test('[AC-5.3] a booking read back has the documented shape and types', async ({
    bookings,
    createBooking,
  }) => {
    const created = await createBooking();
    const res = await bookings.get(created.id);
    expect(res.status()).toBe(200);
    expect(await res.json()).toMatchObject(bookingShape);
  });

  test('[AC-5.4] the booking list can be filtered by first name', async ({
    bookings,
    createBooking,
  }) => {
    const unique = `Filter${Date.now()}`;
    const created = await createBooking({ firstname: unique });

    const res = await bookings.list({ firstname: unique });
    expect(res.status()).toBe(200);
    const ids = (await res.json()).map((item: { bookingid: number }) => item.bookingid);
    expect(ids).toContain(created.id);
  });

  const required = ['firstname', 'lastname', 'totalprice', 'depositpaid', 'bookingdates'];

  for (const field of required) {
    test(`[AC-5.5] a booking without ${field} is rejected`, async ({ bookings }) => {
      const data: Record<string, unknown> = { ...newBooking() };
      delete data[field];

      const res = await bookings.createRaw(data);
      expect(res.status()).toBeGreaterThanOrEqual(400);
    });
  }

  test('[AC-5.6] deleting without a token is forbidden and keeps the booking', async ({
    bookings,
    createBooking,
  }) => {
    const created = await createBooking();

    const res = await bookings.remove(created.id);
    expect(res.status()).toBe(403);

    const readBack = await bookings.get(created.id);
    expect(readBack.status()).toBe(200);
  });

  test('[AC-5.7] an invalid token is refused', async ({ bookings, createBooking }) => {
    const created = await createBooking();

    const res = await bookings.update(
      created.id,
      newBooking({ firstname: 'Nope' }),
      'not-a-real-token',
    );
    expect(res.status()).toBe(403);
  });
});
