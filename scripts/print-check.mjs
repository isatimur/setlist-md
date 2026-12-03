// Prove the print layout: render every example in every theme, mode, paper and orientation,
// print each to PDF in Chromium, and require the expected page count with text that fits.
//   stage and crew: one page per set (an encore shares its set's page)
//   pocket: one page
// Run: npm run print-check [-- outDir]   (needs Playwright, see load-playwright.mjs)
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPlaywright, openCard, countPdfPages } from './load-playwright.mjs';
import { renderSetlist } from '../skills/setlist-md/scripts/lib/render.mjs';
import { buildModel } from '../skills/setlist-md/scripts/lib/model.mjs';
import { validate } from '../skills/setlist-md/scripts/lib/validate.mjs';
import { PAPER_IDS, ORIENTATIONS, MODES } from '../skills/setlist-md/scripts/lib/papers.mjs';
import { THEME_IDS } from '../skills/setlist-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = process.argv[2] || path.join(root, '.cache', 'print-check');
mkdirSync(outDir, { recursive: true });

// Below these sizes (in points) the fit script has shrunk the text too far to read.
const MIN_PT = { stage: 20, pocket: 7, crew: 6 };

const examples = readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json')).sort();
if (!examples.length) throw new Error('no examples/*.json to check');

const { chromium } = loadPlaywright();
const browser = await chromium.launch();
const page = await browser.newPage();
let failures = 0;
let total = 0;
for (const file of examples) {
  const doc = JSON.parse(readFileSync(path.join(root, 'examples', file), 'utf8'));
  const { errors } = validate(doc);
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  const sets = buildModel(doc).pages.length;
  for (const theme of THEME_IDS) {
    for (const mode of MODES) {
      for (const paper of PAPER_IDS) {
        for (const orientation of ORIENTATIONS) {
          const name = `${path.basename(file, '.json')}-${theme}-${mode}-${paper}-${orientation}`;
          const html = path.join(outDir, `${name}.html`);
          writeFileSync(html, renderSetlist(doc, { theme, mode, paper, orientation }));
          await openCard(page, html);
          await page.emulateMedia({ media: 'print' });
          const fit = await page.evaluate(() => ({
            fit: document.documentElement.dataset.fit,
            fs: [...document.querySelectorAll('.page')].map((p) => Number(p.dataset.fs || 0)),
          }));
          const pdf = await page.pdf({ path: path.join(outDir, `${name}.pdf`), preferCSSPageSize: true, printBackground: true });
          await page.emulateMedia({ media: 'screen' });
          const expected = mode === 'pocket' ? 1 : sets;
          const pages = countPdfPages(pdf);
          const smallest = Math.min(...fit.fs);
          const ok = pages === expected && fit.fit === 'ok' && smallest >= MIN_PT[mode];
          total++;
          if (!ok) failures++;
          if (!ok || process.env.VERBOSE) console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${pages}/${expected} pages, fit=${fit.fit}, smallest text ${smallest}pt`);
        }
      }
    }
  }
}
await browser.close();
console.log(failures ? `${failures} of ${total} layouts failed` : `all ${total} layouts print on the expected pages at a readable size (PDFs in ${path.relative(root, outDir) || outDir})`);
process.exit(failures ? 1 : 0);
