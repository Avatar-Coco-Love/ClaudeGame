// S-105d1 (M34, D-424): the Hallmark tour, report only (the gate is S-105d2). Per leaning and mode a mid-build core plays
// a world leaning that way (odd seeds at 160, even at 256) with only its doubled family on, and tours it: after a Nexus
// bank, the nearest unspent site of the family, any ring, seen or not (its place is fair: the map draws it dim, S-105b),
// spent by that family's own gate step (knotrun's ring cut, chordrun's strike, seeprun's carve to the wake, bolidrun's tow,
// seamrun's cut: each tool's `tour` option, no copies). A Relay pad in the Deep (knotrun's `ringStart`) when a site lies
// past the Veil; the core starts at the Nexus. Stops when no unspent site is left, or at --minutes (60).
// Prints per leaning and mode: spent / of (well, badly), worlds with every site spent, minutes to the last spend (median),
// and Surge ÷ Drift of those medians.
// Usage: node tools/hallrun.mjs [--lean=<key>] [--seeds=4] [--minutes=60] [--v]   (no --lean: every leaning, in parallel)
import { execFile } from 'child_process';
import { fileURLToPath } from 'url';
import { LEANINGS, HALL_FAMS } from '../src/config-2.js';
import { hallmark } from '../src/hallmark.js';
import { knotRun, ringStart } from './knotrun.mjs';
import { chordRun, BEAM } from './chordrun.mjs';
import { seepRun } from './seeprun.mjs';
import { bolideRun } from './bolidrun.mjs';
import { seamRun } from './seamrun.mjs';

const arg = (k, d) => { const a = process.argv.find(x => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const SEEDS = Number(arg('seeds', 4)), MINUTES = Number(arg('minutes', 60)), LEAN = arg('lean', null), V = process.argv.includes('--v');
export const PAD_RING = 2; // the Deep: past the Veil a bank trip to the Nexus is long, so the tour banks at a Relay there

/** One run's tour: `setup(g)` (the tool calls it last in its own setup) and `over(g)` (no unspent site left). Records
 *  the game clock of the last spend (well or badly) as `last`, and `spent` = done + lost. */
export function hallTour(fam) {
  const t = { clock: 0, last: NaN, spent: 0, pad: false };
  t.setup = g => {
    const sites = g[HALL_FAMS[fam][0]].sites.filter(s => s.on), p = g.player, at = { x: p.x, y: p.y };
    if (sites.some(s => g.world.ring(s.x, s.y) >= PAD_RING)) { // knotrun's pad, away from the family's sites; back to the Nexus
      ringStart(g, PAD_RING, sites); Object.assign(p, { x: at.x, y: at.y, vx: 0, vy: 0 }); t.pad = true;
    }
    const up = g.update.bind(g); g.update = (dt, input) => { t.clock += dt; return up(dt, input); };
    const note = g.notify.bind(g);
    g.notify = ev => { note(ev); const h = hallmark(g); if (h && h.done + h.lost > t.spent) { t.spent = h.done + h.lost; t.last = t.clock; } };
  };
  t.over = g => { const h = hallmark(g); return !h || h.done + h.lost >= h.of; };
  return t;
}

const RUN = { knot: (seed, mode, k, o) => knotRun(seed, mode, o), seam: (seed, mode, k, o) => seamRun(seed, mode, o),
  chord: (seed, mode, k, o) => chordRun(seed, mode, BEAM[k % 4], 'mid', o.minutes, o), // chordrun's beam rule: seed k beams BEAM[k % 4]
  seep: (seed, mode, k, o) => seepRun(seed, mode, 'mid', o.minutes, o), bolide: (seed, mode, k, o) => bolideRun(seed, mode, 'mid', o.minutes, o) };

/** One leaning, seed k (1-based), one mode → { k, mode, size, done, lost, of, last (min, NaN if nothing spent), all, deaths }. */
export function hallRun(lean, k, mode, minutes = MINUTES) {
  const fam = LEANINGS[lean].family, tour = hallTour(fam), size = k % 2 ? 160 : 256;
  const r = RUN[fam](k * 7919, mode, k, { minutes, size, lean, tour, build: 'mid' }), h = hallmark(r.game);
  return { k, mode, size, done: h.done, lost: h.lost, of: h.of, last: t2m(tour.last), all: h.done + h.lost >= h.of, pad: tour.pad, deaths: r.deaths, stuck: r.stuck };
}
const t2m = s => s / 60;
const med = v => { const s = v.filter(Number.isFinite).sort((a, b) => a - b); return !s.length ? NaN : s.length % 2 ? s[s.length >> 1] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2; };
const f = (v, d = 1) => (Number.isFinite(v) ? v.toFixed(d) : '—');

if (process.argv[1] && process.argv[1].endsWith('hallrun.mjs')) main();
async function main() {
  if (!LEAN) { // every leaning, one child process each, in parallel
    const self = fileURLToPath(import.meta.url), extra = process.argv.slice(2).filter(a => !a.startsWith('--lean='));
    const outs = await Promise.all(Object.keys(LEANINGS).map(k => new Promise((res, rej) =>
      execFile(process.execPath, [self, `--lean=${k}`, ...extra], { encoding: 'utf8', maxBuffer: 1 << 24 }, (e, out) => (e ? rej(e) : res(out))))));
    process.stdout.write(outs.join(''));
    console.log(`hallrun: report only (S-105d1, ${SEEDS} seeds × ${MINUTES} min a leaning and mode; the gate is S-105d2)`);
    return;
  }
  if (!LEANINGS[LEAN]) { console.log(`hallrun: no leaning "${LEAN}" (${Object.keys(LEANINGS).join(', ')})`); process.exitCode = 1; return; }
  const rows = { drift: [], surge: [] };
  for (let k = 1; k <= SEEDS; k++) for (const m of ['drift', 'surge']) {
    const r = hallRun(LEAN, k, m); rows[m].push(r);
    if (V) console.log(JSON.stringify(r));
  }
  const sum = (R, key) => R.reduce((a, r) => a + r[key], 0), mins = m => med(rows[m].filter(r => r.all).map(r => r.last));
  for (const m of ['drift', 'surge']) {
    const R = rows[m];
    console.log(`${LEAN} (${LEANINGS[LEAN].family}) ${m}: spent ${sum(R, 'done') + sum(R, 'lost')} / ${sum(R, 'of')} (well ${sum(R, 'done')}, badly ${sum(R, 'lost')}), ` +
      `every site spent ${R.filter(r => r.all).length} / ${R.length} worlds, last spend med ${f(mins(m))} min (of those; all: ${f(med(R.map(r => r.last)))}), ` +
      `deaths ${sum(R, 'deaths')}, stuck ${sum(R, 'stuck')}`);
  }
  console.log(`${LEAN} Surge ÷ Drift (median minutes to the last spend): ${f(mins('surge') / mins('drift'), 3)}`);
}
