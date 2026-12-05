// Unit tests for frontend/format.js (node:test, no dependencies).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';

const source = readFileSync(new URL('../format.js', import.meta.url), 'utf8');
const sandbox = {};
vm.runInNewContext(source, sandbox);
const F = sandbox.NexoraFormat;
// values created inside the sandbox have that realm's prototypes; compare them as plain JSON
const plain = (v) => JSON.parse(JSON.stringify(v));

test('the module is frozen and exposes only the documented helpers', () => {
  assert.ok(Object.isFrozen(F));
  assert.deepEqual(Object.keys(F).sort(), ['D8', 'admits', 'esc', 'fd', 'fmt', 'human', 'num', 'sa', 'semv']);
});

test('esc: escapes every HTML-significant character, including both quote styles', () => {
  assert.equal(F.esc(`<img src=x onerror="a('b')">&`), '&lt;img src=x onerror=&quot;a(&#39;b&#39;)&quot;&gt;&amp;');
  assert.equal(F.esc(null), '');
  assert.equal(F.esc(undefined), '');
  assert.equal(F.esc(0), '0');
  assert.equal(F.esc('plain text'), 'plain text');
});

test('esc: output can be placed in a quoted attribute without breaking out', () => {
  const hostile = '" autofocus onfocus="alert(1)';
  const html = `<a title="${F.esc(hostile)}">`;
  assert.equal((html.match(/"/g) || []).length, 2, 'only the two delimiting quotes remain');
});

test('fmt: en-US thousands separators', () => {
  assert.equal(F.fmt(1234567), '1,234,567');
  assert.equal(F.fmt('2500.5'), '2,500.5');
  assert.equal(F.fmt(0), '0');
});

test('fd: short en-US date, dash when missing', () => {
  assert.equal(F.fd(new Date(2026, 11, 5)), 'Dec 5');
  assert.equal(F.fd(null), '—');
});

test('human: API enums to sentence case', () => {
  assert.equal(F.human('MIGRATION_SUBMITTED'), 'Migration submitted');
  assert.equal(F.human('ACTIVE'), 'Active');
  assert.equal(F.human('PENDING_CONFIRMATION'), 'Pending confirmation');
});

test('sa: shortens addresses and hashes, dash when empty', () => {
  assert.equal(F.sa('0x1234567890abcdef1234567890abcdef12345678'), '0x1234…5678');
  assert.equal(F.sa(''), '—');
  assert.equal(F.sa(null), '—');
});

test('D8 and num: API values to Date / Number', () => {
  assert.equal(F.D8('2026-12-05T10:00:00.000Z').toISOString(), '2026-12-05T10:00:00.000Z');
  assert.equal(F.D8(null), null);
  assert.equal(F.num('1500.25'), 1500.25);
  assert.equal(F.num(null), 0);
  assert.equal(F.num(''), 0);
  assert.equal(F.num(42), 42);
});

test('semv: parses major.minor.patch, ignores suffixes, rejects anything else', () => {
  assert.deepEqual(plain(F.semv('5.2.1')), [5, 2, 1]);
  assert.deepEqual(plain(F.semv('2.0.0-beta.1')), [2, 0, 0]);
  assert.equal(F.semv('v5'), null);
  assert.equal(F.semv(''), null);
  assert.equal(F.semv(undefined), null);
});

test('admits: version ranges against a release major (same cases as the backend port)', () => {
  const cases = [
    ['*', 5, true],
    ['x', 1, true],
    ['^5.0', 5, true],
    ['^4.2', 5, false],
    ['~2.1.0', 2, true],
    ['3', 3, true],
    ['3.1.4', 4, false],
    ['>=2', 5, true],
    ['>= 6', 5, false],
    [' ^1.2 ', 1, true],
    ['1.x || 2.x', 2, null],
    ['latest', 1, null],
  ];
  for (const [range, major, expected] of cases) assert.equal(F.admits(range, major), expected, `${range} vs ${major}`);
});
