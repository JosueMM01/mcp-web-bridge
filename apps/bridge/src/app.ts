import { Hono } from 'hono';
import { serve } from '@hono/node-server';
import { cors } from 'hono/cors';
import { authService } from './services/auth.js';
import { serversRouter } from './routes/servers.js';
import {
  HealthResponseSchema,
  PairingRequestSchema,
  PairingResponseSchema,
} from '@mcp-web-bridge/protocol';

export function createApp() {
  const app = new Hono();

  // Restrict CORS strictly to the Gemini domain per security requirements
  app.use(
    '*',
    cors({
      origin: 'https://gemini.google.com',
      allowHeaders: ['Content-Type', 'Authorization'],
    }),
  );

  // Public Endpoints
  app.get('/v1/health', (c) => {
    return c.json({ status: 'ok', version: '0.1.0' });
  });

  // Removed the internal generate-code endpoint.
  // In a real local desktop app, the code is shown on the local UI/CLI, not over the network.
  // We'll leave it out of the HTTP API to prevent malicious websites from fetching it.

  app.post('/v1/pair', async (c) => {
    try {
      const body = await c.req.json();
      const result = PairingRequestSchema.safeParse(body);

      if (!result.success) {
        return c.json({ error: 'Invalid request' }, 400);
      }

      const token = authService.verifyCodeAndGenerateToken(result.data.code);
      if (token) {
        return c.json({ token });
      } else {
        return c.json({ error: 'Invalid pairing code' }, 403);
      }
    } catch (e) {
      return c.json({ error: 'Invalid JSON' }, 400);
    }
  });

  // Secure Endpoints
  app.use('/v1/secure/*', async (c, next) => {
    const authHeader = c.req.header('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    const token = authHeader.substring(7);
    if (!authService.validateToken(token)) {
      return c.json({ error: 'Invalid Token' }, 403);
    }
    await next();
  });

  app.route('/v1/secure', serversRouter);

  return app;
}
