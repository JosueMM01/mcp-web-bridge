#!/usr/bin/env node
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { SSEServerTransport } from '@modelcontextprotocol/sdk/server/sse.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import express from 'express';
import cors from 'cors';

const server = new Server({
  name: "mock-http-server",
  version: "1.0.0",
}, {
  capabilities: {
    tools: {}
  }
});

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "http_tool",
        description: "A test HTTP tool",
        inputSchema: {
          type: "object",
          properties: {
            msg: { type: "string" }
          },
          required: ["msg"]
        }
      }
    ]
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  if (request.params.name === "http_tool") {
    return {
      content: [
        { type: "text", text: `HTTP Echo: ${request.params.arguments.msg}` }
      ]
    };
  }
  throw new Error("Tool not found");
});

const app = express();
app.use(cors());

let transport;

app.get('/sse', async (req, res) => {
  transport = new SSEServerTransport('/messages', res);
  await server.connect(transport);
});

app.post('/messages', async (req, res) => {
  if (transport) {
    await transport.handlePostMessage(req, res);
  } else {
    res.status(503).send('No transport');
  }
});

app.listen(37892, () => {
  console.log('Mock HTTP server running on port 37892');
});
