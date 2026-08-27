import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { mcpService } from '../../src/services/mcp.js';
import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

describe('Bridge <-> MCP HTTP stream fixture integration', () => {
  const serverName = 'test-http';
  let serverProcess: any;

  beforeAll(async () => {
    const scriptPath = path.resolve(__dirname, '../fixtures/mock-mcp-http.js');
    serverProcess = spawn('node', [scriptPath], { stdio: 'inherit' });

    // Wait a bit for the server to start
    await new Promise(r => setTimeout(r, 1000));

    await mcpService.connectServer(serverName, {
      transport: 'streamable-http',
      url: 'http://127.0.0.1:37892/sse'
    });
  });

  afterAll(() => {
    if (serverProcess) {
      serverProcess.kill();
    }
  });

  it('should initialize and list tools', async () => {
    const state = mcpService.getServerState(serverName);
    expect(state).toBeDefined();
    expect(state?.status).toBe('connected');
    expect(state?.toolsCount).toBeGreaterThan(0);
  });

  it('should call tool and return result', async () => {
    const res = await mcpService.callTool(serverName, 'http_tool', { msg: 'hello_http' });
    expect(res.content[0].text).toBe('HTTP Echo: hello_http');
  });
});
