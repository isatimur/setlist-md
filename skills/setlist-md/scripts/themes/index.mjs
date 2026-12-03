// Theme registry. To add a theme: copy a theme file, give it a new id,
// import it here, and add the id to the "theme" enum in both schema files.

import gaffer from './gaffer.mjs';
import jazz from './jazz.mjs';
import festival from './festival.mjs';
import neon from './neon.mjs';
import folk from './folk.mjs';

export const THEMES = Object.fromEntries([gaffer, jazz, festival, neon, folk].map((t) => [t.id, t]));
export const THEME_IDS = Object.keys(THEMES);
export const DEFAULT_THEME = 'gaffer';
