import { describe, it, expect, beforeAll } from 'vitest';
import { mcpService } from '../../src/services/mcp.js';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

describe('Bridge <-> MCP stdio fixture integration', () => {
  const serverName = 'test-stdio';

  beforeAll(async () => {
    const scriptPath = path.resolve(__dirname, '../fixtures/mock-mcp-stdio.js');
    await mcpService.connectServer(serverName, {
      transport: 'stdio',
      command: 'node',
      args: [scriptPath],
    });
  });

  it('should initialize and list tools', async () => {
    const state = mcpService.getServerState(serverName);
    expect(state).toBeDefined();
    expect(state?.status).toBe('connected');
    expect(state?.toolsCount).toBeGreaterThan(0);
  });

  it('should call tool and return result', async () => {
    const res = await mcpService.callTool(serverName, 'test_tool', { msg: 'hello' });
    expect(res.content[0].text).toBe('Echo: hello');
  });
});
