// Static checks on the web client's sources (node:test, no dependencies): CSP compatibility, accessibility
// basics and colour contrast. They guard against regressions; they do not replace checking pages in a browser.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const html = read('index.html');
const app = read('app.js');
const css = read('app.css');
const build = read('scripts/build.mjs');

test('no inline style attributes (CSP style-src self blocks them)', () => {
  for (const [name, src] of [['index.html', html], ['app.js', app]]) {
    const hits = src.match(/\sstyle\s*=\s*["'`$]/g) || [];
    assert.equal(hits.length, 0, `${name}: ${hits.length} inline style attribute(s)`);
  }
});

test('no inline scripts or inline event handlers (CSP script-src self)', () => {
  assert.doesNotMatch(html, /<script(?![^>]*\ssrc=)[^>]*>/i, 'inline <script> in index.html');
  for (const [name, src] of [['index.html', html], ['app.js', app]])
    assert.doesNotMatch(src, /<[a-z][^>]*\son[a-z]+\s*=\s*["']/i, `${name}: inline on*= handler`);
});

test('index.html loads nothing from other origins (fonts, scripts, styles)', () => {
  const urls = [...html.matchAll(/\s(?:src|href)="(https?:)?\/\//g)];
  assert.equal(urls.length, 0, 'third-party URL in index.html');
});

test('every script index.html loads is copied into the build', () => {
  const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1].split('/')[0]);
  assert.ok(scripts.length >= 4);
  for (const s of scripts) assert.ok(build.includes(`'${s}'`), `${s} is missing from scripts/build.mjs`);
});

test('every utility class used in the markup is defined in app.css', () => {
  const used = new Set([...(html + app).matchAll(/\bu-[a-z0-9-]+\b/g)].map((m) => m[0]));
  const defined = new Set([...css.matchAll(/\.(u-[a-z0-9-]+)\{/g)].map((m) => m[1]));
  const missing = [...used].filter((c) => !defined.has(c));
  assert.deepEqual(missing, []);
  assert.ok(used.size > 30, 'sanity: the templates use utility classes');
});

test('images carry alt text', () => {
  for (const [name, src] of [['index.html', html], ['app.js', app]]) {
    const imgs = src.match(/<img\b[^>]*>/g) || [];
    for (const img of imgs) assert.match(img, /\salt="/, `${name}: <img> without alt: ${img.slice(0, 80)}`);
  }
});

test('landmarks and the skip link', () => {
  const body = html.slice(html.indexOf('<body>'));
  const firstFocusable = body.match(/<(a|button|input|select|textarea)\b[^>]*>/)[0];
  assert.match(firstFocusable, /id="skipLink"/, 'the skip link is the first focusable element');
  assert.match(html, /<main id="view" tabindex="-1">/, 'main content can take focus from the skip link');
  assert.match(html, /role="main"/, 'the landing page is a main landmark too');
  assert.match(app, /\$\('#skipLink'\)\.onclick=/, 'the skip link is wired in app.js (no inline handler)');
  assert.match(html, /role="dialog" aria-modal="true" aria-labelledby="mt"/);
  assert.match(html, /id="toast" role="status"/);
});

// WCAG 2.x relative luminance and contrast ratio
const lum = (hex) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
const hex6 = (h) => (h.length === 4 ? '#' + [...h.slice(1)].map((c) => c + c).join('') : h);
const vars = Object.fromEntries([...css.match(/:root\{([^}]*)\}/)[1].matchAll(/--([a-z]+):(#[0-9a-f]{6}|#[0-9a-f]{3})(?=;|$)/g)].map((m) => [m[1], hex6(m[2])]));

test('text colours reach 4.5:1 on every background they are used on', () => {
  const backgrounds = ['bg', 'ice', 'card', 'soft'];
  for (const fg of ['ink', 'mute', 'bad', 'warn', 'ok', 'info', 'hott'])
    for (const bg of backgrounds) {
      const r = ratio(vars[fg], vars[bg]);
      assert.ok(r >= 4.5, `--${fg} on --${bg}: ${r.toFixed(2)}:1`);
    }
});

test('primary buttons and counters: white text on --hotd reaches 4.5:1; hover is darker still', () => {
  assert.match(css, /\.btn\.pri\{background:var\(--hotd\);border-color:var\(--hotd\);color:#fff\}/);
  assert.match(css, /\.btn\.pri:hover\{background:var\(--hott\)/);
  assert.ok(ratio('#ffffff', vars.hotd) >= 4.5);
  assert.ok(ratio('#ffffff', vars.hott) > ratio('#ffffff', vars.hotd));
});

test('small text never uses the light brand pink', () => {
  // --hot (#ff2e7e) is 3.4:1 on the page background: decorative strokes and large display text only
  const smallPink = [...css.matchAll(/([^{}]+)\{([^}]*)\}/g)].filter(([, , body]) => /(^|;)color:var\(--hot\)/.test(body) && /font:[^;]*\b1[0-6]px/.test(body));
  assert.deepEqual(smallPink.map((m) => m[1].trim()), []);
  assert.ok(ratio(vars.hot, vars.bg) < 4.5, 'sanity: --hot really is a low-contrast colour');
});

test('focus ring: ink outline, 3:1 against page backgrounds and the primary buttons', () => {
  assert.match(css, /:focus-visible\{outline:2px solid var\(--ink\)/);
  for (const bg of ['bg', 'ice', 'card', 'soft', 'hotd']) assert.ok(ratio(vars.ink, vars[bg]) >= 3, `ink vs --${bg}`);
});
