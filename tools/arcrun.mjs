// S-126 (D-537, D-538): what Arc is worth. The surgebot's mine route in the Deep (ring 2 ore only), no weather, stars or hunters, Drift:
// ◆-worth a minute (ORE_WORTH) with Focus, with Arc as bought, and with Arc's Jumps and Power at each level.
// PASS (mid build, ≥ 24 seeds): Arc as bought ≥ ARC_BASE_MIN × Focus, fully upgraded inside ARC_BAND × Focus.
// Usage: node tools/arcrun.mjs [--seeds=24] [--from=1] [--minutes=10] [--build=mid | start,mid,max] [--mode=drift] [--all] (--all: every row of levels; else base and full)
import { runBot } from './surgebot.mjs';
import { ORE_KIND } from '../src/config.js';
import { ARC_BASE_MIN, ARC_BAND } from '../src/config-2.js';

const arg = (k, d) => { const a = process.argv.find(x => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const SEEDS = 24, DEEP = 2, seeds = +arg('seeds', SEEDS), from = +arg('from', 1), minutes = +arg('minutes', 10), builds = arg('build', 'mid').split(','), mode = arg('mode', 'drift');
const ROWS = [['Focus', null], ['Arc', [0, 0]], ...(process.argv.includes('--all') ? [['Arc, Jumps 1', [1, 0]], ['Arc, Jumps 2', [2, 0]], ['Arc, Power 1', [0, 1]], ['Arc, Power 2', [0, 2]]] : []), ['Arc, all bought', [2, 2]]];

function worth(seed, build, lv) {
  let w = null;
  return runBot({ seed, build, mode, minutes, weather: 'off', anomaly: 'off', ore: i => w.rings[i] === DEEP && ORE_KIND[w.cells[i]] !== undefined,
    setup: g => { w = g.world; g.hunt.off = true; if (lv) { g.research.arc = true; g.beamMode = 'arc'; Object.assign(g.arcLevels, { jumps: lv[0], power: lv[1] }); } } }).worthMin;
}

let ok = null;
for (const build of builds) {
  const r = {};
  for (const [name, lv] of ROWS) {
    let sum = 0; for (let s = from; s < from + seeds; s++) sum += worth(s, build, lv);
    r[name] = sum / seeds;
    console.log(`${build} ${name}: ${r[name].toFixed(1)} ◆-worth a minute, ${(r[name] / r.Focus).toFixed(3)} × Focus`);
  }
  if (build === 'mid') { const b = r.Arc / r.Focus, f = r['Arc, all bought'] / r.Focus; ok = b >= ARC_BASE_MIN && f >= ARC_BAND[0] && f <= ARC_BAND[1]; }
}
console.log(`gate: arc ${ok === null || seeds < SEEDS || mode !== 'drift' ? `no verdict (needs the mid build in Drift, ≥ ${SEEDS} seeds)` : ok ? 'PASS' : 'FAIL'} (S-126, seeds ${from}…${from + seeds - 1} × ${minutes} min; as bought ≥ ${ARC_BASE_MIN.toFixed(2)}, all bought ${ARC_BAND.join('–')})`);
