// Vite runs this configuration in Node; Node types are not part of the app bundle.
// @ts-ignore
import { createHash } from 'node:crypto';
// @ts-ignore
import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react(), {
    name: 'early-theme-canvas',
    apply: 'build',
    transformIndexHtml: { order: 'pre', handler(html) {
      const stylesheet = readFileSync('src/styles.css', 'utf8');
      const themeRules = [...stylesheet.matchAll(/:root\[data-theme="([^"]+)"\]\s*\{([^}]+)\}/g)];
      const rules = themeRules.flatMap(([, name, body]) => {
        const page = body.match(/--theme-page:\s*(#[0-9a-fA-F]+)/)?.[1];
        const accent = body.match(/--theme-accent:\s*(#[0-9a-fA-F]+)/)?.[1];
        return page && accent ? [`:root[data-theme="${name}"]{--launch-page:${page};--launch-accent:${accent};--launch-seed:${accent}}`] : [];
      }).join('');
      const canvas = `<style>:root{--launch-page:#f3f8f5;--launch-accent:#168451;--launch-seed:#168451;background:var(--launch-page)}${rules}:root[data-color-mode=dark]:is([data-theme=mint],[data-theme=ocean],[data-theme=lavender],[data-theme=paper],[data-theme=glacier],[data-theme=rose],[data-theme=cloud],[data-theme=lemon]){--launch-page:color-mix(in srgb,var(--launch-seed) 16%,#101316)}:root[data-color-mode=light]:is([data-theme=dusk],[data-theme=ink],[data-theme=orchid],[data-theme=mono],[data-theme=noirgold],[data-theme=cobalt]){--launch-page:color-mix(in srgb,var(--launch-seed) 8%,#fff);--launch-accent:color-mix(in srgb,var(--launch-seed) 40%,#000)}:root[data-card-style=porcelain][data-color-mode=light]{--launch-page:color-mix(in srgb,var(--launch-accent) 6%,#f2f5f9)}</style>`;
      const bootstrap = readFileSync('src/launch-theme.js', 'utf8').replace(/^\s*\/\/.*$/gm, '').replace(/\r?\n/g, '');
      const hash = createHash('sha256').update(bootstrap).digest('base64');
      const policy = `default-src 'self'; script-src 'self' 'sha256-${hash}'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'`;
      return html.replace('<head>', `<head><meta http-equiv="Content-Security-Policy" content="${policy}">${canvas}`).replace('<script src="/launch-theme.js"></script>', `<script>${bootstrap}</script>`);
    } },
  }],
  publicDir: 'public',
  build: { target: ['es2022', 'safari16'], cssTarget: ['chrome110', 'safari16'], outDir: 'dist', sourcemap: false },
});
