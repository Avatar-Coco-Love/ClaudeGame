// S-116a (D-482, D-486): the home-banking gate. surgebot's mine route with Radiance at level 5 against level 0, same seeds:
// banked worth a minute (ORE_WORTH), the build as `--build` (default mid). Ore broken in the Nexus's light banks itself, so
// level 5 saves the short hauls; the bound keeps the haul the game. haulrun can't see it: it times one trip.
// Gate (smoke, 12 seeds × 12 min, mid): each mode's level 5 ÷ level 0 ≤ 1.3 and > 1 (it must do something), Surge's ratio ÷
// Drift's in 0.9–1.1. The start build is a printed line, never judged: level 5 costs 113 ▲, no start build has it.
// Usage: node tools/homerun.mjs [--seeds=12] [--minutes=12] [--build=mid] [--levels=5] [--start] [--v]
import { runBot } from './surgebot.mjs';
import { ORE_WORTH } from '../src/config.js';

const arg = (k, d) => { const a = process.argv.find(x => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const SEEDS = Number(arg('seeds', 12)), MINUTES = Number(arg('minutes', 12)), V = process.argv.includes('--v');
const CAP = 1.3, BAND = [0.9, 1.1], TOP = 5;
const worth = b => Object.entries(ORE_WORTH).reduce((a, [k, v]) => a + (b[k] || 0) * v, 0);

/** Banked worth a minute, one seed. */
function rate(seed, build, mode, level) {
  let g = null;
  const r = runBot({ seed, route: 'mine', whole: true, build, mode, minutes: MINUTES, anomaly: 'off', setup: q => { g = q; q.nexusLevels.radiance = level; } });
  return worth(g.bank) / Math.max(r.minutes, 1e-9);
}
const mean = (build, mode, level) => { let s = 0; for (let k = 1; k <= SEEDS; k++) { const v = rate(k * 7919, build, mode, level); if (V) console.log(build, mode, level, k * 7919, v.toFixed(2)); s += v; } return s / SEEDS; };

/** One line per level: { drift, surge } ratios over level 0. */
function lines(build, levels, tag) {
  const base = { drift: mean(build, 'drift', 0), surge: mean(build, 'surge', 0) };
  return levels.map(L => {
    const at = { drift: mean(build, 'drift', L), surge: mean(build, 'surge', L) }, q = { drift: at.drift / base.drift, surge: at.surge / base.surge };
    console.log(`${tag}${build} Radiance ${L}: worth/min Drift ${base.drift.toFixed(1)} → ${at.drift.toFixed(1)} (× ${q.drift.toFixed(3)}), Surge ${base.surge.toFixed(1)} → ${at.surge.toFixed(1)} (× ${q.surge.toFixed(3)}), Surge ÷ Drift ${(q.surge / q.drift).toFixed(3)}`);
    return q;
  });
}

const build = arg('build', 'mid'), levels = arg('levels', String(TOP)).split(',').map(Number), qs = lines(build, levels, ''), q = qs[levels.indexOf(TOP)];
if (process.argv.includes('--start')) lines('start', levels, 'info: ');
const even = q && q.surge / q.drift, ok = q && ['drift', 'surge'].every(m => q[m] > 1 && q[m] <= CAP) && even >= BAND[0] && even <= BAND[1];
console.log(`gate: home ${!q || build !== 'mid' || SEEDS < 8 ? 'no verdict (needs the mid build, level 5, ≥ 8 seeds)' : ok ? 'PASS' : 'FAIL'} (S-116a, ${SEEDS} seeds × ${MINUTES} min, ≤ ${CAP}, ${BAND.join('–')})`);
