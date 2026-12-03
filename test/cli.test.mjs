// CLI tests: run the real entry point as a user would and check exit codes and files.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VERSION } from '../skills/setlist-md/scripts/setlist-md.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CLI = path.join(root, 'cli', 'setlist-md.mjs');
const ENGINE = path.join(root, 'skills', 'setlist-md', 'scripts', 'setlist-md.mjs');
const example = path.join(root, 'examples', fs.readdirSync(path.join(root, 'examples')).find((f) => f.endsWith('.json')));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'setlist-md-cli-'));
const run = (args, bin = CLI) => spawnSync(process.execPath, [bin, ...args], { encoding: 'utf8', cwd: tmp });
const write = (name, value) => {
  const p = path.join(tmp, name);
  fs.writeFileSync(p, typeof value === 'string' ? value : JSON.stringify(value));
  return p;
};

test('help and version', () => {
  const r = run(['help']);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /Usage:/);
  assert.equal(run([]).status, 0);
  assert.equal(run(['--version']).stdout.trim(), VERSION);
});

test('the wrapper and the engine inside the skill give the same result', () => {
  assert.equal(run(['themes'], ENGINE).stdout, run(['themes']).stdout);
  const list = JSON.parse(run(['themes', '--json']).stdout);
  assert.equal(list.length, 5);
  assert.ok(list.every((t) => t.id && t.label && t.mood));
});

test('validate: ok exits 0; a bad file exits 1 and lists every problem', () => {
  const ok = run(['validate', example]);
  assert.equal(ok.status, 0, ok.stderr);
  assert.match(ok.stdout, /is valid/);
  const bad = run(['validate', write('bad.json', { title: '', sets: [{ songs: [{ title: 'A', bpm: 5 }] }], theme: 'bright', extra: 1 })]);
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /4 problems/);
  assert.match(bad.stderr, /sets\[0\]\.songs\[0\]\."bpm"/);
  const broken = run(['validate', write('broken.json', '{ "title": ')]);
  assert.equal(broken.status, 1);
  assert.match(broken.stderr, /not valid JSON/);
  assert.match(run(['validate', 'missing.json']).stderr, /no such file/);
  const bom = run(['validate', write('bom.json', String.fromCharCode(0xfeff) + '{"title":"T","sets":[{"songs":["A"]}]}')]);
  assert.equal(bom.status, 0, bom.stderr);
});

test('validate prints warnings on stderr and still exits 0', () => {
  const r = run(['validate', write('warn.json', { title: 'T', sets: [{ songs: ['A', 'B'] }] })]);
  assert.equal(r.status, 0);
  assert.match(r.stderr, /warning: .*no "length"/);
});

test('render writes the HTML file; theme, mode, paper and orientation flags apply', () => {
  const out = path.join(tmp, 'out', 'setlist.html');
  const r = run(['render', example, '--theme', 'neon', '--mode', 'crew', '--paper', 'letter', '--orientation', 'landscape', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /crew, theme neon, US Letter landscape, \d pages?/);
  const html = fs.readFileSync(out, 'utf8');
  assert.match(html, /class="page theme-neon mode-crew"/);
  assert.match(html, /@page\{size:279.4mm 215.9mm/);
});

test('render defaults the output next to the input file', () => {
  const input = write('gig.json', { title: 'T', sets: [{ songs: ['A'] }] });
  assert.equal(run(['render', input]).status, 0);
  assert.ok(fs.existsSync(path.join(tmp, 'gig.html')));
  assert.ok(fs.existsSync(input), 'keeps the input');
});

test('preview renders the chosen themes', () => {
  const out = path.join(tmp, 'prev.html');
  const r = run(['preview', example, '--themes', 'gaffer,jazz,neon', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.equal((fs.readFileSync(out, 'utf8').match(/<figure/g) || []).length, 3);
});

test('time prints running times per set and for the show', () => {
  const r = run(['time', write('time.json', { title: 'T', sets: [{ break: 10, songs: [{ title: 'A', length: '3:00' }, { title: 'B', length: '4:00' }] }, { songs: [{ title: 'C', length: '5:30' }] }] })]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /Set 1\s+2 songs\s+7:00\s+then 10 min break/);
  assert.match(r.stdout, /Playing time\s+3 songs\s+12:30/);
  assert.match(r.stdout, /With breaks\s+22:30/);
});

test('usage errors exit 2', () => {
  assert.equal(run(['bogus']).status, 2);
  assert.equal(run(['render']).status, 2);
  assert.equal(run(['render', example, '--theme', 'bright']).status, 2);
  assert.equal(run(['render', example, '--mode', 'big']).status, 2);
  assert.equal(run(['render', example, '--orientation', 'tilted']).status, 2);
  assert.equal(run(['render', example, '--paper']).status, 2);
  assert.equal(run(['pdf']).status, 2);
});

test('pdf of a missing file exits 1 with a clear message', () => {
  const r = run(['pdf', 'nope.html']);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /no such file/);
});
