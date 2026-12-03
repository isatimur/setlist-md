// Build the website assets from the real engine. Never hand-draw a sample.
//   site/examples/<example>-<theme>.html        every example in every theme (the file's own mode)
//   site/examples/indie-club-gaffer-<mode>.html the pocket and crew versions of one example
//   site/shots/<theme>.jpg                      the first page of each theme's showcase example
//   site/shots/mode-pocket.jpg, mode-crew.jpg   the other two modes
//   site/sitemap.xml                            the home page plus every example page
// Run: npm run site            (shots need Playwright; skip them with --no-shots)
import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderSetlist } from '../skills/setlist-md/scripts/lib/render.mjs';
import { validate } from '../skills/setlist-md/scripts/lib/validate.mjs';
import { THEME_IDS } from '../skills/setlist-md/scripts/themes/index.mjs';

const SITE_URL = 'https://isatimur.github.io/setlist-md/';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = path.join(root, 'site');
const exDir = path.join(site, 'examples');
const shotDir = path.join(site, 'shots');
rmSync(exDir, { recursive: true, force: true });
for (const d of [exDir, shotDir]) mkdirSync(d, { recursive: true });

// The example that shows each theme best.
const SHOWCASE = { gaffer: 'indie-club', jazz: 'jazz-trio', festival: 'choir-concert', neon: 'dj-set', folk: 'wedding-band' };

const examples = readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json')).sort();
const docs = {};
const pages = [];
for (const file of examples) {
  const name = path.basename(file, '.json');
  const doc = JSON.parse(readFileSync(path.join(root, 'examples', file), 'utf8'));
  const { errors } = validate(doc);
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  docs[name] = doc;
  for (const theme of THEME_IDS) {
    const out = path.join(exDir, `${name}-${theme}.html`);
    writeFileSync(out, renderSetlist(doc, { theme }));
    pages.push({ out, name, theme, mode: doc.mode || 'stage' });
  }
}
for (const mode of ['pocket', 'crew']) {
  const out = path.join(exDir, `indie-club-gaffer-${mode}.html`);
  writeFileSync(out, renderSetlist(docs['indie-club'], { theme: 'gaffer', mode }));
  pages.push({ out, name: 'indie-club', theme: 'gaffer', mode });
}
console.log(`rendered ${pages.length} pages into site/examples/`);

const today = new Date().toISOString().slice(0, 10);
const urls = [`  <url><loc>${SITE_URL}</loc><lastmod>${today}</lastmod></url>`]
  .concat(pages.map((p) => `  <url><loc>${SITE_URL}examples/${path.basename(p.out)}</loc></url>`));
writeFileSync(
  path.join(site, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
);
console.log(`wrote site/sitemap.xml: ${urls.length} URLs`);

if (!process.argv.includes('--no-shots')) {
  const { loadPlaywright, openCard } = await import('./load-playwright.mjs');
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1300, height: 1000 }, deviceScaleFactor: 2 });
  const jobs = Object.entries(SHOWCASE).map(([theme, name]) => ({ file: `${name}-${theme}.html`, shot: `${theme}.jpg` }));
  jobs.push({ file: 'indie-club-gaffer-pocket.html', shot: 'mode-pocket.jpg' }, { file: 'indie-club-gaffer-crew.html', shot: 'mode-crew.jpg' });
  for (const job of jobs) {
    await openCard(page, path.join(exDir, job.file));
    const fit = await page.evaluate(() => document.documentElement.dataset.fit);
    if (fit !== 'ok') throw new Error(`${job.file}: the text does not fit the page`);
    const first = (await page.$$('.page'))[0];
    const box = await first.boundingBox();
    await first.screenshot({ path: path.join(shotDir, job.shot), type: 'jpeg', quality: 86 });
    console.log(`shot site/shots/${job.shot} (${Math.round(box.width)}x${Math.round(box.height)} css px)`);
  }
  await browser.close();
}
