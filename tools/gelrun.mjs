// S-87d (M21, D-278): the Gel gate. Per seed and mode, a core with the build (`--build`, default mid as surgebot) starts at
// the Nexus and loops (runBot route 'hook'): fly to the nearest pocket holding beads or its Ripple, gather its beads
// (nearest first), take its Ripple, bank when full, wait at the Nexus when no pocket has anything. Surge: hold ~1.25 cells
// off the surfaced Ripple and beam it (the driver aims at the nearest foe); Drift: steer at the Ripple as it was 0.25 s ago
// (the rings are what a player sees). A Ripple not taken in CHASE_S of a visit is left for SKIP_S. Hunters, Glitches and
// weather on, as a real run (Anomalies off: no detours). Prints per mode: ▲ / min from gel (beads taken + RIPPLE_PRISMS a
// take), Ripple taken / pocket visits (an entry into a pocket while its Ripple is home), hull lost in gel, deaths (in gel),
// and the drag's price: a 6-cell-plus crossing of each pocket with gel vs the same cells open (drift, no foes).
// Gate (smoke, 32 seeds × 15 min): Drift / Surge ▲ / min in 0.8–1.25 with its 90 % interval meeting the band
// (huntstat.bandInterval over seeds), Ripple taken ≥ 50 % of visits each mode, deaths in gel: neither mode's > 2 × the
// other's (both ≤ 1: no verdict needed, noise). --build=start adds a report row (no gate).
// Usage: node tools/gelrun.mjs [--seeds=32] [--minutes=15] [--build=mid] [--start] [--v]
import { runBot } from './surgebot.mjs';
import { Game } from '../src/game.js';
import { CELL, RIPPLE_PRISMS, UPGRADES } from '../src/config.js';
import { gelAt, beadCount } from '../src/gel.js';
import { LEVELS } from './surgebot.mjs';
import { bandInterval, BAND_DRAWS } from './huntstat.mjs';

const arg = (k, d) => { const a = process.argv.find(x => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const SEEDS = Number(arg('seeds', 32)), MINUTES = Number(arg('minutes', 15)), BUILD = arg('build', 'mid');
const START = process.argv.includes('--start'), V = process.argv.includes('--v');
const CHASE_S = 40, SKIP_S = 90, LAG = 15, HOLD = 1.25 * CELL; // LAG frames = 0.25 s (Drift reads the rings)
const audio = new Proxy({}, { get: () => () => {} });
const bits = m => { let n = 0; for (; m; m &= m - 1) n++; return n; };

/** One run: returns ▲ from gel, Ripple takes / visits, hull lost and deaths in gel, deaths overall. */
export function gelRun(seed, mode, build = BUILD, minutes = MINUTES) {
  let game = null; const st = { beads: 0, takes: 0, visits: 0, hullGel: 0, deathsGel: 0 };
  const prev = [], hist = [], skipUntil = [], chase = [], took = [];
  let lastPocket = 0, hull = 0, target = -1, collect = null;
  const setup = g => {
    game = g; hull = g.player.integrity;
    g.gel.sites.forEach((s, i) => { prev[i] = bits(g.gel.beads[i][0]); hist[i] = []; skipUntil[i] = 0; chase[i] = null; });
    const die = g.destabilize.bind(g); g.destabilize = () => { if (gelAt(g.world, g.player.x, g.player.y)) st.deathsGel++; die(); };
  };
  const onTick = g => {
    const p = g.player, w = g.world, c = Math.floor(p.y / CELL) * w.w + Math.floor(p.x / CELL), id = w.gel[c];
    if (p.integrity < hull && id) st.hullGel += hull - p.integrity;
    hull = p.integrity;
    g.gel.sites.forEach((s, i) => {
      const n = bits(g.gel.beads[i][0]); if (n < prev[i]) st.beads += prev[i] - n; prev[i] = n; // a drop is a touch (a refill only adds)
      const rp = g.gel.ripples[i]; if (rp) { hist[i].push({ x: rp.x, y: rp.y }); if (hist[i].length > LAG + 1) hist[i].shift(); }
    });
    if (id && id !== lastPocket) { const rp = g.gel.ripples[id - 1]; if (rp && rp.state !== 'gone') st.visits++; }
    lastPocket = id;
  };
  const brain = api => {
    const g = api.g, p = g.player, w = g.world, t = api.now(), gel = g.gel;
    if (collect) { // after a take: sit by its ▲ pickups 2 s (the Attractor pulls them)
      if (t >= collect.until) collect = null; else { api.tick(collect); return; }
    }
    if (g.cargoRoom() < 2) { if (api.bankRun() === 'skip') api.tick(p); return; }
    const has = i => gel.sites[i].on && t >= skipUntil[i] && (beadCount(g, i) > 0 || (gel.ripples[i] && gel.ripples[i].state !== 'gone'));
    if (target < 0 || !has(target)) {
      if (target >= 0) chase[target] = null;
      target = -1; let bd = Infinity;
      gel.sites.forEach((s, i) => { const d = Math.hypot((s.x + 0.5) * CELL - p.x, (s.y + 0.5) * CELL - p.y); if (has(i) && d < bd) { bd = d; target = i; } });
      if (target < 0) { // nothing ripe: bank what is carried, then wait in the Nexus
        if (g.cargoTotal() > 0) { if (api.bankRun() === 'skip') api.tick(p); return; }
        api.setGoal('idle', api.inNexusCell); if (api.drive() !== 'moving') api.tick(p); return;
      }
    }
    const i = target, s = gel.sites[i], rp = gel.ripples[i], here = api.cellOf(p.x, p.y), inPocket = w.gel[here] === i + 1;
    if (rp && rp.kills + rp.tags > (took[i] || 0)) { took[i] = rp.kills + rp.tags; collect = { x: rp.x, y: rp.y, until: t + 2 }; chase[i] = null; api.tick(collect); return; }
    if (inPocket && rp && rp.state !== 'gone' && chase[i] === null) chase[i] = t;
    if (chase[i] !== null && t - chase[i] > CHASE_S) { skipUntil[i] = t + SKIP_S; chase[i] = null; target = -1; api.tick(p); return; }
    const surge = g.mode === 'surge', live = rp && rp.state !== 'gone';
    if (live && surge && rp.state === 'up' && rp.hp > 0) { // hold HOLD px off it on the line to the core; the driver beams it
      const d = Math.hypot(p.x - rp.x, p.y - rp.y) || 1; api.tick({ x: rp.x + (p.x - rp.x) / d * HOLD, y: rp.y + (p.y - rp.y) / d * HOLD }); return;
    }
    if (live && surge && (rp.state === 'tell' || rp.state === 'lunge')) { api.tick(p); return; }
    if (live && !surge && (rp.state === 'flee' || rp.state === 'up')) { // steer at where its rings showed it 0.25 s ago
      const at = hist[i][0] || rp, ac = api.cellOf(at.x, at.y);
      if (ac === here || !w.gel[ac]) { api.tick(at); return; }
      api.setGoal(`chase${ac}`, j => j === ac); if (api.drive() === 'skip') api.tick(at); return;
    }
    const spots = s.spots.filter((c, k) => gel.beads[i][0] & (1 << k));
    if (spots.length) { // the nearest bead first (by path)
      const set = new Set(spots); api.setGoal(`bead${i}:${gel.beads[i][0]}`, j => set.has(j));
      const r = api.drive(); if (r === 'arrived') api.tick({ x: api.cx(here), y: api.cy(here) }); else if (r === 'skip') { skipUntil[i] = t + SKIP_S; target = -1; }
      return;
    }
    if (live) { // no beads left: go to the Ripple (Surge: it lunges at ≤ RIPPLE_NEAR cells; Drift: it flees)
      const at = surge ? rp : (hist[i][0] || rp), ac = api.cellOf(at.x, at.y);
      if (ac === here) { api.tick(surge ? p : at); return; }
      api.setGoal(`rp${ac}`, j => j === ac); if (api.drive() === 'skip') { skipUntil[i] = t + SKIP_S; target = -1; }
      return;
    }
    target = -1; api.tick(p);
  };
  const r = runBot({ seed, route: 'hook', build, mode, minutes, anomaly: 'off', gel: 'on', setup, onTick, brain });
  const takes = game.gel.ripples.reduce((a, rp) => a + (rp ? rp.kills + rp.tags : 0), 0);
  return { seed, mode, ...st, takes, prisms: st.beads + RIPPLE_PRISMS * takes, deaths: r.deaths, stuck: r.stuck, minutes: r.minutes };
}

/** The drag's price: each pocket's longest gel route from its cell nearest the Nexus, flown at the build with gel and with
 *  the same cells open (w.gel cleared), drift, no foes. Returns [gel s, open s] summed over the pockets. */
export function crossing(seed, build = BUILD) {
  const fly = gelOn => {
    const g = new Game({ seed, mode: 'drift', audio }), w = g.world; let total = 0;
    for (const u of UPGRADES) g.upgrades[u.id] = LEVELS[build] ? (LEVELS[build][u.id] || 0) : u.max;
    g.hunt.off = true; g.spawnTimer = Infinity; g.weather.force = 'off';
    const routes = g.gel.sites.map((s, id) => {
      if (!s.on || !s.cells.length) return null;
      const start = s.cells.reduce((a, c) => { const d = q => Math.hypot((q % w.w + 0.5) * CELL - g.nexus.x, ((q / w.w | 0) + 0.5) * CELL - g.nexus.y); return d(c) < d(a) ? c : a; });
      const prev = new Map([[start, -1]]), q = [start];
      for (let k = 0; k < q.length; k++) { const c = q[k], x = c % w.w;
        for (const n of [x + 1 < w.w ? c + 1 : -1, x > 0 ? c - 1 : -1, c + w.w, c - w.w]) if (n >= 0 && w.gel[n] === id + 1 && !prev.has(n)) { prev.set(n, c); q.push(n); } }
      const path = []; for (let k = q[q.length - 1]; k !== -1; k = prev.get(k)) path.push(k);
      return path.reverse();
    });
    if (!gelOn) w.gel.fill(0);
    for (const path of routes) {
      if (!path || path.length < 6) continue;
      const p = g.player, ctr = c => ({ x: (c % w.w + 0.5) * CELL, y: ((c / w.w | 0) + 0.5) * CELL });
      Object.assign(p, ctr(path[0]), { vx: 0, vy: 0 }); g.gel.cling = 0;
      let k = 1, t = 0;
      while (k < path.length && t < 60) {
        const to = ctr(path[k]), d = Math.hypot(to.x - p.x, to.y - p.y);
        if (d < 6) { k++; continue; }
        g.update(1 / 60, { move: { x: (to.x - p.x) / d, y: (to.y - p.y) / d }, fire: false, aim: null }); g.events.length = 0; t += 1 / 60;
      }
      total += t;
    }
    return total;
  };
  return [fly(true), fly(false)];
}

const sum = (a, f) => a.reduce((x, y) => x + f(y), 0);
function report(build, gate) {
  const rows = { drift: [], surge: [] };
  for (let k = 1; k <= SEEDS; k++) for (const m of ['drift', 'surge']) { const r = gelRun(k * 7919, m, build); rows[m].push(r); if (V) console.log(JSON.stringify(r)); }
  const rate = m => sum(rows[m], r => r.prisms) / sum(rows[m], r => r.minutes);
  for (const m of ['drift', 'surge']) {
    const R = rows[m], v = sum(R, r => r.visits), tk = sum(R, r => r.takes);
    console.log(`${build} ${m}: ▲/min from gel ${rate(m).toFixed(2)} (beads ${sum(R, r => r.beads)}, Ripple ▲ ${RIPPLE_PRISMS * tk}), Ripple taken ${tk} / visits ${v} (${(100 * tk / Math.max(1, v)).toFixed(0)} %), ` +
      `hull lost in gel ${sum(R, r => r.hullGel).toFixed(0)}, deaths ${sum(R, r => r.deaths)} (in gel ${sum(R, r => r.deathsGel)}), stuck ${sum(R, r => r.stuck)}`);
  }
  const q = rate('drift') / Math.max(1e-9, rate('surge')), band = q >= 0.8 && q <= 1.25;
  // bandInterval pools (off / on − 1) a mode over resampled seeds; with on = 1 a seed, that is Σ ▲ / n, so its ratio is Drift / Surge.
  const bi = bandInterval(rows.drift.map((r, i) => ({ drift: { on: 1, off: 1 + r.prisms }, surge: { on: 1, off: 1 + rows.surge[i].prisms } })));
  const share = m => sum(rows[m], r => r.takes) / Math.max(1, sum(rows[m], r => r.visits)), takes = ['drift', 'surge'].every(m => share(m) >= 0.5);
  const dg = m => sum(rows[m], r => r.deathsGel), dd = dg('drift'), ds = dg('surge'), deaths = Math.max(dd, ds) <= 1 || (dd <= 2 * ds && ds <= 2 * dd);
  const iv = Number.isFinite(bi.lo) ? `${bi.lo.toFixed(2)}–${Number.isFinite(bi.hi) ? bi.hi.toFixed(2) : '∞'}, ${(100 * bi.inBand).toFixed(1)} % of ${BAND_DRAWS} draws in band, ${bi.overlaps ? 'meets' : 'misses'} it` : 'n/a';
  console.log(`${build} band: Drift / Surge ▲/min ${q.toFixed(3)} [90 % interval ${iv}] (0.8–1.25) ${band && bi.overlaps ? 'ok' : 'FAIL'}; ` +
    `Ripple taken ≥ 50 % of visits (drift ${(100 * share('drift')).toFixed(0)} %, surge ${(100 * share('surge')).toFixed(0)} %) ${takes ? 'ok' : 'FAIL'}; ` +
    `deaths in gel drift ${dd} / surge ${ds} (neither > 2 × the other) ${deaths ? 'ok' : 'FAIL'}`);
  return gate ? band && bi.overlaps && takes && deaths : null;
}

const pass = report(BUILD, true);
const cr = Array.from({ length: Math.min(SEEDS, 8) }, (_, k) => crossing((k + 1) * 7919)), cg = sum(cr, c => c[0]), co = sum(cr, c => c[1]);
console.log(`crossing (${cr.length} seeds, every pocket's longest route): with gel ${cg.toFixed(0)} s, open ${co.toFixed(0)} s, × ${(cg / Math.max(1e-9, co)).toFixed(2)} (the drag's price; report)`);
if (START) report('start', false);
console.log(`gate: gel ${SEEDS < 8 ? `no verdict (${SEEDS} seeds < 8)` : pass ? 'PASS' : 'FAIL'} (S-87d, ${SEEDS} seeds × ${MINUTES} min)`);
