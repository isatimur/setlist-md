# Changelog

All notable changes to this project are listed here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-12-03

First release.

### Added

- Agent skill `setlist-md` for Claude Code, Cursor, Codex and other agents. The skill asks for missing details, writes a JSON file, validates it, shows theme previews and renders the sheets.
- Zero-dependency Node CLI (Node 20 or newer) with the commands `validate`, `render`, `preview`, `time`, `pdf` and `themes`.
- Three sheets from one file: `stage` (huge titles that fill the page), `pocket` (cut-out strips) and `crew` (a table with cues and instrument changes).
- Key, tempo, capo, tuning, segue arrows, notes, set breaks and an encore. Running times for each set and for the show. A BPM flow line.
- A4 and US Letter, portrait and landscape. The text grows or shrinks to fill each page.
- Five themes: `gaffer`, `jazz`, `festival`, `neon` and `folk`.
- Right-to-left pages for Arabic, Hebrew, Persian and Urdu. All user text is escaped.
- Website on GitHub Pages, built from real engine output.

[Unreleased]: https://github.com/isatimur/setlist-md/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/isatimur/setlist-md/releases/tag/v0.1.0
