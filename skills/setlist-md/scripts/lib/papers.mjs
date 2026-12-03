// Paper sizes in millimetres, portrait. Landscape swaps width and height.

export const PAPERS = {
  a4: { w: 210, h: 297, label: 'A4' },
  letter: { w: 215.9, h: 279.4, label: 'US Letter' },
};
export const PAPER_IDS = Object.keys(PAPERS);
export const DEFAULT_PAPER = 'a4';

export const ORIENTATIONS = ['portrait', 'landscape'];
export const DEFAULT_ORIENTATION = 'portrait';

export const MODES = ['stage', 'pocket', 'crew'];
export const DEFAULT_MODE = 'stage';

/** Page size in millimetres for a paper and an orientation. */
export function pageSize(paperId, orientation) {
  const p = PAPERS[paperId];
  return orientation === 'landscape' ? { w: p.h, h: p.w } : { w: p.w, h: p.h };
}
