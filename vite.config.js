import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

// Serves the /api serverless functions during `npm run dev` and
// `npm run preview`, so you don't need the Vercel CLI locally.
function localApi() {
  const handle = async (req, res, next) => {
    if (!req.url.startsWith('/api/')) return next();
    const name = req.url.slice(5).split('?')[0];
    if (!/^[a-z]+$/.test(name)) return next();
    try {
      const file = pathToFileURL(path.resolve('api', `${name}.js`)).href;
      const mod = await import(`${file}?t=${Date.now()}`);
      await mod.default(req, res);
    } catch (err) {
      next(err);
    }
  };
  return {
    name: 'local-api',
    configureServer(server) {
      server.middlewares.use(handle);
    },
    configurePreviewServer(server) {
      server.middlewares.use(handle);
    },
  };
}

export default defineConfig(({ mode }) => {
  // Make .env values (WEATHERAPI_KEY, WEATHER_MOCK) visible to the API handlers.
  const env = loadEnv(mode, process.cwd(), '');
  for (const k of ['WEATHERAPI_KEY', 'WEATHER_MOCK']) {
    if (env[k] && !process.env[k]) process.env[k] = env[k];
  }
  return { plugins: [react(), localApi()] };
});
