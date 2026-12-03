// Validate a setlist document. Zero dependencies: this mirrors schema/setlist-md.schema.json,
// and test/engine.test.mjs keeps the two in step.

import { THEME_IDS } from '../themes/index.mjs';
import { PAPER_IDS, ORIENTATIONS, MODES } from './papers.mjs';
import { charCount } from './text.mjs';

export const LIMITS = { title: 80, artist: 60, venue: 60, date: 40 };
export const SET_LIMITS = { name: 40, maxSets: 10, maxSongs: 40, breakMax: 180 };
export const SONG_LIMITS = { title: 80, key: 12, tuning: 24, note: 120, cue: 160, change: 120, bpmMin: 20, bpmMax: 400, capoMax: 12 };
export const MAX_COPIES = 6;
export const REQUIRED = ['title', 'sets'];
export const LENGTH_PATTERN = '^[0-9]{1,3}:[0-5][0-9]$';
const LENGTH = new RegExp(LENGTH_PATTERN);
const FIELDS = ['$schema', 'title', 'artist', 'venue', 'date', 'mode', 'theme', 'paper', 'orientation', 'copies', 'lang', 'sets'];
const SET_FIELDS = ['name', 'encore', 'break', 'songs'];
const SONG_FIELDS = ['title', 'key', 'bpm', 'length', 'capo', 'tuning', 'segue', 'note', 'cue', 'change'];
const LANG = /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;
const CROWDED = 14;

const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
const isInt = (v) => typeof v === 'number' && Number.isInteger(v);

function checkText(errors, where, obj, key, max) {
  if (obj[key] === undefined) return;
  if (typeof obj[key] !== 'string') errors.push(`${where}"${key}" must be text`);
  else if (charCount(obj[key]) > max) errors.push(`${where}"${key}" has ${charCount(obj[key])} characters; the limit is ${max}`);
}

function checkSong(errors, where, song) {
  if (typeof song === 'string') {
    if (song.trim() === '') errors.push(`${where} is empty; give the song a title`);
    else if (charCount(song) > SONG_LIMITS.title) errors.push(`${where} has ${charCount(song)} characters; the title limit is ${SONG_LIMITS.title}`);
    return;
  }
  if (!isObj(song)) {
    errors.push(`${where} must be a song title or an object with a "title"`);
    return;
  }
  for (const k of Object.keys(song)) if (!SONG_FIELDS.includes(k)) errors.push(`${where} has an unknown field "${k}" (allowed: ${SONG_FIELDS.join(', ')})`);
  if (typeof song.title !== 'string' || song.title.trim() === '') errors.push(`${where} needs a "title" with text`);
  const w = `${where}.`;
  for (const k of ['title', 'key', 'tuning', 'note', 'cue', 'change']) checkText(errors, w, song, k, SONG_LIMITS[k]);
  if (song.bpm !== undefined && !(isInt(song.bpm) && song.bpm >= SONG_LIMITS.bpmMin && song.bpm <= SONG_LIMITS.bpmMax)) {
    errors.push(`${w}"bpm" must be a whole number from ${SONG_LIMITS.bpmMin} to ${SONG_LIMITS.bpmMax}`);
  }
  if (song.capo !== undefined && !(isInt(song.capo) && song.capo >= 1 && song.capo <= SONG_LIMITS.capoMax)) {
    errors.push(`${w}"capo" must be a fret from 1 to ${SONG_LIMITS.capoMax}`);
  }
  if (song.length !== undefined && !(typeof song.length === 'string' && LENGTH.test(song.length))) {
    errors.push(`${w}"length" must look like "3:45" (minutes:seconds)`);
  }
  if (song.segue !== undefined && typeof song.segue !== 'boolean') errors.push(`${w}"segue" must be true or false`);
}

/** Check a document. Returns { errors, warnings }; errors block rendering. */
export function validate(doc) {
  const errors = [];
  const warnings = [];
  if (!isObj(doc)) return { errors: ['the file must hold one JSON object'], warnings };
  for (const key of Object.keys(doc)) {
    if (!FIELDS.includes(key)) errors.push(`unknown field "${key}" (allowed: ${FIELDS.slice(1).join(', ')})`);
  }
  if (typeof doc.title !== 'string' || doc.title.trim() === '') errors.push('"title" is required and must be non-empty text');
  for (const key of ['$schema', 'artist', 'venue', 'date', 'mode', 'theme', 'paper', 'orientation', 'lang']) {
    if (doc[key] !== undefined && typeof doc[key] !== 'string') errors.push(`"${key}" must be text`);
  }
  for (const [key, max] of Object.entries(LIMITS)) checkText(errors, '', doc, key, max);
  const enums = [['mode', MODES], ['theme', THEME_IDS], ['paper', PAPER_IDS], ['orientation', ORIENTATIONS]];
  for (const [key, allowed] of enums) {
    if (typeof doc[key] === 'string' && !allowed.includes(doc[key])) errors.push(`"${key}" is "${doc[key]}"; use one of: ${allowed.join(', ')}`);
  }
  if (doc.copies !== undefined && !(isInt(doc.copies) && doc.copies >= 1 && doc.copies <= MAX_COPIES)) {
    errors.push(`"copies" must be a whole number from 1 to ${MAX_COPIES}`);
  }
  if (typeof doc.lang === 'string' && !LANG.test(doc.lang)) {
    errors.push(`"lang" is "${doc.lang}"; use a language tag such as "en", "pt-BR" or "ar"`);
  }

  if (!Array.isArray(doc.sets) || doc.sets.length === 0) {
    errors.push('"sets" is required and needs at least one set');
    return { errors, warnings };
  }
  if (doc.sets.length > SET_LIMITS.maxSets) errors.push(`"sets" has ${doc.sets.length} sets; the limit is ${SET_LIMITS.maxSets}`);
  let missing = 0;
  doc.sets.forEach((set, i) => {
    const where = `sets[${i}]`;
    if (!isObj(set)) {
      errors.push(`${where} must be an object with a "songs" list`);
      return;
    }
    for (const k of Object.keys(set)) if (!SET_FIELDS.includes(k)) errors.push(`${where} has an unknown field "${k}" (allowed: ${SET_FIELDS.join(', ')})`);
    checkText(errors, `${where}.`, set, 'name', SET_LIMITS.name);
    if (set.encore !== undefined && typeof set.encore !== 'boolean') errors.push(`${where}.encore must be true or false`);
    if (set.encore === true && i === 0) errors.push(`${where}: the first set cannot be an encore`);
    if (set.break !== undefined && !(isInt(set.break) && set.break >= 1 && set.break <= SET_LIMITS.breakMax)) {
      errors.push(`${where}.break must be a whole number of minutes from 1 to ${SET_LIMITS.breakMax}`);
    }
    if (!Array.isArray(set.songs) || set.songs.length === 0) {
      errors.push(`${where}.songs is required and needs at least one song`);
      return;
    }
    if (set.songs.length > SET_LIMITS.maxSongs) errors.push(`${where}.songs has ${set.songs.length} songs; the limit is ${SET_LIMITS.maxSongs}`);
    set.songs.forEach((song, j) => {
      checkSong(errors, `${where}.songs[${j}]`, song);
      if (!isObj(song) || typeof song.length !== 'string') missing++;
    });
    const last = set.songs[set.songs.length - 1];
    if (isObj(last) && last.segue === true) warnings.push(`${where}.songs[${set.songs.length - 1}] has a segue but it is the last song of its set; the arrow is dropped`);
    if (!set.encore && set.songs.length > CROWDED) warnings.push(`${where} has ${set.songs.length} songs; on one page the stage titles shrink. Split it into two sets or use landscape.`);
  });
  if (!errors.length && missing > 0) {
    warnings.push(`${missing} song${missing === 1 ? ' has' : 's have'} no "length"; running times count only the songs that have one and end in "+"`);
  }
  return { errors, warnings };
}
