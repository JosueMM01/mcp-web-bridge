// A dummy stdio MCP server script that responds with a static message
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  terminal: false,
});

rl.on('line', (line) => {
  try {
    const msg = JSON.parse(line);
    // Respond to initialize
    if (msg.method === 'initialize') {
      console.log(
        JSON.stringify({
          jsonrpc: '2.0',
          id: msg.id,
          result: {
            protocolVersion: '2024-11-05',
            capabilities: {},
            serverInfo: { name: 'dummy-server', version: '1.0.0' },
          },
        }),
      );
    } else if (msg.method === 'notifications/initialized') {
      // do nothing
    } else if (msg.method === 'tools/list') {
      console.log(
        JSON.stringify({
          jsonrpc: '2.0',
          id: msg.id,
          result: {
            tools: [
              {
                name: 'test_tool',
                description: 'A test tool',
                inputSchema: { type: 'object', properties: {} },
              },
            ],
          },
        }),
      );
    } else if (msg.method === 'tools/call') {
      console.log(
        JSON.stringify({
          jsonrpc: '2.0',
          id: msg.id,
          result: {
            content: [{ type: 'text', text: 'Hello from dummy tool!' }],
          },
        }),
      );
    }
  } catch (e) {
    // ignore
  }
});
