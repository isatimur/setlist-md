# setlist-md

[![CI](https://github.com/isatimur/setlist-md/actions/workflows/ci.yml/badge.svg)](https://github.com/isatimur/setlist-md/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/isatimur/setlist-md)](https://github.com/isatimur/setlist-md/releases)
[![Website](https://img.shields.io/badge/site-isatimur.github.io-0d0c0a)](https://isatimur.github.io/setlist-md/)

Turn a short JSON file into stage-ready setlists you can read from across the stage.

![An indie band setlist in the gaffer theme: huge condensed song titles with keys, tempos and segue arrows](site/shots/gaffer.jpg)

setlist-md is an agent skill for Claude Code, Cursor, Codex and other coding agents, with a zero-dependency Node CLI. Website: https://isatimur.github.io/setlist-md/

## What it does

- Prints three sheets from one file: a **stage** sheet with huge titles, a **pocket** sheet of cut-out strips for a mic stand, and a **crew** sheet with cues and instrument changes.
- Sizes the titles to fill the page: A4 or US Letter, portrait or landscape.
- Shows key, tempo (BPM), capo, tuning, segue arrows, set breaks and the encore.
- Adds up the running time of each set and of the show.
- Draws a BPM flow line for DJ sets.
- Ships five themes, each with its own type and layout.
- Escapes all user text, and sets right-to-left pages for Arabic, Hebrew, Persian and Urdu.
- Runs on Node 20 or newer with no dependencies. Playwright is optional, for PDF export.

## Install

Claude Code:

```text
/plugin marketplace add isatimur/setlist-md
/plugin install setlist-md@setlist-md
```

Cursor, Codex and other agents ([skills.sh](https://skills.sh)):

```bash
npx skills add isatimur/setlist-md
```

Command line (Node 20 or newer):

```bash
npx github:isatimur/setlist-md render gig.json --out gig.html
```

## Ask your agent

> Make a setlist for Friday at The Lantern Room. Two sets, twenty minutes apart, and an encore. Here are the songs.

The skill will:

1. Ask for the details it does not have yet.
2. Write a small JSON file next to your notes.
3. Validate it and fix every problem it finds.
4. Show three themes, so you can pick one.
5. Render the sheets you need and open them for you to print.

The skill never invents songs, keys or tempos.

## Themes

| | |
| --- | --- |
| ![Gaffer theme](site/shots/gaffer.jpg) **gaffer**: gaffer-tape punk | ![Jazz theme](site/shots/jazz.jpg) **jazz**: midnight blue and brass |
| ![Folk theme](site/shots/folk.jpg) **folk**: wheat paper, plum handwriting | ![Neon theme](site/shots/neon.jpg) **neon**: DJ booth glow |
| ![Festival theme](site/shots/festival.jpg) **festival**: black, white and yellow | |

More in [skills/setlist-md/references/themes.md](skills/setlist-md/references/themes.md).

## Use the CLI

From a clone, run `node cli/setlist-md.mjs <command>`.

```text
setlist-md validate <setlist.json>
setlist-md render   <setlist.json> [--theme gaffer|jazz|festival|neon|folk] [--mode stage|pocket|crew]
                                   [--paper a4|letter] [--orientation portrait|landscape] [--out setlist.html]
setlist-md preview  <setlist.json> [--themes a,b,c] [--out previews.html]
setlist-md time     <setlist.json>
setlist-md pdf      <setlist.html> [--out setlist.pdf]    # only when Playwright is installed
setlist-md themes
```

A small file:

```json
{
  "artist": "The Marlow Static",
  "title": "Club night",
  "sets": [
    { "break": 20, "songs": [{ "title": "Paper Lanterns", "key": "E", "bpm": 142, "length": "3:20", "segue": true }, "Static Weather"] },
    { "encore": true, "songs": ["One More for the Road"] }
  ]
}
```

The input format is in [skills/setlist-md/references/schema.md](skills/setlist-md/references/schema.md) and [schema/setlist-md.schema.json](schema/setlist-md.schema.json). The examples in [examples/](examples/) are fictional: an indie band, a wedding band, a jazz trio, a DJ set and a choir.

## Develop

```bash
npm test             # engine, XSS, CLI and repo tests (node --test, no dependencies)
npm run check        # manifests, versions, layout, site links, npm pack contents
npm run print-check  # every example x theme x mode x paper x orientation prints on the right pages (needs Playwright)
npm run site         # rebuild site/examples, site/shots and the sitemap (needs Playwright)
npm run og           # rebuild og.png, the favicons and the plugin icon (needs Playwright)
npm run shots        # screenshot the site at 1440, 768 and 390 px (needs Playwright)
```

Set `PLAYWRIGHT_PATH` if Playwright is installed where Node cannot find it. See [CONTRIBUTING.md](CONTRIBUTING.md).

## More agent skills

[presentation-md](https://github.com/isatimur/presentation-md) (slide decks), [menu-md](https://github.com/isatimur/menu-md) (menus), [invoice-md](https://github.com/isatimur/invoice-md) (invoices) and [certificate-md](https://github.com/isatimur/certificate-md) (certificates).

## License

MIT. See [LICENSE](LICENSE). Report security problems in private, as [SECURITY.md](SECURITY.md) explains.
