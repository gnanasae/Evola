// Vite runs this configuration in Node; Node types are not part of the app bundle.
// @ts-ignore
import { createHash } from 'node:crypto';
// @ts-ignore
import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react(), {
    name: 'version-launch-script',
    apply: 'build',
    transformIndexHtml: { order: 'pre', handler(html) {
      const version = createHash('sha256').update(readFileSync('src/launch-theme.js')).digest('hex').slice(0, 12);
      return html.replace('/launch-theme.js', `/launch-theme.js?v=${version}`);
    } },
  }, {
    name: 'production-content-policy',
    apply: 'build',
    transformIndexHtml: () => [{
      tag: 'meta',
      attrs: {
        'http-equiv': 'Content-Security-Policy',
        content: "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'",
      },
      injectTo: 'head-prepend',
    }],
  }],
  publicDir: 'public',
  build: { target: ['es2022', 'safari16'], cssTarget: ['chrome110', 'safari16'], outDir: 'dist', sourcemap: false },
});
