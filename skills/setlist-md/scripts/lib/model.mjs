// Turn a valid document into the shape the renderer needs:
// songs with seconds, sets with running times, pages (a set plus its encores), totals.

/** "3:45" to 225 seconds. Null when the text is not m:ss. */
export function parseLength(text) {
  const m = /^(\d{1,3}):([0-5]\d)$/.exec(String(text ?? ''));
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
}

/** 225 to "3:45"; 4210 to "1:10:10". */
export function formatTime(total) {
  const s = Math.max(0, Math.round(total));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`;
}

/** A running time, with "+" when some songs had no length. */
export function timeLabel(sec, partial) {
  return `${formatTime(sec)}${partial ? '+' : ''}`;
}

function song(raw, n) {
  const s = typeof raw === 'string' ? { title: raw } : raw;
  return {
    n,
    title: s.title,
    key: s.key || '',
    bpm: s.bpm || 0,
    sec: parseLength(s.length),
    capo: s.capo || 0,
    tuning: s.tuning || '',
    segue: s.segue === true,
    note: s.note || '',
    cue: s.cue || '',
    change: s.change || '',
  };
}

/**
 * Build the model. A page is a main set plus the encore sets that follow it.
 * Totals count playing time only; breaks are added up on their own.
 */
export function buildModel(doc) {
  const sets = doc.sets.map((s, i) => {
    const songs = s.songs.map((raw, j) => song(raw, j + 1));
    const known = songs.filter((x) => x.sec !== null);
    return {
      name: s.name || (s.encore ? 'Encore' : `Set ${doc.sets.slice(0, i + 1).filter((x) => !x.encore).length}`),
      encore: s.encore === true,
      breakMin: s.break || 0,
      songs,
      sec: known.reduce((a, x) => a + x.sec, 0),
      partial: known.length < songs.length,
    };
  });
  const pages = [];
  for (const set of sets) {
    if (!set.encore || !pages.length) pages.push({ sets: [set] });
    else pages[pages.length - 1].sets.push(set);
  }
  pages.forEach((p, i) => {
    const first = p.sets[0];
    p.index = i + 1;
    p.name = first.name;
    p.sec = p.sets.reduce((a, s) => a + s.sec, 0);
    p.partial = p.sets.some((s) => s.partial);
    p.songs = p.sets.flatMap((s) => s.songs);
    p.breakMin = p.sets[p.sets.length - 1].breakMin;
    p.last = i === pages.length - 1;
  });
  const sec = sets.reduce((a, s) => a + s.sec, 0);
  // A break after the final set is not part of the show.
  const breakMin = sets.slice(0, -1).reduce((a, s) => a + s.breakMin, 0);
  const songs = sets.reduce((a, s) => a + s.songs.length, 0);
  const bpmCount = sets.reduce((a, s) => a + s.songs.filter((x) => x.bpm).length, 0);
  return {
    sets,
    pages,
    songs,
    bpmCount,
    sec,
    partial: sets.some((s) => s.partial),
    breakMin,
    showSec: sec + breakMin * 60,
  };
}
