#!/usr/bin/env node
// setlist-md engine. Zero runtime dependencies. Node 20 or newer.
// The engine lives inside the skill folder, so a skill installed on its own
// (skills.sh or the plugin) carries the whole CLI.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate } from './lib/validate.mjs';
import { renderSetlist, renderPreview } from './lib/render.mjs';
import { buildModel, timeLabel, formatTime } from './lib/model.mjs';
import { PAPERS, PAPER_IDS, DEFAULT_PAPER, ORIENTATIONS, DEFAULT_ORIENTATION, MODES, DEFAULT_MODE } from './lib/papers.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from './themes/index.mjs';

export const VERSION = '0.1.0';

const HELP = `setlist-md ${VERSION}: a short JSON file to stage-ready setlists

Usage:
  setlist-md validate <setlist.json>
  setlist-md render   <setlist.json> [--theme <id>] [--mode <m>] [--paper <p>] [--orientation <o>] [--out setlist.html]
  setlist-md preview  <setlist.json> [--themes a,b,c] [--mode <m>] [--paper <p>] [--orientation <o>] [--out previews.html]
  setlist-md time     <setlist.json>                     (running times per set and for the show)
  setlist-md pdf      <setlist.html> [--out setlist.pdf]  (needs Playwright)
  setlist-md themes
  setlist-md help | --version

Themes:      ${THEME_IDS.join(', ')} (default ${DEFAULT_THEME})
Modes:       ${MODES.join(', ')} (default ${DEFAULT_MODE}): stage = huge titles for the floor,
             pocket = cut-out strips for a mic stand, crew = table with cues and instrument changes
Paper:       ${PAPER_IDS.join(', ')} (default ${DEFAULT_PAPER})
Orientation: ${ORIENTATIONS.join(', ')} (default ${DEFAULT_ORIENTATION})
Options:
  --no-webfonts   Do not link Google Fonts; use local fonts only.

Exit codes: 0 ok, 1 invalid input or failed command, 2 usage error.
`;

const FLAGS = new Set(['help', 'version', 'no-webfonts', 'json']);

export function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '-h') out.help = true;
    else if (a === '-v') out.version = true;
    else if (a.startsWith('--')) {
      const eq = a.indexOf('=');
      const key = eq === -1 ? a.slice(2) : a.slice(2, eq);
      if (eq !== -1) out[key] = a.slice(eq + 1);
      else if (!FLAGS.has(key) && argv[i + 1] !== undefined && !argv[i + 1].startsWith('--')) out[key] = argv[++i];
      else out[key] = true;
    } else out._.push(a);
  }
  return out;
}

class UsageError extends Error {}

function readDoc(file) {
  if (!file) throw new UsageError('Missing the setlist JSON file.');
  let text;
  try {
    text = fs.readFileSync(file, 'utf8');
  } catch (e) {
    throw new Error(`cannot read ${file}: ${e.code === 'ENOENT' ? 'no such file' : e.message}`);
  }
  try {
    return JSON.parse(text.charCodeAt(0) === 0xfeff ? text.slice(1) : text);
  } catch (e) {
    throw new Error(`${file} is not valid JSON: ${e.message}`);
  }
}

/** Validate and print warnings; throw with every error listed. */
function checked(file) {
  const doc = readDoc(file);
  const { errors, warnings } = validate(doc);
  for (const w of warnings) process.stderr.write(`warning: ${w}\n`);
  if (errors.length) {
    throw new Error(`${file}: ${errors.length} problem${errors.length > 1 ? 's' : ''}\n${errors.map((e) => `  - ${e}`).join('\n')}`);
  }
  return doc;
}

function write(out, content) {
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  fs.writeFileSync(out, content);
}

/** The output path next to the input: notes.json -> notes.html. */
const nextTo = (file, suffix) => path.join(path.dirname(file), path.basename(file).replace(/\.json$/i, '') + suffix);

function option(value, allowed, name) {
  if (value === undefined) return undefined;
  if (value === true || !allowed.includes(value)) throw new UsageError(`--${name} needs one of: ${allowed.join(', ')}`);
  return value;
}

export async function run(argv = process.argv.slice(2)) {
  const args = parseArgs(argv);
  const [cmd, file] = args._;
  if (args.version || cmd === 'version') return void process.stdout.write(`${VERSION}\n`);
  if (!cmd || args.help || cmd === 'help') return void process.stdout.write(HELP);
  const webfonts = !args['no-webfonts'];
  switch (cmd) {
    case 'validate': {
      checked(file);
      process.stdout.write(`ok: ${file} is valid\n`);
      return;
    }
    case 'render': {
      const doc = checked(file);
      const theme = option(args.theme, THEME_IDS, 'theme') || doc.theme || DEFAULT_THEME;
      const paper = option(args.paper, PAPER_IDS, 'paper') || doc.paper || DEFAULT_PAPER;
      const orientation = option(args.orientation, ORIENTATIONS, 'orientation') || doc.orientation || DEFAULT_ORIENTATION;
      const mode = option(args.mode, MODES, 'mode') || doc.mode || DEFAULT_MODE;
      const out = typeof args.out === 'string' ? args.out : nextTo(file, '.html');
      write(out, renderSetlist(doc, { theme, paper, orientation, mode, webfonts }));
      const pages = buildModel(doc).pages.length;
      const count = mode === 'pocket' ? 1 : pages;
      process.stdout.write(`wrote ${out}: ${mode}, theme ${theme}, ${PAPERS[paper].label} ${orientation}, ${count} page${count === 1 ? '' : 's'}\n`);
      return;
    }
    case 'preview': {
      const doc = checked(file);
      const themes = typeof args.themes === 'string' ? args.themes.split(',').map((s) => s.trim()).filter(Boolean) : THEME_IDS;
      for (const t of themes) option(t, THEME_IDS, 'themes');
      const paper = option(args.paper, PAPER_IDS, 'paper');
      const orientation = option(args.orientation, ORIENTATIONS, 'orientation');
      const mode = option(args.mode, MODES, 'mode');
      const out = typeof args.out === 'string' ? args.out : nextTo(file, '-previews.html');
      write(out, renderPreview(doc, { themes, paper, orientation, mode, webfonts }));
      process.stdout.write(`wrote ${out}: ${themes.length} theme preview${themes.length === 1 ? '' : 's'} (${themes.join(', ')})\n`);
      return;
    }
    case 'time': {
      const doc = checked(file);
      const model = buildModel(doc);
      for (const s of model.sets) {
        process.stdout.write(`${s.name.padEnd(14)} ${String(s.songs.length).padStart(2)} songs  ${timeLabel(s.sec, s.partial)}${s.breakMin ? `  then ${s.breakMin} min break` : ''}\n`);
      }
      process.stdout.write(`${'Playing time'.padEnd(14)} ${String(model.songs).padStart(2)} songs  ${timeLabel(model.sec, model.partial)}\n`);
      if (model.breakMin) process.stdout.write(`${'With breaks'.padEnd(14)}           ${formatTime(model.showSec)}\n`);
      return;
    }
    case 'pdf': {
      if (!file) throw new UsageError('Missing the HTML file.');
      if (!fs.existsSync(file)) throw new Error(`cannot read ${file}: no such file`);
      const { htmlToPdf } = await import('./lib/pdf.mjs');
      const out = typeof args.out === 'string' ? args.out : file.replace(/\.html?$/i, '') + '.pdf';
      const { pages } = await htmlToPdf(file, out);
      process.stdout.write(`wrote ${out}: ${pages} page${pages === 1 ? '' : 's'}\n`);
      return;
    }
    case 'themes': {
      if (args.json) {
        const list = THEME_IDS.map((id) => ({ id, label: THEMES[id].label, mood: THEMES[id].mood }));
        process.stdout.write(JSON.stringify(list, null, 2) + '\n');
      } else {
        for (const id of THEME_IDS) process.stdout.write(`${id.padEnd(10)} ${THEMES[id].label}: ${THEMES[id].mood}\n`);
      }
      return;
    }
    default:
      throw new UsageError(`Unknown command "${cmd}".`);
  }
}

/** Run the CLI and turn errors into exit codes. */
export async function main(argv) {
  process.stdout.on('error', (e) => {
    if (e.code === 'EPIPE') process.exit(0);
    throw e;
  });
  try {
    await run(argv);
  } catch (e) {
    if (e instanceof UsageError) {
      process.stderr.write(`${e.message}\n\n${HELP}`);
      process.exitCode = 2;
    } else {
      process.stderr.write(`error: ${e.message}\n`);
      process.exitCode = 1;
    }
  }
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
