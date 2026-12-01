import { APIRequestContext, APIResponse } from '@playwright/test';
import { ADMIN } from '../data/api';

export type Booking = {
  firstname: string;
  lastname: string;
  totalprice: number;
  depositpaid: boolean;
  bookingdates: { checkin: string; checkout: string };
  additionalneeds?: string;
};

function authHeaders(token?: string): Record<string, string> {
  return token ? { Cookie: `token=${token}` } : {};
}

// A small client for the Restful-Booker API. Tests call these methods and
// never build URLs or headers themselves.
export class BookingClient {
  readonly request: APIRequestContext;

  constructor(request: APIRequestContext) {
    this.request = request;
  }

  ping(): Promise<APIResponse> {
    return this.request.get('/ping');
  }

  createToken(username: string, password: string): Promise<APIResponse> {
    return this.request.post('/auth', { data: { username, password } });
  }

  async login(username = ADMIN.username, password = ADMIN.password): Promise<string> {
    const res = await this.createToken(username, password);
    const body = await res.json();
    if (!body.token) {
      throw new Error(`Login failed: ${JSON.stringify(body)}`);
    }
    return body.token;
  }

  create(booking: Booking): Promise<APIResponse> {
    return this.request.post('/booking', { data: booking });
  }

  // Sends any payload as is, for tests that need an invalid booking.
  createRaw(data: unknown): Promise<APIResponse> {
    return this.request.post('/booking', { data });
  }

  list(params?: Record<string, string>): Promise<APIResponse> {
    return this.request.get('/booking', { params });
  }

  get(id: number): Promise<APIResponse> {
    return this.request.get(`/booking/${id}`);
  }

  update(id: number, booking: Booking, token?: string): Promise<APIResponse> {
    return this.request.put(`/booking/${id}`, { data: booking, headers: authHeaders(token) });
  }

  partialUpdate(id: number, changes: Partial<Booking>, token?: string): Promise<APIResponse> {
    return this.request.patch(`/booking/${id}`, { data: changes, headers: authHeaders(token) });
  }

  remove(id: number, token?: string): Promise<APIResponse> {
    return this.request.delete(`/booking/${id}`, { headers: authHeaders(token) });
  }
}
