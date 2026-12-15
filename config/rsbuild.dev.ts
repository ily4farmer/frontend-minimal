import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';
import { moduleFederation } from './module-federation.config';

const API_PREFIX = '/api';

export default defineConfig({
  mode: 'development',
  server: {
    host: '127.0.0.1',
    port: Number(process.env.FRONTEND_PORT || 3002),
    strictPort: true,
    cors: { origin: '*' },
    proxy: {
      [API_PREFIX]: {
        target: process.env.BACKEND_DOMAIN || 'http://127.0.0.1:4000',
        pathRewrite: { [`^${API_PREFIX}(?=/|\\?|$)`]: '' },
      },
    },
    open: true,
  },
  output: { sourceMap: { js: 'cheap-module-source-map', css: true } },
  moduleFederation,
  plugins: [pluginReact()],
});
