import { Hono } from 'hono';
import { mcpService } from '../services/mcp.js';
import { confirmationService } from '../services/confirmation.js';
import {
  ToolCallRequestSchema,
  ToolCallResponse,
  ConfirmationActionRequestSchema,
} from '@mcp-web-bridge/protocol';
import { ResultNormalizer, PolicyEngine } from '@mcp-web-bridge/core';
import crypto from 'crypto';

export const serversRouter = new Hono();
const normalizer = new ResultNormalizer();
const policyEngine = new PolicyEngine();

serversRouter.get('/servers', (c) => {
  const states = mcpService.getAllServers();
  const servers = states.map((s) => ({
    name: s.name,
    transport: s.transportType,
    status: s.status,
    toolsCount: s.toolsCount,
    lastError: s.lastError,
  }));
  return c.json({ servers });
});

serversRouter.post('/tools/confirm', async (c) => {
  try {
    const body = await c.req.json();
    const parsed = ConfirmationActionRequestSchema.safeParse(body);
    if (!parsed.success) {
      return c.json({ status: 'error', error: 'Invalid confirmation format' }, 400);
    }

    const { confirmationId, action } = parsed.data;
    let success = false;
    if (action === 'approve') {
      success = confirmationService.approveConfirmation(confirmationId);
    } else {
      success = confirmationService.cancelConfirmation(confirmationId);
    }

    if (success) {
      return c.json({ status: 'ok' });
    } else {
      return c.json({ status: 'error', error: 'Invalid or expired confirmation' }, 403);
    }
  } catch (e) {
    return c.json({ status: 'error', error: 'Bad Request' }, 400);
  }
});

serversRouter.post('/tools/call', async (c) => {
  try {
    const body = await c.req.json();
    const parsed = ToolCallRequestSchema.safeParse(body);

    if (!parsed.success) {
      return c.json({ status: 'error', error: 'Invalid tool call request format' }, 400);
    }

    const { serverName, toolName, arguments: args, confirmationId } = parsed.data;
    const callId = parsed.data.callId || crypto.randomUUID();

    // Check if we are trying to execute a confirmed call
    if (confirmationId) {
      const isAuthorized = confirmationService.consumeForExecution(
        confirmationId,
        callId,
        serverName,
        toolName,
        args,
      );
      if (!isAuthorized) {
        return c.json({ status: 'error', error: 'PermissionDenied' }, 403);
      }
    } else {
      // Evaluate policy before execution
      const action = policyEngine.evaluate(toolName, {}); // We should fetch tool schema annotations here
      if (action === 'confirm') {
        const isDestructive = false; // We would determine this from annotations
        const cId = confirmationService.createPendingConfirmation(
          callId,
          serverName,
          toolName,
          args,
          isDestructive,
        );

        const response: ToolCallResponse = {
          status: 'requires_confirmation',
          confirmationRequest: {
            confirmationId: cId,
            isDestructive,
          },
        };
        return c.json(response, 403);
      }
    }

    const mcpResult = await mcpService.callTool(serverName, toolName, args);
    const normalized = normalizer.normalize(mcpResult);

    return c.json({ status: 'success', result: normalized });
  } catch (e: any) {
    return c.json({ status: 'error', error: e.message }, 500);
  }
});
