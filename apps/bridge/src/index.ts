import { serve } from '@hono/node-server';
import { createApp } from './app.js';
import { loadConfigAndConnect } from './services/config.js';

async function bootstrap() {
  await loadConfigAndConnect();

  const port = parseInt(process.env.PORT || '37891', 10);
  const app = createApp();

  console.log(`[MCP Web Bridge] Starting on http://127.0.0.1:${port}`);

  serve({
    fetch: app.fetch,
    port,
    hostname: '127.0.0.1', // Bind to localhost only
  });
}

bootstrap();
