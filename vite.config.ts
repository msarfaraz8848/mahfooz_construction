import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig(async ({ mode }) => {
  const isHttps = mode === 'https';
  const plugins = [react()];

  if (isHttps) {
    try {
      const mkcertModule = await import('vite-plugin-mkcert');
      const mkcert = mkcertModule.default;
      plugins.push(mkcert());
    } catch {
      console.warn('\n[vite] Notice: "vite-plugin-mkcert" is not yet installed in node_modules.');
      console.warn('[vite] Please run "npm install" in your terminal to complete local mkcert installation.\n');
    }
  }

  return {
    plugins,
    server: {
      port: 3000,
      host: true,
      https: isHttps
    }
  };
});
