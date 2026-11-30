import { test, expect } from './fixtures';
import { newBooking } from '../../api/bookingData';
import { ADMIN } from '../../data/api';

test.describe('US-4 Bookings API', () => {
  test('[AC-4.1] the service is up', async ({ bookings }) => {
    const res = await bookings.ping();
    expect(res.status()).toBe(201);
  });

  test('[AC-4.2] valid admin credentials return a token', async ({ bookings }) => {
    const res = await bookings.createToken(ADMIN.username, ADMIN.password);
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(typeof body.token).toBe('string');
    expect(body.token.length).toBeGreaterThan(0);
  });

  test('[AC-4.3] bad credentials do not return a token', async ({ bookings }) => {
    const res = await bookings.createToken(ADMIN.username, 'wrong-password');
    const body = await res.json();
    expect(body.token).toBeUndefined();
    expect(body.reason).toBe('Bad credentials');
  });

  test('[AC-4.4] creating a booking returns an id and echoes the data', async ({ createBooking }) => {
    const created = await createBooking();
    expect(typeof created.id).toBe('number');
    expect(created.body.booking).toEqual(created.data);
  });

  test('[AC-4.5] a created booking can be read back', async ({ bookings, createBooking }) => {
    const created = await createBooking();
    const res = await bookings.get(created.id);
    expect(res.status()).toBe(200);
    expect(await res.json()).toEqual(created.data);
  });

  test('[AC-4.6] a full update replaces the stored booking', async ({
    bookings,
    token,
    createBooking,
  }) => {
    const created = await createBooking();
    const updated = newBooking({ firstname: 'Updated', totalprice: 999, depositpaid: false });

    const res = await bookings.update(created.id, updated, token);
    expect(res.status()).toBe(200);
    expect(await res.json()).toEqual(updated);

    const readBack = await bookings.get(created.id);
    expect(await readBack.json()).toEqual(updated);
  });

  test('[AC-4.7] a partial update changes only the given fields', async ({
    bookings,
    token,
    createBooking,
  }) => {
    const created = await createBooking();
    const res = await bookings.partialUpdate(created.id, { firstname: 'Patched' }, token);
    expect(res.status()).toBe(200);
    expect(await res.json()).toEqual({ ...created.data, firstname: 'Patched' });
  });

  test('[AC-4.8] updating without a token is forbidden and changes nothing', async ({
    bookings,
    createBooking,
  }) => {
    const created = await createBooking();
    const res = await bookings.update(created.id, newBooking({ firstname: 'Nope' }));
    expect(res.status()).toBe(403);

    const readBack = await bookings.get(created.id);
    expect((await readBack.json()).firstname).toBe(created.data.firstname);
  });

  test('[AC-4.9] deleting a booking removes it', async ({ bookings, token, createBooking }) => {
    const created = await createBooking();
    const del = await bookings.remove(created.id, token);
    expect(del.status()).toBe(201);

    const res = await bookings.get(created.id);
    expect(res.status()).toBe(404);
  });

  test('[AC-4.10] an unknown booking id returns 404', async ({ bookings }) => {
    const res = await bookings.get(999999999);
    expect(res.status()).toBe(404);
  });
});
