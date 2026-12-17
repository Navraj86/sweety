import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';

const repositoryRoot = fileURLToPath(new URL('..', import.meta.url));

export default defineConfig(({ mode }) => {
  const { API_PORT = '5050' } = loadEnv(mode, repositoryRoot, 'API_PORT');

  return {
    plugins: [react()],
    server: {
      port: 5173,
      // The browser sees one origin, so the login cookie works without CORS.
      proxy: { '/api': `http://localhost:${API_PORT}` },
    },
    test: {
      environment: 'jsdom',
      setupFiles: './src/setupTests.js',
    },
  };
});
