// S-113a / S-113c (D-469, D-470, D-501): the reward gate. surgebot's mine route at the start build (every row 0) is a greedy miner:
// it banks when full, and at the Nexus it buys every Core Matrix row it can (lowest level first; a row short only of ▲ by refract,
// unless --refract=off, which is the pre-S-113a game).
// Pace: per seed × mode, the longest gap between two upgrades in the first 15 game-minutes (the open gap after the last one counts)
// and when the last ◆-only row (level 0–1) was bought. PASS a mode: ≥ PACE_SHARE of the seeds ≤ PACE_GAP_MAX_S, the median ≤
// PACE_GAP_MED_S, no opening before PACE_OPEN_MIN_S (it must not become instant).
// Promise (D-503): the same miner on PROMISE_SEEDS seeds for 45 min, moving out as its build grows (every row at 2: the Veil's ore and
// past; at 4: the Deep's). PASS: upgrades besides Integrity, Drift ÷ Surge, inside PACE_BAND at 15 and at 45 min.
// Refract (S-113a, pooled in D-517): on the first OLD_SEEDS seeds, fewer than half as many wait over PACE_GAP_MAX_S as in the game without it.
// A miss is a price or a pay to fix, never the bound.
// Usage: node tools/pacerun.mjs [--seeds=48] [--from=1] [--promise=16] [--modes=drift,surge] [--refract=on|off] [--v]   ·   import { paceRun }
import { runBot } from './surgebot.mjs';
import { UPGRADES, ORE_KIND } from '../src/config.js';
import { canRefract } from '../src/prismwall.js';
import { PACE_GAP_MAX_S, PACE_SHARE, PACE_GAP_MED_S, PACE_OPEN_MIN_S, PACE_BAND } from '../src/config-2.js';

const MINUTES = 15, FAR_MINUTES = 45, SEEDS = 48, PROMISE_SEEDS = 16, OLD_SEEDS = 16;

/** One run: { seed, mode, gap (s), at (s, where the gap starts), opening (s, the last ◆-only row; null: not all bought), upgrades,
 *  early / late (upgrades besides Integrity at MINUTES and at the end) }. `out`: move out a ring as the build grows. */
export function paceRun(seed, mode, { minutes = MINUTES, refract = true, out = false } = {}) {
  let t = 0, last = 0, gap = 0, at = 0, opening = 0, n = 0, early = 0, late = 0, world = null, ring = 0;
  const shown = UPGRADES.filter(u => !(u.id === 'hull' && mode !== 'surge')); // Drift hides Integrity at 0
  const low = g => Math.min(...shown.map(u => g.upgrades[u.id]));
  const shop = g => {
    for (;;) {
      const can = shown.filter(u => g.upgrades[u.id] < u.max && (g.canAfford(u.id) || (refract && canRefract(g, u.id))));
      if (!can.length) return;
      const u = can.reduce((a, b) => g.upgrades[b.id] < g.upgrades[a.id] ? b : a); // the lowest level first: the cheapest price
      const lvl = g.upgrades[u.id];
      if (!g.buy(u.id, { refract })) return;
      if (t - last > gap) { gap = t - last; at = last; }
      last = t; n++; if (lvl < 2) opening = t;
      if (u.id !== 'hull') { late++; if (t <= MINUTES * 60) early++; }
      ring = low(g) >= 4 ? 2 : low(g) >= 2 ? 1 : 0;
    }
  };
  let open = false;
  runBot({ seed, mode, build: 'start', route: 'mine', minutes, setup: g => { world = g.world; },
    ore: out ? i => ORE_KIND[world.cells[i]] !== undefined && world.rings[i] >= ring : null,
    onTick: (g, dt) => { t += dt; if (g.inNexus()) shop(g); open = open || low(g) >= 2; } });
  const end = minutes * 60;
  if (end - last > gap) { gap = end - last; at = last; }
  return { seed, mode, gap, at, opening: open ? opening : null, upgrades: n, early, late };
}

function main() {
  const arg = (k, d) => { const a = process.argv.find(a => a.startsWith(`--${k}=`)); return a ? a.split('=')[1] : d; };
  // --from=N (D-521): seeds N … N + seeds − 1, a second and a third set to read a miss or a pass on (D-518); the smoke's set starts at 1.
  const from = +arg('from', 1), seeds = +arg('seeds', SEEDS), far = +arg('promise', PROMISE_SEEDS), modes = arg('modes', 'drift,surge').split(','), refract = arg('refract', 'on') !== 'off';
  const V = process.argv.includes('--v'), m = s => (s === null ? '—' : (s / 60).toFixed(1)), full = seeds >= SEEDS && far >= PROMISE_SEEDS && modes.length === 2;
  let ok = true; const old = []; // old: per mode, the first OLD_SEEDS seeds with a gap over the bound [with refract, without]
  for (const mode of modes) {
    const rows = [];
    for (let s = from; s < from + seeds; s++) {
      const r = paceRun(s, mode, { refract }); rows.push(r);
      if (V) console.log(`${mode} seed ${s}: longest gap ${m(r.gap)} min (from ${m(r.at)}) · ◆-only rows done ${m(r.opening)} min · ${r.upgrades} upgrades`);
    }
    if (!seeds) continue;
    const gaps = rows.map(r => r.gap).sort((a, b) => a - b), med = (gaps[(seeds - 1) >> 1] + gaps[seeds >> 1]) / 2, near = gaps.filter(x => x <= PACE_GAP_MAX_S).length;
    const opens = rows.map(r => r.opening).filter(x => x !== null), first = opens.length ? Math.min(...opens) : Infinity;
    const fine = near >= PACE_SHARE * seeds && med <= PACE_GAP_MED_S && first >= PACE_OPEN_MIN_S; ok = ok && fine;
    if (full && refract) old.push([rows.slice(0, OLD_SEEDS).filter(r => r.gap > PACE_GAP_MAX_S).length,
      Array.from({ length: OLD_SEEDS }, (_, k) => paceRun(from + k, mode, { refract: false }).gap).filter(x => x > PACE_GAP_MAX_S).length]);
    console.log(`${mode} pace: ${near}/${seeds} seeds with no gap over ${PACE_GAP_MAX_S} s (≥ ${Math.round(PACE_SHARE * 100)} %), median ${med.toFixed(0)} s (≤ ${PACE_GAP_MED_S}), worst ${gaps[seeds - 1].toFixed(0)} s, ` +
      `◆-only rows done at ${first.toFixed(0)} s the soonest (≥ ${PACE_OPEN_MIN_S}), ${opens.length}/${seeds} in ${MINUTES} min${fine ? ' ok' : ' FAIL'}`);
  }
  if (old.length) {
    const fine = old.every(([on, off]) => on * 2 < off); ok = ok && fine;
    console.log(`refract: seeds of ${OLD_SEEDS} with a gap over ${PACE_GAP_MAX_S} s, with refract / without: ${modes.map((m, k) => `${m} ${old[k].join(' / ')}`).join(', ')} (under half)${fine ? ' ok' : ' FAIL'}`);
  }
  if (far && modes.length === 2) {
    const sum = { drift: [0, 0], surge: [0, 0] };
    for (const mode of modes) for (let s = from; s < from + far; s++) { const r = paceRun(s, mode, { minutes: FAR_MINUTES, refract, out: true }); sum[mode][0] += r.early; sum[mode][1] += r.late;
      if (V) console.log(`${mode} seed ${s}: ${r.early} upgrades besides Integrity at ${MINUTES} min, ${r.late} at ${FAR_MINUTES}`); }
    const q = [0, 1].map(k => sum.drift[k] / sum.surge[k]), fine = q.every(x => x >= PACE_BAND[0] && x <= PACE_BAND[1]); ok = ok && fine;
    const say = k => `Drift ${(sum.drift[k] / far).toFixed(1)} / Surge ${(sum.surge[k] / far).toFixed(1)} = ${q[k].toFixed(3)}`;
    console.log(`promise: upgrades besides Integrity, ${far} seeds: ${MINUTES} min ${say(0)}, ${FAR_MINUTES} min ${say(1)} (${PACE_BAND.join('–')})${fine ? ' ok' : ' FAIL'}`);
  }
  console.log(`gate: pace ${!full ? `no verdict (needs both modes, ≥ ${SEEDS} + ${PROMISE_SEEDS} seeds)` : ok ? 'PASS' : 'FAIL'} (S-113c, ${seeds} seeds × ${MINUTES} min, ${far} × ${FAR_MINUTES} min, refract ${refract ? 'on' : 'off'})`);
}
if (import.meta.url === `file://${process.argv[1]}`) main();
