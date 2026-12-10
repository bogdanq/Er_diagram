import { after } from 'node:test';
import { createServer } from 'vite';

export async function createModuleLoader() {
  const server = await createServer(
    {
      configFile: false,
      server: { middlewareMode: true, hmr: false, watch: null, ws: false },
      optimizeDeps: { noDiscovery: true, include: [] },
    },
  );

  after(() => server.close());

  return (path) => server.ssrLoadModule(path);
}
