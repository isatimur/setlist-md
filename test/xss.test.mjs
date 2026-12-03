// Every piece of user text must reach the page escaped. Two layers:
//   1. known attack strings in every field, theme and mode;
//   2. a seeded property test with random hostile text (replay with the seed).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderSetlist, renderPreview } from '../skills/setlist-md/scripts/lib/render.mjs';
import { THEME_IDS } from '../skills/setlist-md/scripts/themes/index.mjs';
import { MODES } from '../skills/setlist-md/scripts/lib/papers.mjs';

const ATTACKS = [
  '<script>alert(1)</script>',
  '<img src=x onerror=alert(1)>',
  '"><svg onload=alert(1)>',
  "'><iframe src=javascript:alert(1)>",
  '</title><script>alert(1)</script>',
  '</style><script>alert(1)</script>',
  '<b onmouseover=alert(1)>bold</b>',
  '&lt;script&gt; already escaped &amp; stays text',
];
const DOC_FIELDS = ['title', 'artist', 'venue', 'date'];
const SET_FIELDS = ['name'];
const SONG_FIELDS = ['title', 'key', 'tuning', 'note', 'cue', 'change'];

/** The only <script> in a page is the fit script; no tag carries an on* handler. */
function assertSafe(html, label) {
  assert.equal((html.match(/<script\b/gi) || []).length, 1, `${label}: one script only`);
  // Look at attribute names only: drop quoted values, which hold escaped text.
  for (const [tag] of html.matchAll(/<[a-z][^>]*>/gi)) {
    assert.doesNotMatch(tag.replace(/"[^"]*"/g, '""'), /\son[a-z]+\s*=/i, `${label}: event handler attribute in ${tag.slice(0, 80)}`);
  }
  assert.doesNotMatch(html, /<(img|iframe)\b|<b\s+onmouseover/i, `${label}: injected tag`);
  assert.equal((html.match(/<svg\b/gi) || []).length, (html.match(/<svg class="ar" viewBox="0 0 24 24"|<svg viewBox="0 0 600 44"/g) || []).length, `${label}: only our own svg`);
  assert.doesNotMatch(html, /<[^>]*javascript:/i, `${label}: javascript: URL in a tag`);
}

const docWith = (where, field, attack) => {
  const doc = { title: 'T', sets: [{ name: 'S', songs: [{ title: 'A', key: 'C', bpm: 120, length: '3:00', segue: true }, { title: 'B', bpm: 130, length: '3:00' }, { title: 'C', bpm: 140 }] }] };
  if (where === 'doc') doc[field] = attack;
  else if (where === 'set') doc.sets[0][field] = attack;
  else doc.sets[0].songs[0][field] = attack;
  return doc;
};

test('attack strings in every field, theme and mode are escaped', () => {
  const places = [['doc', DOC_FIELDS], ['set', SET_FIELDS], ['song', SONG_FIELDS]];
  for (const attack of ATTACKS) {
    for (const [where, fields] of places) {
      for (const field of fields) {
        for (const theme of THEME_IDS) {
          for (const mode of MODES) assertSafe(renderSetlist(docWith(where, field, attack), { theme, mode }), `${where}.${field}/${theme}/${mode}: ${attack}`);
        }
      }
    }
  }
});

test('a song given as a plain string is escaped too', () => {
  for (const attack of ATTACKS) assertSafe(renderSetlist({ title: 'T', sets: [{ songs: [attack, 'x'] }] }), `string song: ${attack}`);
});

test('the lang attribute cannot break out of its quotes', () => {
  const html = renderSetlist({ title: 'T', lang: 'en" onload="alert(1)', sets: [{ songs: ['A'] }] });
  assert.match(html, /lang="en&quot; onload=&quot;alert\(1\)"/);
  assertSafe(html, 'lang');
});

test('preview escapes too', () => {
  const doc = { title: ATTACKS[0], artist: ATTACKS[1], venue: ATTACKS[2], date: ATTACKS[3], sets: [{ name: ATTACKS[4], songs: [{ title: ATTACKS[5], note: ATTACKS[6], key: ATTACKS[7] }] }] };
  assertSafe(renderPreview(doc), 'preview');
});

// mulberry32: small, fast, deterministic.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PIECES = ['<', '>', '"', "'", '&', '/', '=', 'script', 'onerror', ' ', 'مرحبا', 'שלום', '種', '🎸', 'é', 'x', String.fromCharCode(0x202e), String.fromCharCode(0)];

test('property: random hostile text never injects markup', () => {
  const SEED = 20261203;
  const CASES = 300;
  const r = rng(SEED);
  const text = (max) => Array.from({ length: 1 + Math.floor(r() * max) }, () => PIECES[Math.floor(r() * PIECES.length)]).join('');
  for (let i = 0; i < CASES; i++) {
    const doc = {
      title: text(8), artist: text(6), venue: text(6), date: text(4),
      sets: [{ name: text(4), songs: [{ title: text(10), key: text(2), tuning: text(4), note: text(10), cue: text(10), change: text(8), bpm: 100, length: '2:30', segue: true }, text(6)] }],
    };
    const theme = THEME_IDS[i % THEME_IDS.length];
    const mode = MODES[i % MODES.length];
    try {
      assertSafe(renderSetlist(doc, { theme, mode }), `case ${i}`);
    } catch (e) {
      e.message += `\n(seed ${SEED}, case ${i}, doc ${JSON.stringify(doc)})`;
      throw e;
    }
  }
});
