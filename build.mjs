import { build } from 'esbuild';
import { cp, mkdir, readFile, readdir, unlink, writeFile } from 'node:fs/promises';

await mkdir('dist', { recursive: true });
const result = await build({
  entryPoints: ['src/app.js', 'src/styles.css'],
  bundle: true,
  external: ['./fonts/*'],
  format: 'esm',
  target: 'es2022',
  minify: true,
  charset: 'utf8',
  entryNames: '[name]-[hash]',
  outdir: 'dist',
  metafile: true,
});
const assets = Object.keys(result.metafile.outputs).map(path => path.split('/').pop());
let html = await readFile('src/index.html', 'utf8');
html = html.replace('APP_ASSET', assets.find(name => name.endsWith('.js')))
  .replace('CSS_ASSET', assets.find(name => name.endsWith('.css')));
await Promise.all([
  ...['icons-license.txt', 'fonts', 'app-icons', 'manifests', 'icons', 'evola-logo.svg', 'favicon.ico', 'manifest.webmanifest'].map(name =>
    cp('src/' + name, 'dist/' + name, { recursive: true })),
  writeFile('dist/index.html', html),
]);
for (const name of await readdir('dist')) {
  if (/^(?:app|backup|styles)(?:-[A-Z0-9]+)?\.(?:js|css)$/.test(name) && !assets.includes(name)) {
    await unlink('dist/' + name);
  }
}

