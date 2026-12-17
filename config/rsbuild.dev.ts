import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';
import { API_PREFIX } from '../src/shared/config';
import { moduleFederation } from './module-federation.config';

const backendDomain = process.env.BACKEND_DOMAIN;

export default defineConfig({
  mode: 'development',
  server: {
    host: '127.0.0.1',
    port: Number(process.env.FRONTEND_PORT || 3003),
    strictPort: true,
    cors: { origin: '*' },
    proxy: backendDomain
      ? {
          [API_PREFIX]: {
            target: backendDomain,
            pathRewrite: { [`^${API_PREFIX}(?=/|\\?|$)`]: '' },
          },
        }
      : undefined,
    open: true,
  },
  output: { sourceMap: { js: 'cheap-module-source-map', css: true } },
  moduleFederation,
  plugins: [pluginReact()],
});
