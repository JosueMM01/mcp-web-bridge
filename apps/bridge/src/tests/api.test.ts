import { describe, it, expect, beforeEach } from 'vitest';
import { createApp } from '../app.js';
import { authService } from '../services/auth.js';

describe('Bridge API', () => {
  const app = createApp();

  beforeEach(() => {
    authService.revokeToken();
    // generate a code but don't do anything with it unless explicitly needed
  });

  it('GET /v1/health returns ok', async () => {
    const res = await app.request('/v1/health');
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toHaveProperty('status', 'ok');
  });

  it('POST /v1/pair generates token with correct code', async () => {
    const code = authService.generatePairingCode();
    const res = await app.request('/v1/pair', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code }),
    });

    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toHaveProperty('token');
  });

  it('POST /v1/pair rejects invalid code', async () => {
    authService.generatePairingCode();
    const res = await app.request('/v1/pair', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: 'wrong' }),
    });

    expect(res.status).toBe(403);
  });
});
