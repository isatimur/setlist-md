// Render a setlist document to one self-contained, print-ready HTML file.
// Three modes: stage (huge titles for the floor), pocket (cut-out strips for a mic stand),
// crew (a table with cues and instrument changes). A small inline script grows or
// shrinks the text until each page is full but not overflowing (data-fit="ok" on <html>).

import { esc, langDir } from './text.mjs';
import { buildModel, timeLabel, formatTime } from './model.mjs';
import { PAPERS, DEFAULT_PAPER, DEFAULT_ORIENTATION, DEFAULT_MODE, MODES, ORIENTATIONS, pageSize } from './papers.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from '../themes/index.mjs';

const BASE_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact;-webkit-text-size-adjust:100%}
body{background:#d9d9d5;min-height:100vh;display:flex;flex-wrap:wrap;gap:36px;justify-content:center;align-items:flex-start;padding:36px 16px}
.page{position:relative;flex:none;width:var(--w);height:var(--h);overflow:hidden;display:flex;flex-direction:column;padding:var(--pad,12mm);
  font-size:calc(var(--hs,11) * 1pt);box-shadow:0 1px 2px rgba(0,0,0,.1),0 18px 44px rgba(0,0,0,.2);--fs:30}
.ph{flex:none;display:flex;justify-content:space-between;align-items:flex-end;gap:6mm}
.ph-l{min-width:0}
.ph-r{flex:none;text-align:end}
.ph h1,.ph h2{font:inherit;font-weight:inherit}
.ph p{margin:0}
.ph-time small{display:block}
[data-fit-box]{flex:1 1 auto;min-height:0;overflow:hidden;font-size:calc(var(--fs) * 1pt)}
.pf{flex:none;display:flex;align-items:center;justify-content:space-between;gap:6mm}
.pf-t{flex:none;text-align:end}
.pf-t b{font-weight:inherit}
.flow{flex:1 1 auto;min-width:0;display:flex;align-items:center;gap:3mm}
.flow svg{display:block;flex:1 1 auto;min-width:0;height:auto;max-height:13mm}
.flow svg circle{fill:currentColor}
.flow small{font-size:.7em;letter-spacing:.12em;text-transform:uppercase}
.ar{display:block;flex:none;width:auto}
.list{list-style:none;display:flex;flex-direction:column}
.list>li{margin-block:auto}
.song{display:grid;grid-template-columns:auto minmax(0,1fr) auto;column-gap:.4em;align-items:center}
.song .n{grid-column:1;grid-row:1}
.song .t{grid-column:2;grid-row:1;min-width:0;line-height:1}
.song .m{grid-column:3;grid-row:1;display:flex;gap:.6em;align-items:baseline;text-align:center}
.song .sub{grid-column:2 / -1;grid-row:2;overflow-wrap:anywhere}
.ct td,.strip li{overflow-wrap:anywhere}
.ph p,.ph h1,.ph h2{overflow-wrap:anywhere}
.m small{display:block;font-size:.3em;letter-spacing:.14em;text-transform:uppercase;line-height:1.3;opacity:.7}
.m b{display:block;font-size:.5em;font-weight:inherit;line-height:1.1}
.sg{display:flex;justify-content:center;height:.42em;line-height:0}
.sg .ar{height:100%}
.dv{display:flex;align-items:center;justify-content:center;gap:.6em;line-height:1}
.dv em{font-style:normal}
.page.any .t{overflow-wrap:anywhere}
.ct{width:100%;border-collapse:collapse;font-family:var(--fb)}
.ct th{text-align:start;font-size:.6em;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--accent);border-bottom:.45mm solid var(--ink);padding:.35em .55em}
.ct td{padding:.34em .55em;border-bottom:.2mm solid var(--hair);vertical-align:top;line-height:1.25}
.ct .cn{width:2.2em;font-family:var(--fm);opacity:.65}
.ct .cs{font-family:var(--ft);font-size:1.18em;line-height:1.1;width:34%}
.ct .cs small{display:block;font-family:var(--fb);font-size:.62em;opacity:.75;margin-top:.15em}
.ct .ck,.ct .cb,.ct .cl{font-family:var(--fm);white-space:nowrap;width:1%}
.ct .cg,.ct .cq{font-size:.82em;width:22%}
.ct .ar{display:inline-block;height:.8em;margin-inline-start:.4em;vertical-align:-.05em;color:var(--accent)}
.ct tr.dv td{text-align:center;background:var(--ink);color:var(--paper);font-family:var(--fm);font-size:.72em;letter-spacing:.2em;text-transform:uppercase;padding:.4em}
.ct tfoot td{font-family:var(--fm);border-bottom:0;border-top:.45mm solid var(--ink);padding-top:.5em}
.pbox{display:flex;flex-wrap:wrap;align-content:flex-start;gap:5mm}
.strip{flex:0 0 calc((100% - (var(--cols) - 1) * 5mm) / var(--cols));border:.35mm dashed var(--ink);padding:3.5mm 4mm 3mm;font-family:var(--fb)}
.strip-h{display:flex;justify-content:space-between;align-items:baseline;gap:3mm;margin-bottom:.5em;padding-bottom:.35em;border-bottom:.5mm solid var(--ink)}
.strip-h h2{font-family:var(--ft);font-size:1em;font-weight:inherit;text-transform:uppercase;letter-spacing:.06em}
.strip-h span{font-family:var(--fm);font-size:.78em;opacity:.8}
.strip ol{list-style:none}
.strip li{display:grid;grid-template-columns:1.5em minmax(0,1fr) auto;column-gap:.35em;align-items:baseline;padding:.22em 0;border-bottom:.2mm solid var(--hair)}
.strip li:last-child{border-bottom:0}
.strip .n{font-family:var(--fm);font-size:.78em;opacity:.65}
.strip .t{font-family:var(--ft);font-size:1.1em;line-height:1.15}
.strip .m{font-family:var(--fm);font-size:.78em;white-space:nowrap;text-align:end}
.strip .ar{display:inline-block;height:.75em;margin-inline-start:.3em;vertical-align:-.05em;color:var(--accent)}
.strip li.dv{display:flex;justify-content:center;font-family:var(--fm);font-size:.72em;letter-spacing:.18em;text-transform:uppercase;padding:.45em 0;border-bottom:0;color:var(--accent)}
.pv{position:relative;flex:none;width:calc(var(--w) * var(--z));height:calc(var(--h) * var(--z))}
.pv .page{transform:scale(var(--z));transform-origin:0 0;position:absolute;left:0;top:0}
.preview{display:flex;flex-direction:column;align-items:center;gap:12px}
.preview figcaption{font:500 14px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;color:#26282c}
.preview figcaption span{color:#5f6368;font-weight:400}
@media print{
  html,body{margin:0;padding:0;background:none}
  body{display:block;min-height:0}
  .page{box-shadow:none;break-after:page;page-break-after:always}
  .page:last-child{break-after:auto;page-break-after:auto;height:calc(var(--h) - .6mm)}
}`;

// Find the largest text size at which each page fits. Runs again after web fonts
// load and before printing. Sets data-fit on <html> and data-fs (points) on each page.
const FIT_SCRIPT = `(function(){function ok(b){if(b.scrollHeight>b.clientHeight+1||b.scrollWidth>b.clientWidth+1)return false;var w=b.querySelectorAll('.t');for(var i=0;i<w.length;i++){if(w[i].scrollWidth>w[i].clientWidth+1)return false;}return true;}
function best(p,b){var lo=+b.getAttribute('data-min'),hi=+b.getAttribute('data-max');function set(v){p.style.setProperty('--fs',String(v));}
set(hi);if(ok(b))return hi;set(lo);if(!ok(b))return 0;for(var i=0;i<14;i++){var m=(lo+hi)/2;set(m);if(ok(b))lo=m;else hi=m;}set(lo);return lo;}
function fit(){var bad=0;document.querySelectorAll('.page').forEach(function(p){var b=p.querySelector('[data-fit-box]');if(!b)return;p.classList.remove('any');var v=best(p,b);if(!v){p.classList.add('any');v=best(p,b);}if(!v){bad++;p.style.setProperty('--fs',b.getAttribute('data-min'));}p.setAttribute('data-fs',String(Math.round(v*10)/10));});document.documentElement.setAttribute('data-fit',bad?'overflow':'ok');}
fit();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);addEventListener('load',fit);addEventListener('beforeprint',fit);})();`;

const ARROW = '<svg class="ar" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v17M4 12l8 9 8-9" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="square" stroke-linejoin="miter"/></svg>';

const FIT_RANGE = { stage: [14, 110], pocket: [7, 14], crew: [6, 15] };

function pickTheme(id) {
  const theme = THEMES[id];
  if (!theme) throw new Error(`unknown theme "${id}"; use one of: ${THEME_IDS.join(', ')}`);
  return theme;
}

function pickPaper(id) {
  if (!PAPERS[id]) throw new Error(`unknown paper "${id}"; use one of: ${Object.keys(PAPERS).join(', ')}`);
  return id;
}

function pickMode(id) {
  if (!MODES.includes(id)) throw new Error(`unknown mode "${id}"; use one of: ${MODES.join(', ')}`);
  return id;
}

function pickOrientation(id) {
  if (!ORIENTATIONS.includes(id)) throw new Error(`unknown orientation "${id}"; use one of: ${ORIENTATIONS.join(', ')}`);
  return id;
}

function fontLink(themes) {
  const families = [...new Set(themes.flatMap((t) => t.fonts || []))];
  if (!families.length) return '';
  return `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${families.map((f) => `family=${f}`).join('&amp;')}&amp;display=swap">`;
}

/** The BPM line for a page: dots joined by a line, first and last tempo at the ends. */
function flow(songs) {
  const pts = songs.filter((s) => s.bpm).map((s) => s.bpm);
  if (pts.length < 3) return '';
  const lo = Math.min(...pts);
  const hi = Math.max(...pts, lo + 30);
  const x = (i) => 8 + (i * 584) / (pts.length - 1);
  const y = (v) => 38 - ((v - lo) / (hi - lo)) * 32;
  const line = pts.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join('');
  const dots = pts.map((v, i) => `<circle cx="${x(i).toFixed(1)}" cy="${y(v).toFixed(1)}" r="3.6"/>`).join('');
  return `<div class="flow"><small>BPM ${pts[0]}</small><svg viewBox="0 0 600 44" role="img" aria-label="Tempo flow from ${pts[0]} to ${pts[pts.length - 1]} BPM, low ${lo}, high ${Math.max(...pts)}"><path d="${line}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>${dots}</svg><small>${pts[pts.length - 1]}</small></div>`;
}

function header(ctx, page, { compact = false } = {}) {
  const { doc, model } = ctx;
  const act = doc.artist || doc.title;
  const show = [doc.artist ? doc.title : '', doc.venue, doc.date].filter(Boolean).join(' · ');
  const of = model.pages.length > 1 ? `<span class="ph-of">${page.index} / ${model.pages.length}</span>` : '';
  const time = compact
    ? `<p class="ph-time"><b>${esc(timeLabel(model.sec, model.partial))}</b> <small>playing time${model.breakMin ? ` · ${model.breakMin} min breaks` : ''}</small></p>`
    : `<p class="ph-time"><b>${esc(timeLabel(page.sec, page.partial))}</b> <small>playing time</small></p>`;
  return `<header class="ph"><div class="ph-l"><h1 class="ph-act" dir="auto">${esc(act)}</h1>${show ? `<p class="ph-show" dir="auto">${esc(show)}</p>` : ''}</div>` +
    `<div class="ph-r">${compact ? '' : `<h2 class="ph-name" dir="auto">${esc(page.name)}</h2>${of}`}${time}</div></header>`;
}

function footer(ctx, page, { withFlow = true } = {}) {
  const { model } = ctx;
  let note;
  if (page.breakMin && !page.last) note = `<span class="brk"><b>Break</b> ${page.breakMin} min</span>`;
  else if (page.last) note = `<span class="end">End of show · <b>${esc(timeLabel(model.sec, model.partial))}</b>${model.breakMin ? ` · ${esc(formatTime(model.showSec))} with breaks` : ''}</span>`;
  else note = `<span class="nx">Next: <b dir="auto">${esc(model.pages[page.index].name)}</b></span>`;
  return `<footer class="pf">${withFlow ? flow(page.songs) : ''}<p class="pf-t">${note}</p></footer>`;
}

function divider(set, prev) {
  const brk = prev && prev.breakMin ? `<em>${prev.breakMin} min break</em>` : '';
  return `<span dir="auto">${esc(set.name)}</span>${brk}`;
}

function subParts(s) {
  const parts = [];
  if (s.capo) parts.push(`Capo ${s.capo}`);
  if (s.tuning) parts.push(esc(s.tuning));
  if (s.note) parts.push(esc(s.note));
  return parts.join(' · ');
}

function stageBody(page) {
  const items = [];
  page.sets.forEach((set, si) => {
    if (set.encore) items.push(`<li class="dv encore">${divider(set, page.sets[si - 1])}</li>`);
    set.songs.forEach((s, i) => {
      const meta = [s.key ? `<span class="mk"><small>Key</small><b dir="auto">${esc(s.key)}</b></span>` : '', s.bpm ? `<span class="mb"><small>BPM</small><b>${s.bpm}</b></span>` : ''].join('');
      const sub = subParts(s);
      items.push(`<li class="song"><span class="n">${s.n}</span><span class="t" dir="auto">${esc(s.title)}</span>${meta ? `<span class="m">${meta}</span>` : ''}${sub ? `<span class="sub" dir="auto">${sub}</span>` : ''}</li>`);
      if (s.segue && i < set.songs.length - 1) items.push(`<li class="sg" aria-label="Segue into the next song">${ARROW}</li>`);
    });
  });
  const [min, max] = FIT_RANGE.stage;
  return `<ol class="list" data-fit-box data-min="${min}" data-max="${max}">${items.join('')}</ol>`;
}

function crewBody(page) {
  const rows = [];
  page.sets.forEach((set, si) => {
    if (set.encore) rows.push(`<tr class="dv"><td colspan="7">${divider(set, page.sets[si - 1])}</td></tr>`);
    set.songs.forEach((s, i) => {
      const gear = [s.change ? `<b>${esc(s.change)}</b>` : '', [s.capo ? `Capo ${s.capo}` : '', esc(s.tuning)].filter(Boolean).join(' · ')].filter(Boolean).join('<br>');
      const arrow = s.segue && i < set.songs.length - 1 ? ARROW : '';
      rows.push(`<tr><td class="cn">${s.n}</td><td class="cs" dir="auto">${esc(s.title)}${arrow}${s.note ? `<small dir="auto">${esc(s.note)}</small>` : ''}</td>` +
        `<td class="ck" dir="auto">${esc(s.key)}</td><td class="cb">${s.bpm || ''}</td><td class="cl">${s.sec === null ? '' : formatTime(s.sec)}</td>` +
        `<td class="cg" dir="auto">${gear}</td><td class="cq" dir="auto">${esc(s.cue)}</td></tr>`);
    });
  });
  const foot = `<tfoot><tr><td></td><td>${page.songs.length} songs</td><td></td><td></td><td class="cl">${esc(timeLabel(page.sec, page.partial))}</td><td></td><td></td></tr></tfoot>`;
  const [min, max] = FIT_RANGE.crew;
  return `<div class="cbox" data-fit-box data-min="${min}" data-max="${max}"><table class="ct"><thead><tr><th>#</th><th>Song</th><th>Key</th><th>BPM</th><th>Time</th><th>Gear</th><th>Cue</th></tr></thead><tbody>${rows.join('')}</tbody>${foot}</table></div>`;
}

function pocketBody(ctx, orientation) {
  const { model, doc } = ctx;
  const strips = model.pages.map((page) => {
    const items = [];
    page.sets.forEach((set, si) => {
      if (set.encore) items.push(`<li class="dv">${divider(set, page.sets[si - 1])}</li>`);
      set.songs.forEach((s, i) => {
        const meta = [s.key ? esc(s.key) : '', s.bpm || ''].filter(Boolean).join(' · ');
        const arrow = s.segue && i < set.songs.length - 1 ? ARROW : '';
        items.push(`<li><span class="n">${s.n}</span><span class="t" dir="auto">${esc(s.title)}${arrow}</span><span class="m" dir="auto">${meta}</span></li>`);
      });
    });
    const brk = page.breakMin && !page.last ? `<li class="dv">${page.breakMin} min break</li>` : '';
    return `<section class="strip"><div class="strip-h"><h2 dir="auto">${esc(page.name)}</h2><span>${esc(timeLabel(page.sec, page.partial))}</span></div><ol>${items.join('')}${brk}</ol></section>`;
  });
  const cols = orientation === 'landscape' ? 3 : 2;
  const [min, max] = FIT_RANGE.pocket;
  return `<div class="pbox" style="--cols:${cols}" data-fit-box data-min="${min}" data-max="${max}">${Array.from({ length: doc.copies || 1 }, () => strips.join('')).join('')}</div>`;
}

/** The pages of one document in one mode. Every user string is escaped on the way in. */
function pages(doc, theme, opts) {
  const model = buildModel(doc);
  const ctx = { doc, model };
  const { w, h } = pageSize(opts.paper, opts.orientation);
  const style = `--w:${w}mm;--h:${h}mm`;
  const cls = `page theme-${theme.id} mode-${opts.mode}`;
  if (opts.mode === 'pocket') {
    const sum = `<footer class="pf"><p class="pf-t"><span class="end">${model.songs} songs · <b>${esc(timeLabel(model.sec, model.partial))}</b> playing${model.breakMin ? ` · ${esc(formatTime(model.showSec))} with breaks` : ''}</span></p></footer>`;
    return [`<section class="${cls}" style="${style}">${header(ctx, model.pages[0], { compact: true })}${pocketBody(ctx, opts.orientation)}${sum}</section>`];
  }
  return model.pages.map((page) =>
    `<section class="${cls}" style="${style}">${header(ctx, page)}${opts.mode === 'crew' ? crewBody(page) : stageBody(page)}${footer(ctx, page)}</section>`);
}

function html({ doc, themes, size, body, webfonts }) {
  const lang = doc.lang || 'en';
  return `<!doctype html>
<html lang="${esc(lang)}" dir="${langDir(lang)}" data-fit="pending">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(doc.title)}</title>
${webfonts ? fontLink(themes) : ''}
<style>
@page{size:${size.w}mm ${size.h}mm;margin:0}
${BASE_CSS}
${themes.map((t) => t.css).join('\n')}
</style>
</head>
<body>
${body}
<script>${FIT_SCRIPT}</script>
</body>
</html>
`;
}

function settings(doc, o = {}) {
  return {
    theme: pickTheme(o.theme || doc.theme || DEFAULT_THEME),
    paper: pickPaper(o.paper || doc.paper || DEFAULT_PAPER),
    orientation: pickOrientation(o.orientation || doc.orientation || DEFAULT_ORIENTATION),
    mode: pickMode(o.mode || doc.mode || DEFAULT_MODE),
  };
}

/** Render one print-ready setlist. Options override the document's own choices. */
export function renderSetlist(doc, { theme, paper, orientation, mode, webfonts = true } = {}) {
  const s = settings(doc, { theme, paper, orientation, mode });
  const size = pageSize(s.paper, s.orientation);
  return html({ doc, themes: [s.theme], size, body: pages(doc, s.theme, s).join('\n'), webfonts });
}

/** Render the first page in several themes side by side, for the user to pick one. */
export function renderPreview(doc, { themes = THEME_IDS, paper, orientation, mode, webfonts = true } = {}) {
  const base = settings(doc, { paper, orientation, mode });
  const list = themes.map(pickTheme);
  const size = pageSize(base.paper, base.orientation);
  const z = (440 / (size.w * 3.7795)).toFixed(3);
  const body = list
    .map((t) => `<figure class="preview"><div class="pv" style="--w:${size.w}mm;--h:${size.h}mm;--z:${z}">${pages(doc, t, base)[0]}</div><figcaption>${esc(t.id)} <span>· ${esc(t.label)}</span></figcaption></figure>`)
    .join('\n');
  return html({ doc, themes: list, size, body, webfonts });
}
