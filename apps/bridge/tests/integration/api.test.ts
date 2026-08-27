import { describe, it, expect, beforeAll } from 'vitest';
import { createApp } from '../../src/app.js';
import { authService } from '../../src/services/auth.js';

describe('Bridge API Integration', () => {
  const app = createApp();

  it('GET /v1/health returns ok', async () => {
    const res = await app.request('/v1/health');
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.status).toBe('ok');
  });

  it('POST /v1/pair returns token for correct code', async () => {
    // Generate a pairing code properly
    const code = authService.generatePairingCode();

    const res = await app.request('/v1/pair', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code }),
    });

    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.token).toBeDefined();
  });

  it('POST /v1/pair returns 403 for wrong code', async () => {
    authService.generatePairingCode(); // Set a new code so it exists
    const res = await app.request('/v1/pair', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: 'wrong' }),
    });

    expect(res.status).toBe(403);
  });

  it('GET /v1/secure/servers requires token', async () => {
    const res = await app.request('/v1/secure/servers');
    expect(res.status).toBe(401);
  });

  it('GET /v1/secure/servers works with valid token', async () => {
    const code = authService.generatePairingCode();
    const tokenRes = await app.request('/v1/pair', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code }),
    });
    const token = (await tokenRes.json()).token;

    const res = await app.request('/v1/secure/servers', {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(Array.isArray(data.servers)).toBe(true);
  });

  it('handles CORS correctly for allowed origin', async () => {
    const res = await app.request('/v1/health', {
      headers: { Origin: 'https://gemini.google.com' },
    });
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe('https://gemini.google.com');
  });

  it('handles CORS correctly for disallowed origin', async () => {
    const res = await app.request('/v1/health', {
      headers: { Origin: 'https://evil.com' },
    });
    expect(res.headers.get('Access-Control-Allow-Origin')).toBeNull();
  });
});
