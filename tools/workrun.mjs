// S-118a2 (M45, D-487 / D-491): the old works' pay gate. Per seed, mode, build and ring: runBot route 'hook' with the works on
// (the other site families off; hunters, Glitches and weather on, as a real run). The core mines MINE_S, banks, then goes to
// the nearest work of that ring, lays the Beacons it misses and digs the rockfall, until it wakes.
// Cost, in worth (ORE_WORTH) = WAYS × the way out (find it, home for Beacons, back, home again) × the rate mined before, + the
// Beacons at their ▲. "Way out": from the bank to the first missing post, heal trips and deaths on the way in it. The work at the
// site (laying, the rockfall) is a printed line. A work's road afterwards is a bonus the gate leaves out.
// Gate (smoke, mid build, 12 seeds × both modes × both rings): every run wakes its work; pay ÷ cost 0.8–1.4 a ring; Surge ÷ Drift
// (pay ÷ cost, both rings pooled) 0.9–1.1. The start build is printed, never judged. Tune WORK_PAY on a miss.
// Usage: node tools/workrun.mjs [--seeds=12] [--builds=start,mid] [--v]
import { runBot } from './surgebot.mjs';
import { ORE_KIND, ORE_WORTH, BEACON_COST } from '../src/config.js';
import { WORK_PAY } from '../src/config-2.js';
import { tryPlace } from '../src/craft.js';

const arg = (k, d) => { const a = process.argv.find(x => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const SEEDS = Number(arg('seeds', 12)), BUILDS = arg('builds', 'start,mid').split(','), V = process.argv.includes('--v');
const MINE_S = 240, WAYS = 4, CAP_MIN = 20, TRIP = [0.8, 1.4], BAND = [0.9, 1.1];
const worthOf = b => Object.entries(ORE_WORTH).reduce((a, [k, v]) => a + (b[k] || 0) * v, 0);
const sum = (a, f) => a.reduce((x, y) => x + f(y), 0);

/** One run: { rate (worth a minute before), way, site (minutes), beacons, pay, woke, deaths }. */
export function workRun(seed, mode, build, key) {
  let g = null, home = false, phase = 'mine', rate = 0, t0 = 0, way = 0, site = 0, s = null, b0 = 0, pay = 0; const bad = new Set();
  const setup = q => { g = q; b0 = worthOf(q.bank); const spawn = g.spawnPickup.bind(g);
    g.spawnPickup = (x, y, kind, kept, ...r) => { if (s && kept && x === s.machine.x && y === s.machine.y) pay += ORE_WORTH[kind]; return spawn(x, y, kind, kept, ...r); }; };
  const brain = api => {
    const p = g.player, W = g.world.w, t = api.now();
    if (phase === 'mine') {
      if (t >= MINE_S) { rate = (worthOf(g.bank) + worthOf(g.cargo) - b0) / (t / 60); phase = 'bank'; api.setGoal('', null); }
      else if (home || g.cargoRoom() < 2) { if (api.bankRun() === 'skip') api.tick(p); home = g.cargoTotal() > 0; return; } // audit 419: all of it (the ring's edge already makes room)
      else {
        api.setGoal('ore', i => ORE_KIND[g.world.cells[i]] && !bad.has(i));
        const r = api.drive();
        if (r === 'skip') { const e = api.end(); if (e < 0) return 'stop'; bad.add(e); api.setGoal('', null); api.tick(p); }
        else if (r === 'arrived') { for (let k = 0; k < 50; k++) api.tick(p); api.setGoal('', null); }
        return;
      }
    }
    if (phase === 'bank') {
      if (g.cargoTotal() > 0) { if (api.bankRun() === 'skip') api.tick(p); return; }
      const d = q => Math.hypot(q.machine.x - p.x, q.machine.y - p.y);
      s = g.works.sites.filter(q => q.on && q.key === key).sort((a, b) => d(a) - d(b))[0];
      if (!s) return 'stop';
      phase = 'go'; t0 = t; g.craft.beacon = s.lay.length;
    }
    if (s.awake) { site = (t - t0) / 60 - way; phase = 'done'; return 'stop'; }
    const todo = s.lay.filter(n => !g.beacons.some(b => b.i === n.i)).map(n => n.i), fall = s.fall[1] !== undefined ? s.fall.filter((_, k) => k % 3 === 1) : [];
    if (todo.length) {
      api.setGoal('gap' + todo.length, i => todo.includes(i));
      const r = api.drive();
      if (r === 'arrived') {
        if (phase === 'go') { phase = 'site'; way = (t - t0) / 60; }
        const c = api.cellOf(p.x, p.y); Object.assign(p, { x: api.cx(c), y: api.cy(c), vx: 0, vy: 0 });
        g.craft.last = 'beacon'; if (tryPlace(g) !== 'placed' && V) console.log('not placed', seed, mode, key, g.placeResult); api.tick(p); api.setGoal('', null);
      } else if (r === 'skip') return 'stop';
      return;
    }
    const next = fall.find(c => g.world.cells[c] !== 0); // the rockfall on the light's line, cell by cell
    if (next === undefined) { api.tick(p); return; }
    api.setGoal('fall' + next, i => i === next);
    if (api.drive() === 'skip') return 'stop';
  };
  const r = runBot({ seed, route: 'hook', build, mode, minutes: CAP_MIN, anomaly: 'off', work: 'on', setup, brain });
  const beacons = s ? s.lay.length : 0, cost = WAYS * way * rate + beacons * BEACON_COST * ORE_WORTH.prism;
  return { seed, mode, build, key, rate, way, site, beacons, pay, cost, woke: phase === 'done', deaths: r.deaths };
}

if (process.argv[1].endsWith('workrun.mjs')) main();
function main() {
  let ok = SEEDS >= 8 && BUILDS.includes('mid');
  for (const build of BUILDS) {
    const rows = [], judged = build === 'mid', tag = judged ? '' : 'info: ';
    for (const key of Object.keys(WORK_PAY)) for (const mode of ['drift', 'surge']) for (let k = 1; k <= SEEDS; k++) { const r = workRun(k * 7919, mode, build, key); if (V) console.log(JSON.stringify(r)); rows.push(r); }
    const per = R => sum(R, r => r.pay) / Math.max(1e-9, sum(R, r => r.cost)), mean = (R, f) => sum(R, r => r[f]) / R.length;
    for (const key of Object.keys(WORK_PAY)) {
      const R = rows.filter(r => r.key === key), v = per(R), fine = v >= TRIP[0] && v <= TRIP[1], all = R.every(r => r.woke && r.pay === worthOf(WORK_PAY[key]));
      if (judged) ok = ok && fine && all;
      console.log(`${tag}${build} ${key}: pay / cost ${v.toFixed(3)} (${TRIP.join('–')})${judged ? (fine ? ' ok' : ' FAIL') : ''}, way out ${mean(R, 'way').toFixed(2)} min, at the site ${mean(R, 'site').toFixed(2)} min, ` +
        `mined before ${mean(R, 'rate').toFixed(1)} worth/min, cost ${mean(R, 'cost').toFixed(1)}, pay ${mean(R, 'pay').toFixed(1)}, woke ${R.filter(r => r.woke).length}/${R.length}, deaths ${sum(R, r => r.deaths)}`);
    }
    const q = per(rows.filter(r => r.mode === 'surge')) / per(rows.filter(r => r.mode === 'drift')), even = q >= BAND[0] && q <= BAND[1];
    if (judged) ok = ok && even;
    console.log(`${tag}${build} band: Surge / Drift pay / cost ${q.toFixed(3)} (${BAND.join('–')})${judged ? (even ? ' ok' : ' FAIL') : ''}`);
  }
  console.log(`gate: works ${SEEDS < 8 || !BUILDS.includes('mid') ? 'no verdict (needs the mid build, ≥ 8 seeds)' : ok ? 'PASS' : 'FAIL'} (S-118a2, ${SEEDS} seeds × 2 modes × 2 rings)`);
}
