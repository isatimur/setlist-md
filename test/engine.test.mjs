// Engine tests: validation, model, rendering, direction, schema agreement.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate, LIMITS, SET_LIMITS, SONG_LIMITS, REQUIRED, LENGTH_PATTERN, MAX_COPIES } from '../skills/setlist-md/scripts/lib/validate.mjs';
import { renderSetlist, renderPreview } from '../skills/setlist-md/scripts/lib/render.mjs';
import { buildModel, parseLength, formatTime, timeLabel } from '../skills/setlist-md/scripts/lib/model.mjs';
import { textDir, langDir, esc } from '../skills/setlist-md/scripts/lib/text.mjs';
import { PAPERS, PAPER_IDS, ORIENTATIONS, MODES, pageSize } from '../skills/setlist-md/scripts/lib/papers.mjs';
import { THEMES, THEME_IDS } from '../skills/setlist-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const examples = fs.readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json'));
const load = (f) => JSON.parse(fs.readFileSync(path.join(root, 'examples', f), 'utf8'));
const base = { title: 'Club night', sets: [{ songs: [{ title: 'One', length: '3:00' }, { title: 'Two', length: '3:30' }] }] };

test('there are at least five examples, and every example is valid', () => {
  assert.ok(examples.length >= 5);
  for (const f of examples) assert.deepEqual(validate(load(f)).errors, [], f);
});

test('validate: required fields, unknown fields, limits, enums', () => {
  assert.deepEqual(validate(base), { errors: [], warnings: [] });
  assert.match(validate({ sets: base.sets }).errors.join(), /"title" is required/);
  assert.match(validate({ title: 'x' }).errors.join(), /"sets" is required/);
  assert.match(validate({ title: 'x', sets: [] }).errors.join(), /"sets" is required/);
  assert.match(validate({ ...base, colour: 'red' }).errors.join(), /unknown field "colour"/);
  assert.match(validate({ ...base, title: 'x'.repeat(81) }).errors.join(), /81 characters; the limit is 80/);
  assert.match(validate({ ...base, theme: 'bright' }).errors.join(), /"theme" is "bright"/);
  assert.match(validate({ ...base, paper: 'a3' }).errors.join(), /"paper" is "a3"/);
  assert.match(validate({ ...base, mode: 'big' }).errors.join(), /"mode" is "big"/);
  assert.match(validate({ ...base, orientation: 'square' }).errors.join(), /"orientation" is "square"/);
  assert.match(validate({ ...base, lang: 'english!' }).errors.join(), /"lang"/);
  assert.match(validate({ ...base, venue: 5 }).errors.join(), /"venue" must be text/);
  assert.match(validate({ ...base, copies: 0 }).errors.join(), /"copies"/);
  assert.match(validate([]).errors.join(), /one JSON object/);
  assert.match(validate(null).errors.join(), /one JSON object/);
});

test('validate: sets and songs name the exact place of each problem', () => {
  const bad = (set) => validate({ title: 'T', sets: [set] }).errors.join('\n');
  assert.match(bad({}), /sets\[0\]\.songs is required/);
  assert.match(bad({ songs: [] }), /sets\[0\]\.songs is required/);
  assert.match(bad({ songs: ['A'], extra: 1 }), /sets\[0\] has an unknown field "extra"/);
  assert.match(bad({ songs: ['A'], break: 0 }), /sets\[0\]\.break must be a whole number/);
  assert.match(bad({ songs: ['A'], encore: true }), /first set cannot be an encore/);
  assert.match(bad({ songs: [''] }), /sets\[0\]\.songs\[0\] is empty/);
  assert.match(bad({ songs: [{ key: 'A' }] }), /songs\[0\] needs a "title"/);
  assert.match(bad({ songs: [{ title: 'A', bpm: 10 }] }), /songs\[0\]\."bpm" must be a whole number from 20 to 400/);
  assert.match(bad({ songs: [{ title: 'A', bpm: 120.5 }] }), /"bpm"/);
  assert.match(bad({ songs: [{ title: 'A', capo: 13 }] }), /"capo" must be a fret from 1 to 12/);
  assert.match(bad({ songs: [{ title: 'A', length: '3.45' }] }), /"length" must look like "3:45"/);
  assert.match(bad({ songs: [{ title: 'A', segue: 'yes' }] }), /"segue" must be true or false/);
  assert.match(bad({ songs: [{ title: 'A', colour: 1 }] }), /unknown field "colour"/);
  assert.match(bad({ songs: [7] }), /must be a song title or an object/);
  const two = validate({ title: 'T', sets: [{ songs: ['A'] }, { songs: [{ title: 'B', cue: 'x'.repeat(161) }] }] });
  assert.match(two.errors.join(), /sets\[1\]\.songs\[0\]\."cue" has 161 characters; the limit is 160/);
});

test('validate: warnings for missing lengths, lone segues and crowded sets', () => {
  const w = validate({ title: 'T', sets: [{ songs: [{ title: 'A', length: '3:00' }, 'B', { title: 'C', segue: true }] }] }).warnings.join('\n');
  assert.match(w, /2 songs have no "length"/);
  assert.match(w, /last song of its set/);
  const crowded = validate({ title: 'T', sets: [{ songs: Array.from({ length: 15 }, (_, i) => ({ title: `S${i}`, length: '3:00' })) }] });
  assert.match(crowded.warnings.join(), /15 songs/);
});

test('limits count characters, not UTF-16 units', () => {
  assert.deepEqual(validate({ ...base, venue: '🎸'.repeat(60) }).errors, []);
  assert.equal(validate({ ...base, venue: '🎸'.repeat(61) }).errors.length, 1);
});

test('the skill copy of the schema matches schema/, and both match the engine', () => {
  const a = fs.readFileSync(path.join(root, 'schema/setlist-md.schema.json'), 'utf8');
  const b = fs.readFileSync(path.join(root, 'skills/setlist-md/schema.json'), 'utf8');
  assert.equal(b, a, 'copy schema/setlist-md.schema.json to skills/setlist-md/schema.json');
  const s = JSON.parse(a);
  assert.deepEqual(s.properties.theme.enum, THEME_IDS);
  assert.deepEqual(s.properties.paper.enum, PAPER_IDS);
  assert.deepEqual(s.properties.orientation.enum, ORIENTATIONS);
  assert.deepEqual(s.properties.mode.enum, MODES);
  assert.deepEqual(s.required, REQUIRED);
  for (const [k, max] of Object.entries(LIMITS)) assert.equal(s.properties[k].maxLength, max, k);
  assert.equal(s.properties.copies.maximum, MAX_COPIES);
  const set = s.properties.sets;
  assert.equal(set.maxItems, SET_LIMITS.maxSets);
  assert.equal(set.items.properties.songs.maxItems, SET_LIMITS.maxSongs);
  assert.equal(set.items.properties.name.maxLength, SET_LIMITS.name);
  assert.equal(set.items.properties.break.maximum, SET_LIMITS.breakMax);
  const song = set.items.properties.songs.items.oneOf[1].properties;
  for (const k of ['title', 'key', 'tuning', 'note', 'cue', 'change']) assert.equal(song[k].maxLength, SONG_LIMITS[k], k);
  assert.equal(song.bpm.minimum, SONG_LIMITS.bpmMin);
  assert.equal(song.bpm.maximum, SONG_LIMITS.bpmMax);
  assert.equal(song.capo.maximum, SONG_LIMITS.capoMax);
  assert.equal(song.length.pattern, LENGTH_PATTERN);
});

test('time: parse, format and add up song lengths', () => {
  assert.equal(parseLength('3:45'), 225);
  assert.equal(parseLength('12:05'), 725);
  assert.equal(parseLength('3:75'), null);
  assert.equal(parseLength('abc'), null);
  assert.equal(formatTime(225), '3:45');
  assert.equal(formatTime(4210), '1:10:10');
  assert.equal(timeLabel(225, true), '3:45+');
  const m = buildModel({
    title: 'T',
    sets: [
      { break: 15, songs: [{ title: 'A', length: '3:00' }, { title: 'B', length: '4:30' }] },
      { songs: [{ title: 'C', length: '5:00' }, 'D'] },
      { encore: true, songs: [{ title: 'E', length: '2:00' }] },
    ],
  });
  assert.deepEqual(m.sets.map((s) => s.name), ['Set 1', 'Set 2', 'Encore']);
  assert.deepEqual(m.sets.map((s) => s.sec), [450, 300, 120]);
  assert.deepEqual(m.sets.map((s) => s.partial), [false, true, false]);
  assert.equal(m.pages.length, 2, 'an encore shares the page of the set before it');
  assert.equal(m.pages[1].sec, 420);
  assert.equal(m.sec, 870);
  assert.equal(m.breakMin, 15);
  assert.equal(m.showSec, 870 + 900);
  assert.equal(m.partial, true);
  const last = buildModel({ title: 'T', sets: [{ songs: ['A'] }, { break: 20, songs: ['B'] }] });
  assert.equal(last.breakMin, 0, 'a break after the last set is not part of the show');
});

test('paper sizes: orientation swaps width and height', () => {
  assert.deepEqual(pageSize('a4', 'portrait'), { w: 210, h: 297 });
  assert.deepEqual(pageSize('a4', 'landscape'), { w: 297, h: 210 });
  assert.deepEqual(pageSize('letter', 'landscape'), { w: 279.4, h: 215.9 });
});

test('render stage: one page per set, encore on the set page, segue arrows, meta', () => {
  const doc = load('indie-club.json');
  const html = renderSetlist(doc, { mode: 'stage' });
  assert.equal((html.match(/<section class="page /g) || []).length, 2);
  assert.equal((html.match(/class="dv encore"/g) || []).length, 1);
  assert.equal((html.match(/class="sg"/g) || []).length, 3);
  assert.match(html, /<span class="mk"><small>Key<\/small><b dir="auto">F#m<\/b>/);
  assert.match(html, /<span class="mb"><small>BPM<\/small><b>142<\/b>/);
  assert.match(html, /Capo 2/);
  assert.match(html, /Drop D/);
  assert.match(html, /class="flow"/);
  assert.match(html, /27:30/);
  assert.match(html, /End of show/);
  assert.match(html, /20 min/);
  assert.doesNotMatch(html, /Guitar 2 for this one/, 'instrument changes belong to the crew sheet');
});

test('render crew: a table with gear and cues; pocket: strips and copies', () => {
  const doc = load('indie-club.json');
  const crew = renderSetlist(doc, { mode: 'crew' });
  assert.equal((crew.match(/<table class="ct">/g) || []).length, 2);
  assert.match(crew, /Guitar 2 for this one/);
  assert.match(crew, /Strobe on the last chorus/);
  assert.match(crew, /<td class="cl">3:20<\/td>/);
  const pocket = renderSetlist({ ...doc, copies: 1 }, { mode: 'pocket' });
  assert.equal((pocket.match(/<section class="page /g) || []).length, 1);
  assert.equal((pocket.match(/<section class="strip">/g) || []).length, 2);
  assert.equal((renderSetlist({ ...doc, copies: 3 }, { mode: 'pocket' }).match(/<section class="strip">/g) || []).length, 6);
  assert.doesNotMatch(pocket, /Guitar 2 for this one/);
});

test('render: every theme, mode, paper and orientation sets the page size and theme class', () => {
  for (const theme of THEME_IDS) {
    for (const mode of MODES) {
      for (const paper of PAPER_IDS) {
        for (const orientation of ORIENTATIONS) {
          const html = renderSetlist(base, { theme, mode, paper, orientation });
          const { w, h } = pageSize(paper, orientation);
          assert.match(html, new RegExp(`@page\\{size:${w}mm ${h}mm;margin:0\\}`));
          assert.match(html, new RegExp(`class="page theme-${theme} mode-${mode}"`));
          assert.match(html, /data-fit="pending"/);
          assert.match(html, /<title>Club night<\/title>/);
          assert.match(html, /data-fit-box/);
        }
      }
    }
  }
  assert.equal(PAPERS.a4.w, 210);
});

test('render: options override the document; unknown values throw', () => {
  const doc = { ...base, theme: 'neon', mode: 'crew', paper: 'letter', orientation: 'landscape' };
  assert.match(renderSetlist(doc), /class="page theme-neon mode-crew"/);
  assert.match(renderSetlist(doc), /@page\{size:279.4mm 215.9mm/);
  assert.match(renderSetlist(doc, { theme: 'jazz', mode: 'stage' }), /class="page theme-jazz mode-stage"/);
  assert.throws(() => renderSetlist(base, { theme: 'bright' }), /unknown theme/);
  assert.throws(() => renderSetlist(base, { paper: 'a3' }), /unknown paper/);
  assert.throws(() => renderSetlist(base, { mode: 'big' }), /unknown mode/);
  assert.throws(() => renderSetlist(base, { orientation: 'square' }), /unknown orientation/);
  assert.doesNotMatch(renderSetlist(base, { webfonts: false }), /fonts\.googleapis/);
  assert.match(renderSetlist(base), /fonts\.googleapis/);
});

test('preview: the first page in each theme, with labels', () => {
  const html = renderPreview(load('indie-club.json'));
  assert.equal((html.match(/<figure class="preview">/g) || []).length, THEME_IDS.length);
  for (const id of THEME_IDS) assert.match(html, new RegExp(`${id} <span>· ${esc(THEMES[id].label)}`));
  const one = renderPreview(load('indie-club.json'), { themes: ['neon'], mode: 'crew' });
  assert.equal((one.match(/<figure/g) || []).length, 1);
  assert.equal((one.match(/<section class="page /g) || []).length, 1);
  assert.match(one, /mode-crew/);
});

test('right-to-left and non-Latin text', () => {
  assert.equal(textDir('مرحبا'), 'rtl');
  assert.equal(textDir('שלום'), 'rtl');
  assert.equal(textDir('123 hello'), 'ltr');
  assert.equal(textDir('123'), 'auto');
  assert.equal(langDir('ar'), 'rtl');
  assert.equal(langDir('fa-IR'), 'rtl');
  assert.equal(langDir('pt-BR'), 'ltr');
  const doc = { title: 'حفل الشتاء', artist: 'جوقة الميناء', lang: 'ar', sets: [{ name: 'الجزء الأول', songs: [{ title: 'فانوس الشتاء', key: 'Dm', length: '3:20' }, 'ملح وثلج'] }] };
  assert.deepEqual(validate(doc).errors, []);
  const html = renderSetlist(doc);
  assert.match(html, /<html lang="ar" dir="rtl"/);
  assert.match(html, /<span class="t" dir="auto">فانوس الشتاء<\/span>/);
  assert.match(html, /<h1 class="ph-act" dir="auto">جوقة الميناء<\/h1>/);
  const he = renderSetlist({ title: 'T', lang: 'he', sets: [{ songs: ['שיר ראשון'] }] });
  assert.match(he, /<html lang="he" dir="rtl"/);
  const cjk = renderSetlist({ title: '冬のコンサート', artist: '港の合唱団', sets: [{ songs: ['雪の歌', 'Зимний вечер', 'Chanson d’été à Genève'] }] });
  for (const s of ['冬のコンサート', '港の合唱団', '雪の歌', 'Зимний вечер', 'Chanson d’été à Genève']) assert.ok(cjk.includes(s), s);
  assert.match(cjk, /<html lang="en" dir="ltr"/);
});

test('every theme has an id, label, mood, fonts and scoped CSS', () => {
  assert.equal(THEME_IDS.length, 5);
  for (const [id, t] of Object.entries(THEMES)) {
    assert.equal(t.id, id);
    for (const k of ['label', 'mood', 'css']) assert.equal(typeof t[k], 'string', `${id}.${k}`);
    assert.ok(Array.isArray(t.fonts) && t.fonts.length >= 1);
    for (const rule of t.css.split('}').map((r) => r.trim()).filter(Boolean)) {
      assert.match(rule, new RegExp(`^\\.theme-${id}`), `${id}: scope every rule to .theme-${id}: ${rule.slice(0, 60)}`);
    }
  }
});
