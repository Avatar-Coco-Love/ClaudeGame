// S-101a the Ledger (M30, D-377): every finished cycle is written down with its leaning (`records.cycles[n].lean`, a
// LEANINGS key or null = Plain). The rule lives here; ending.js writes the entry, the ending card reads its rows.
import { validLean, leanName } from './lean.js';
import { fmtTime } from './ending.js';
import { codeSeed } from './worldcode.js';

const okTime = t => Number.isFinite(t) && t >= 0;
const entries = records => Object.values((records && records.cycles) || {}).filter(e => e && typeof e === 'object');

/** B-057: a save's `records.cycles`, cleaned: entries whose `time` is not a finite number ≥ 0 are dropped, `lean` kept
 *  only through validLean (junk → null), `hall` only when it is `true` (S-105c), `seed` only
 *  when a World code can hold it (S-108a). Returns an object, or null when `c` is not one. */
export function cleanCycles(c) {
  if (!c || typeof c !== 'object' || Array.isArray(c)) return null;
  const out = {};
  for (const [k, e] of Object.entries(c)) if (e && typeof e === 'object' && !Array.isArray(e) && okTime(e.time)) {
    const { hall, seed, ...rest } = e; out[k] = { ...rest, lean: validLean(e.lean), ...(hall === true ? { hall: true } : {}), ...(codeSeed(seed) ? { seed } : {}) };
  }
  return out;
}

/** The finishes recorded with `lean` (null = Plain). */
export const leanFinishes = (records, lean) => entries(records).filter(e => okTime(e.time) && validLean(e.lean) === validLean(lean));

/** S-105c: true when a cycle leaning to `lean` (a LEANINGS key; Plain never) was hallmarked. */
export const leanHalled = (records, lean) => !!validLean(lean) && leanFinishes(records, lean).some(e => e.hall === true);

/** The least `time` over the cycles finished with `lean` (null = Plain), else null. */
export function leanBest(records, lean) {
  const f = leanFinishes(records, lean);
  return f.length ? Math.min(...f.map(e => e.time)) : null;
}

/** The ending card's Ledger rows: in a leaning world "Leaning" = its name and, from that leaning's second finish,
 *  "Best <name>" = its best time. Plain worlds: none. `row(k, v)` makes one row. */
export function ledgerRows(game, row) {
  const lean = validLean(game.lean);
  if (!lean) return '';
  const name = leanName(lean), best = leanFinishes(game.records, lean).length >= 2 ? leanBest(game.records, lean) : null;
  return row('Leaning', name) + (best !== null ? row(`Best ${name}`, fmtTime(best)) : '');
}

/** S-101d (D-383): the title's cycle line. In a leaning world the best is that leaning's own (none yet → "first <name>
 *  run"; no "to light every Spire" tail, to stay ≤ 2 lines); a Plain world keeps the overall line. '' before cycle 1. */
export function cycleLine(cyc, lean, records) {
  if (!(cyc >= 1)) return '';
  const name = leanName(validLean(lean)), all = records && records.best;
  const best = name ? leanBest(records, lean) : Number.isFinite(all) ? all : null;
  const tail = best === null ? (name ? ` · first ${name} run` : '') : ` · best ${fmtTime(best)}${name ? '' : ' to light every Spire'}`; // ≤ 2 lines at 320 Large
  return `Cycle ${cyc}${name ? ' · ' + name : ''}${tail}`;
}
