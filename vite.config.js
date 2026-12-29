import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { handleBikeAiRequest } from './server/bikeAiHandler.js';

function bikeAiDevPlugin() {
  return {
    name: 'revvibe-bike-ai-api',
    configureServer(server) {
      server.middlewares.use('/api/bike-ai', async (req, res) => {
        res.setHeader('Content-Type', 'application/json');
        if (req.method === 'GET') {
          const out = await handleBikeAiRequest({ mode: 'status' });
          res.statusCode = out.status;
          res.end(JSON.stringify(out.body));
          return;
        }
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end(JSON.stringify({ error: 'Method not allowed' }));
          return;
        }
        let raw = '';
        req.on('data', (chunk) => {
          raw += chunk;
        });
        req.on('end', async () => {
          try {
            const payload = raw ? JSON.parse(raw) : {};
            const out = await handleBikeAiRequest(payload);
            res.statusCode = out.status;
            res.end(JSON.stringify(out.body));
          } catch (err) {
            res.statusCode = 500;
            res.end(JSON.stringify({ error: err?.message || 'AI endpoint error' }));
          }
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), bikeAiDevPlugin()],
  server: {
    port: 5173,
  },
});
