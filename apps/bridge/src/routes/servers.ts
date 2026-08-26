import { Hono } from 'hono';
import { mcpService } from '../services/mcp.js';
import { ToolCallRequestSchema } from '@mcp-web-bridge/protocol';
import { ResultNormalizer, PolicyEngine } from '@mcp-web-bridge/core';

export const serversRouter = new Hono();
const normalizer = new ResultNormalizer();
const policyEngine = new PolicyEngine(); // Use default policy (fail closed)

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

serversRouter.post('/tools/call', async (c) => {
  try {
    const body = await c.req.json();
    const parsed = ToolCallRequestSchema.safeParse(body);

    if (!parsed.success) {
      return c.json({ status: 'error', error: 'Invalid tool call request format' }, 400);
    }

    const { serverName, toolName, arguments: args } = parsed.data;

    // Evaluate policy before execution
    // In a full implementation, we'd fetch the tool's annotations from the connected MCP client's schema.
    // Assuming worst case (confirm) for now if annotations aren't available locally.
    const action = policyEngine.evaluate(toolName);
    if (action === 'confirm') {
      // Return a special status instructing the extension to ask for user confirmation
      return c.json({ status: 'error', error: 'User confirmation required for this tool' }, 403);
    }

    const mcpResult = await mcpService.callTool(serverName, toolName, args);
    const normalized = normalizer.normalize(mcpResult);

    return c.json({ status: 'success', result: normalized });
  } catch (e: any) {
    return c.json({ status: 'error', error: e.message }, 500);
  }
});
