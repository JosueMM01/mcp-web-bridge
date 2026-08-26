import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { SSEClientTransport } from '@modelcontextprotocol/sdk/client/sse.js'; // Fallback / alias for HTTP stream
import type { Transport } from '@modelcontextprotocol/sdk/shared/transport.js';

export interface ServerConfig {
  transport: 'stdio' | 'streamable-http';
  command?: string;
  args?: string[];
  url?: string;
}

export interface McpServerState {
  name: string;
  transportType: 'stdio' | 'streamable-http';
  status: 'disconnected' | 'connecting' | 'connected' | 'error' | 'restarting';
  client: Client | null;
  transport: Transport | null;
  lastError?: string;
  toolsCount: number;
}

export class McpService {
  private servers: Map<string, McpServerState> = new Map();

  async connectServer(name: string, config: ServerConfig): Promise<void> {
    const state: McpServerState = {
      name,
      transportType: config.transport,
      status: 'connecting',
      client: null,
      transport: null,
      toolsCount: 0,
    };
    this.servers.set(name, state);

    try {
      let transport: Transport;

      if (config.transport === 'stdio') {
        if (!config.command) throw new Error('Missing command for stdio transport');
        transport = new StdioClientTransport({
          command: config.command,
          args: config.args || [],
        });
      } else if (config.transport === 'streamable-http') {
        if (!config.url) throw new Error('Missing url for streamable-http transport');
        transport = new SSEClientTransport(new URL(config.url));
      } else {
        throw new Error('Unsupported transport');
      }

      const client = new Client(
        {
          name: 'mcp-web-bridge',
          version: '0.1.0',
        },
        { capabilities: {} },
      );

      state.client = client;
      state.transport = transport;

      await client.connect(transport);
      state.status = 'connected';

      // Fetch initial tools to update toolsCount
      const tools = await client.listTools();
      state.toolsCount = tools.tools.length;

      console.log(
        `[MCP] Conectado exitosamente a servidor: ${name} (${state.toolsCount} herramientas)`,
      );
    } catch (e: any) {
      state.status = 'error';
      state.lastError = e.message;
      console.error(`[MCP] Error conectando a ${name}: ${e.message}`);
    }
  }

  getServerState(name: string): McpServerState | undefined {
    return this.servers.get(name);
  }

  getAllServers(): McpServerState[] {
    return Array.from(this.servers.values());
  }

  async callTool(serverName: string, toolName: string, args: any): Promise<any> {
    const state = this.servers.get(serverName);
    if (!state || state.status !== 'connected' || !state.client) {
      throw new Error(`Server ${serverName} is not connected`);
    }

    try {
      const result = await state.client.callTool({
        name: toolName,
        arguments: args,
      });
      return result;
    } catch (e: any) {
      console.error(`[MCP] Error ejecutando herramienta ${toolName} en ${serverName}:`, e);
      throw e;
    }
  }
}

export const mcpService = new McpService();
