// S-105a the Hallmark (M34, D-418 / D-419): a leaning world (not Plain) has one Hallmark: every site of its doubled family
// spent well (knots freed, chords resolved, seams cut clean, seeps woken, bolides banked). One spent badly (a knot shattered,
// a chord silenced, a seam snapped) loses it for that world for good. Counted from the sites on demand: no state, no save.
// Pays nothing; one rule in Drift and Surge. Sites in the save's skip list (D-023) do not count. A bolide's `on` turns false
// when banked, so every family is counted by `state` (a seep's: its wake, seep.js `woke`), never by `on`.
import { LEANINGS, HALL_FAMS, HALL_WORDS, HALL_DIM } from './config-2.js';
import { validLean } from './lean.js';

/** `null` in a Plain world, else `{ fam, done, of, lost }` (lost: how many of the family's sites were spent badly). */
export function hallmark(game) {
  const lean = validLean(game && game.lean); if (!lean) return null;
  const fam = LEANINGS[lean].family, [key, good, bad] = HALL_FAMS[fam], set = game[key], skip = game[fam + 'Skip'] || [];
  if (!set || !set.sites) return null;
  let done = 0, of = 0, lost = 0;
  set.sites.forEach((s, i) => {
    if (skip.includes(i)) return;
    const st = fam === 'seep' ? (s.woke ? 1 : 0) : s.state;
    of++; if (st === good) done++; else if (bad !== null && st === bad) lost++;
  });
  return { fam, done, of, lost };
}

/** 'made' / 'lost' / 'open' (null in a Plain world). A world with no site of its family left to count never shows made. */
const status = h => (!h ? null : h.lost ? 'lost' : h.of && h.done === h.of ? 'made' : 'open');

/** S-105c: true when this world is hallmarked now (ending.js writes it into the Ledger as `hall: true`). */
export const hallMade = game => status(hallmark(game)) === 'made';

/** The map legend's tail: "Hallmark 3 / 12", "Hallmark lost" or "Hallmarked ✓" ('' in a Plain world). */
export function hallText(game) {
  const h = hallmark(game), st = status(h);
  return !st ? '' : st === 'lost' ? 'Hallmark lost' : st === 'made' ? 'Hallmarked ✓' : `Hallmark ${h.done} / ${h.of}`;
}

const was = new WeakMap(); // game → its status at the last look: a reload starts from what it loaded, so it toasts nothing
/** main.js, once a frame: the toast for a Hallmark made or lost this frame, else ''. The first look at a world only notes
 *  its status; later looks count again only on a frame with events (every spend notifies: knot-*, chord, seam-*, bolide,
 *  seep-woke), so each world toasts made or lost at most once (status only moves open → made / lost). */
export function hallNote(game) {
  if (was.has(game) && !(game.events && game.events.length)) return '';
  const h = hallmark(game), st = status(h), before = was.has(game) ? was.get(game) : st;
  was.set(game, st);
  if (st === before || before !== 'open') return '';
  const [made, lost] = HALL_WORDS[h.fam];
  return st === 'made' ? `Hallmark: ${made}` : st === 'lost' && lost ? `Hallmark lost: ${lost}` : '';
}

/** S-105b: HALL_DIM when this world leans to `fam` (the map then draws that family's unseen live sites, dim, so the Hallmark is
 *  a route to plan), else 0 (seen sites only, as before: a Plain world's draw calls are unchanged). */
export function hallDim(g, fam) { const lean = validLean(g && g.lean); return lean && LEANINGS[lean].family === fam ? HALL_DIM : 0; }
