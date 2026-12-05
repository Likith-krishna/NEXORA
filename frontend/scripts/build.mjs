#!/usr/bin/env node
// "Build" for the static client: copies the served files into dist/, which the
// single-container image serves from the API (STATIC_DIR). With --check it only
// verifies that every file index.html references exists.
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const files = ['index.html', 'app.css', 'app.js', 'format.js', 'wallet.js', 'config.js', 'vendor', 'frames', 'cards'];
const html = readFileSync(join(root, 'index.html'), 'utf8');
const refs = [...html.matchAll(/(?:src|href)="([^"#:]+)"/g)].map((m) => m[1]);
const missing = [...files, ...refs].filter((f) => !existsSync(join(root, f)));
if (missing.length) {
  console.error('Missing files:', missing.join(', '));
  process.exit(1);
}
if (process.argv.includes('--check')) {
  console.log(`ok: ${refs.length} references resolve`);
  process.exit(0);
}
const dist = join(root, 'dist');
rmSync(dist, { recursive: true, force: true });
mkdirSync(dist);
for (const f of files) cpSync(join(root, f), join(dist, f), { recursive: true });
console.log('built frontend/dist');
