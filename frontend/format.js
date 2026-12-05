/* NEXORA web client: pure formatting and parsing helpers (no DOM, no state), shared by app.js and the
 * unit tests in test/format.test.mjs. Loaded as a classic script before app.js; defines
 * globalThis.NexoraFormat. */
(function (root) {
  'use strict';

  const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

  /** Escapes a value for HTML text and quoted attribute values. null/undefined become ''. */
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => HTML_ESCAPES[c]);

  /** Thousands separators, en-US: 12345.5 → "12,345.5". */
  const fmt = (n) => Number(n).toLocaleString('en-US');

  /** Short date, en-US ("Dec 5"); '—' when there is no date. */
  const fd = (d) => (d ? d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '—');

  /** API enum to words: "MIGRATION_SUBMITTED" → "Migration submitted". */
  const human = (s) =>
    String(s)
      .toLowerCase()
      .replace(/_/g, ' ')
      .replace(/^./, (c) => c.toUpperCase());

  /** Short address or hash: "0x1234…abcd"; '—' when empty. */
  const sa = (a) => (a ? a.slice(0, 6) + '…' + a.slice(-4) : '—');

  /** ISO string to Date; null when empty. */
  const D8 = (s) => (s ? new Date(s) : null);

  /** Decimal string or number to Number; null/'' count as 0 (API amounts are decimal strings). */
  const num = (s) => (s == null || s === '' ? 0 : Number(s));

  /** "5.2.1-beta" → [5, 2, 1]; null when the version does not start with major.minor.patch. */
  const semv = (v) => {
    const m = String(v || '').match(/^(\d+)\.(\d+)\.(\d+)/);
    return m ? m.slice(1).map(Number) : null;
  };

  /**
   * Whether a dependency range admits a release with major version `maj` (simplified port of
   * backend/src/modules/dependencies/version-impact.ts): '*' and 'x' admit every version; '^N', '~N', 'N',
   * 'N.x.y' admit major N; '>=N' admits N and above. Anything else is unknown (null).
   */
  const admits = (r, maj) => {
    const range = String(r).trim();
    if (range === '*' || range === 'x') return true;
    let m = range.match(/^[\^~]?(\d+)(\.\d+)?(\.\d+)?$/);
    if (m) return Number(m[1]) === maj;
    m = range.match(/^>=\s*(\d+)/);
    if (m) return maj >= Number(m[1]);
    return null;
  };

  root.NexoraFormat = Object.freeze({ esc, fmt, fd, human, sa, D8, num, semv, admits });
})(typeof globalThis !== 'undefined' ? globalThis : this);
