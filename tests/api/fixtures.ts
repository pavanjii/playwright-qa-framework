import { test as base, expect } from '@playwright/test';
import { BookingClient, Booking } from '../../api/bookingClient';
import { newBooking } from '../../api/bookingData';

type Created = {
  id: number;
  data: Booking;
  body: { bookingid: number; booking: Booking };
};

type ApiFixtures = {
  bookings: BookingClient;
  token: string;
  createBooking: (overrides?: Partial<Booking>) => Promise<Created>;
};

export const test = base.extend<ApiFixtures>({
  bookings: async ({ request }, use) => {
    await use(new BookingClient(request));
  },

  token: async ({ bookings }, use) => {
    await use(await bookings.login());
  },

  // Creates a booking through the API and deletes it again after the test,
  // so the shared public service is left as it was found.
  createBooking: async ({ bookings, token }, use) => {
    const ids: number[] = [];
    await use(async (overrides = {}) => {
      const data = newBooking(overrides);
      const res = await bookings.create(data);
      expect(res.status()).toBe(200);
      const body = await res.json();
      ids.push(body.bookingid);
      return { id: body.bookingid as number, data, body };
    });
    for (const id of ids) {
      await bookings.remove(id, token);
    }
  },
});

export { expect };
