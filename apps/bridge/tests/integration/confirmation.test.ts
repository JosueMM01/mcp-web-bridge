import { describe, it, expect, beforeAll } from 'vitest';
import { createApp } from '../../src/app.js';
import { authService } from '../../src/services/auth.js';
import { mcpService } from '../../src/services/mcp.js';
import { confirmationService } from '../../src/services/confirmation.js';

describe('Bridge API - Confirmation Flow Integration', () => {
  const app = createApp();
  let token: string;
  let confirmationId: string;
  const callId = 'test-call-123';
  const serverName = 'test-server';
  const toolName = 'dangerous_tool';
  const args = { file: 'index.js' };

  beforeAll(async () => {
    // Generate valid token
    const code = authService.generatePairingCode();
    const tokenRes = await app.request('/v1/pair', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code }),
    });
    token = (await tokenRes.json()).token;

    // Mock MCP service for this test
    mcpService.callTool = async () => {
      return { content: [{ text: 'success' }] };
    };
  });

  it('first call without confirmationId returns 403 requires_confirmation', async () => {
    const res = await app.request('/v1/secure/tools/call', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ serverName, toolName, arguments: args, callId }),
    });

    expect(res.status).toBe(403);
    const data = await res.json();
    expect(data.status).toBe('requires_confirmation');
    expect(data.confirmationRequest).toBeDefined();
    expect(data.confirmationRequest.confirmationId).toBeDefined();

    confirmationId = data.confirmationRequest.confirmationId;
  });

  it('second call with unapproved confirmationId returns 403', async () => {
    const res = await app.request('/v1/secure/tools/call', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ serverName, toolName, arguments: args, callId, confirmationId }),
    });

    expect(res.status).toBe(403);
    const data = await res.json();
    expect(data.error).toBe('PermissionDenied');
  });

  it('approve confirmation via /confirm', async () => {
    const res = await app.request('/v1/secure/tools/confirm', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ confirmationId, action: 'approve' }),
    });

    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.status).toBe('ok');
  });

  it('call with approved confirmationId succeeds and consumes token', async () => {
    const res = await app.request('/v1/secure/tools/call', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ serverName, toolName, arguments: args, callId, confirmationId }),
    });

    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.status).toBe('success');
  });

  it('subsequent call with same consumed confirmationId fails', async () => {
    const res = await app.request('/v1/secure/tools/call', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ serverName, toolName, arguments: args, callId, confirmationId }),
    });

    expect(res.status).toBe(403);
  });

  it('call with different args fails even if approved', async () => {
    // create a new one
    const newConfirmId = confirmationService.createPendingConfirmation(
      'call2',
      serverName,
      toolName,
      args,
      true,
    );
    confirmationService.approveConfirmation(newConfirmId);

    const res = await app.request('/v1/secure/tools/call', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        serverName,
        toolName,
        arguments: { file: 'other.js' },
        callId: 'call2',
        confirmationId: newConfirmId,
      }),
    });

    expect(res.status).toBe(403);
  });

  it('cancelled confirmation fails', async () => {
    const cancelId = confirmationService.createPendingConfirmation(
      'call3',
      serverName,
      toolName,
      args,
      true,
    );

    // cancel it
    await app.request('/v1/secure/tools/confirm', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ confirmationId: cancelId, action: 'cancel' }),
    });

    const res = await app.request('/v1/secure/tools/call', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        serverName,
        toolName,
        arguments: args,
        callId: 'call3',
        confirmationId: cancelId,
      }),
    });

    expect(res.status).toBe(403);
  });
});
