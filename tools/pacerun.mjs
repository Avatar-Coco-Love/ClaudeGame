// S-113a (D-469, D-470): the reward-cadence probe. surgebot's mine route at the start build (every row 0) is a greedy miner: it
// banks when full, and at the Nexus it buys every Core Matrix row it can (cheapest first; a row short only of ▲ by refract,
// unless --refract=off, which is the pre-S-113a game). It prints, per seed × mode, the longest gap between two upgrades in the
// first `minutes` game-minutes (the open gap after the last one counts) and when the last ◆-only row (level 0–1) was bought.
// Design 392 measured 6.5 to > 13.9 min without refract; the spec's bar is ≤ 3 min on every seed (S-113c makes it a gate).
// Usage: node tools/pacerun.mjs [--seeds=6] [--modes=drift,surge] [--minutes=15] [--refract=on|off]   ·   import { paceRun }
import { runBot } from './surgebot.mjs';
import { UPGRADES } from '../src/config.js';
import { canRefract } from '../src/prismwall.js';

/** One run: { seed, mode, gap (s), at (s, where the gap starts), opening (s, the last ◆-only row), upgrades }. */
export function paceRun(seed, mode, { minutes = 15, refract = true } = {}) {
  let t = 0, last = 0, gap = 0, at = 0, opening = 0, n = 0;
  const rows = g => UPGRADES.filter(u => !(u.id === 'hull' && mode !== 'surge') && g.upgrades[u.id] < u.max); // Drift hides Integrity at 0
  const shop = g => {
    for (;;) {
      const can = rows(g).filter(u => g.canAfford(u.id) || (refract && canRefract(g, u.id)));
      if (!can.length) return;
      const u = can.reduce((a, b) => g.upgrades[b.id] < g.upgrades[a.id] ? b : a); // the lowest level first: the cheapest price
      const lvl = g.upgrades[u.id];
      if (!g.buy(u.id, { refract })) return;
      if (t - last > gap) { gap = t - last; at = last; }
      last = t; n++; if (lvl < 2) opening = t;
    }
  };
  runBot({ seed, mode, build: 'start', route: 'mine', minutes, onTick: (g, dt) => { t += dt; if (g.inNexus()) shop(g); } });
  const end = minutes * 60;
  if (end - last > gap) { gap = end - last; at = last; }
  return { seed, mode, gap, at, opening, upgrades: n };
}

async function main() {
  const arg = (k, d) => { const a = process.argv.find(a => a.startsWith(`--${k}=`)); return a ? a.split('=')[1] : d; };
  const seeds = +arg('seeds', 6), modes = arg('modes', 'drift,surge').split(','), minutes = +arg('minutes', 15), refract = arg('refract', 'on') !== 'off';
  const m = s => (s / 60).toFixed(1);
  let worst = 0;
  for (const mode of modes) for (let s = 1; s <= seeds; s++) {
    const r = paceRun(s, mode, { minutes, refract }); worst = Math.max(worst, r.gap);
    console.log(`${mode} seed ${s}: longest gap ${m(r.gap)} min (from ${m(r.at)}) · ◆-only rows done ${m(r.opening)} min · ${r.upgrades} upgrades`);
  }
  console.log(`worst gap ${m(worst)} min (refract ${refract ? 'on' : 'off'})`);
}
if (import.meta.url === `file://${process.argv[1]}`) main();
