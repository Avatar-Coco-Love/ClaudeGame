// S-88c (M22, D-280 / D-281 / D-285): the Geode gate. Per seed and mode, a core with the build (`--build`, default mid as
// surgebot) gets 3 Geodes before the clock, two in the Veil and one in the Deep, each in the nearest one-cell alcove dug into
// ROCK off open floor (one open side, ≥ SLOTS cells it can grow into) ≥ 20 cells from the Nexus. It mines as surgebot's mine
// route (nearest ore by path, bank when full; runBot route 'hook'); its paths never dig a Geode's neighbours
// (`g.keepCells`). When a Geode holds ≥ DETOUR_N grown cells it detours: stand on the Geode's cell (a side cell) or the open
// cell beside it (a diagonal, B-138), settle on the centre, beam each grown cell (never the re-crusted ROCK), mine on.
// Hunters, Glitches and weather on, as a real run (Anomalies and gel off: no other detours).
// Prints per mode: Geode worth / min (mined grown cells × the ore's mean worth, ORE_WORTH), its share of all banked worth,
// pay back (minutes until a Geode's grown worth, mined or not, reaches GEODE_COST at ORE_WORTH: the detour rule doesn't
// set it; a Geode that never gets there counts as never), deaths on Geode detours, slots lost (ROCK neighbours broken).
// Gate (smoke, 32 seeds × 20 min): Drift / Surge Geode worth / min in 0.8–1.25 with its 90 % interval meeting the band
// (huntstat.bandInterval over seeds), Geode share ≤ 20 % of banked worth and median pay back ≤ 15 min in both modes.
// S-117b (D-488, D-492) `--powered`: the same seeds twice, off as above (its lines and gate unchanged), then with a lit road node beside each
// Geode from minute 0. Second gate: the whole bank ≤ 1.15 × the unpowered one, Geode share ≤ 25 %, band and pay back as above.
// Usage: node tools/geoderun.mjs [--powered] [--seeds=32] [--minutes=20] [--build=mid] [--v]
import { runBot } from './surgebot.mjs';
import { CELL, T, ORE_WORTH, GEODE_COST, GEODE_RATE } from '../src/config.js';
import { makeGeode, geodeRefusal, rockNbrs, growS } from '../src/geode.js';
import { GEODE_POWER } from '../src/config-2.js';
import { roadGraph } from '../src/road.js';
import { bandInterval, BAND_DRAWS } from './huntstat.mjs';

const arg = (k, d) => { const a = process.argv.find(x => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const SEEDS = Number(arg('seeds', 32)), MINUTES = Number(arg('minutes', 20)), BUILD = arg('build', 'mid'), V = process.argv.includes('--v');
const CENTRE_PX = 4, DETOUR_N = 4, SLOTS = 4, AWAY = 20, SKIP_S = 60, PLACED = [1, 1, 2]; // two in the Veil (Crystal), one in the Deep (Prism)
const ORE = new Set([T.CRYSTAL, T.PRISM, T.LUMEN]);
const COST = Object.entries(GEODE_COST).reduce((a, [k, v]) => a + v * ORE_WORTH[k], 0); // 40 worth
const worth = kind => growS(kind) * GEODE_RATE / 60; // a grown cell's mean worth (Crystal 2, Prism 4.5)
const bankWorth = b => Object.entries(ORE_WORTH).reduce((a, [k, v]) => a + (b[k] || 0) * v, 0);

/** A lit road node beside each Geode for the whole run. The bot lays no Beacon and this road watches no cell, so it is never rebuilt. */
function powerGeodes(g) {
  const R = roadGraph(g);
  R.lit = g.geodes.map(s => ({ i: s.i, x: s.x + CELL, y: s.y })); R.watch = new Set();
}

/** The first PLACED alcoves (nearest the Nexus first), dug one cell into ROCK off open floor as a player carves one: a ROCK
 *  cell in the Veil / Deep, ≥ AWAY cells out, with one open side, opened as if mined and kept if the Geode there has
 *  ≥ SLOTS cells it can grow into (generated dead ends are mostly DENSE- or ore-walled: 0 slots). */
export function placeGeodes(g) {
  const w = g.world, W = w.w, open = (x, y) => w.inBounds(x, y) && w.cells[y * W + x] === T.EMPTY, list = [];
  for (let i = 0; i < W * w.h; i++) {
    const x = i % W, y = (i / W) | 0, d = Math.hypot((x + 0.5) * CELL - g.nexus.x, (y + 0.5) * CELL - g.nexus.y) / CELL;
    if (w.cells[i] !== T.ROCK || d < AWAY || w.ring(x, y) < 1) continue;
    if ([[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => open(x + a, y + b)).length !== 1) continue;
    list.push([d, i]);
  }
  list.sort((a, b) => a[0] - b[0]);
  for (const ring of PLACED) for (const [, i] of list) {
    if (w.ring(i % W, (i / W) | 0) !== ring) continue;
    if (geodeRefusal(g, i % W, (i / W) | 0)) continue;
    w.cells[i] = T.EMPTY; w.broken[i] = 1;
    const s = makeGeode(w, i);
    if (rockNbrs(w, s).length >= SLOTS) { g.geodes.push(s); break; }
    w.cells[i] = T.ROCK; w.broken[i] = 0;
  }
}

/** Where the core beams grown cell c from: the Geode's cell for a side neighbour, else the open cell beside both. */
const standCell = (w, i, c) => { const dx = c % w.w - i % w.w, dy = Math.floor(c / w.w) - Math.floor(i / w.w);
  return !dx || !dy ? i : w.cells[i + dx] === T.EMPTY ? i + dx : i + dy * w.w; };

/** One run: Geode worth mined, banked worth, pay back per Geode (min, Infinity = never), detour deaths, slots lost. */
export function geodeRun(seed, mode, build = BUILD, minutes = MINUTES, powered = false) {
  let game = null, cur = null, b0 = 0, inDetour = false, payT = [], seen = [];
  const st = { detourDeaths: 0, detours: 0, lost: 0 }, bad = new Set(), skipUntil = new Map(), near = new Set();
  const setup = g => {
    game = g; placeGeodes(g); if (powered) powerGeodes(g); b0 = bankWorth(g.bank);
    for (const s of g.geodes) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) near.add(s.i + dy * g.world.w + dx);
    g.keepCells = new Set([...near].filter(c => !g.geodes.some(s => s.i === c))); // paths go round a Geode's slots, never through
    // D-511: no shot at a foe behind a Geode's own rock: it would only break the slot, never reach the foe
    const w = g.world;
    g.spare = e => { const p = g.player, dx = e.x - p.x, dy = e.y - p.y, d = Math.hypot(dx, dy) || 1, h = w.raycast(p.x, p.y, dx / d, dy / d, d); return !!h && g.keepCells.has(h.y * w.w + h.x); };
    payT = g.geodes.map(() => Infinity); seen = g.geodes.map(() => 0);
    // a Geode's neighbour broken for good (a grown one re-crusts first: geode.js's listener runs before this one)
    g.world.listeners.push((x, y) => { const c = y * g.world.w + x; if (near.has(c) && !g.geodes.some(s => s.i === c) && g.world.cells[c] === T.EMPTY) st.lost++; });
    const die = g.destabilize.bind(g); g.destabilize = () => { if (inDetour) st.detourDeaths++; die(); };
  };
  let clock = 0;
  const onTick = (g, dt) => {
    clock += dt;
    g.geodes.forEach((s, k) => { if (s.n !== seen[k]) { seen[k] = s.n; if (payT[k] === Infinity && s.n * worth(s.kind) >= COST) payT[k] = clock / 60; } });
  };
  const brain = api => {
    const g = api.g, p = g.player, w = g.world, t = api.now(), here = api.cellOf(p.x, p.y);
    if (api.full()) { if (api.bankRun() === 'skip') api.tick(p); return; }
    if (!cur) {
      let bd = Infinity;
      for (const s of g.geodes) { const d = Math.hypot(s.x - p.x, s.y - p.y);
        if (s.grown.length >= DETOUR_N && t >= (skipUntil.get(s.i) || 0) && d < bd) { bd = d; cur = s; } }
      if (cur) st.detours++;
    }
    inDetour = !!cur;
    if (cur) {
      const s = cur;
      if (!s.grown.length) { cur = null; inDetour = false; for (let k = 0; k < 40; k++) api.tick(s); return; } // let the Attractor pull
      const c = s.grown.reduce((a, q) => Math.hypot(api.cx(q) - p.x, api.cy(q) - p.y) < Math.hypot(api.cx(a) - p.x, api.cy(a) - p.y) ? q : a);
      const at = standCell(w, s.i, c); // a side cell from the Geode's own cell; a diagonal from the open cell beside it (B-138)
      if (here === at) { // settle on the cell's centre first, so the beam crosses no other neighbour
        const m = { x: api.cx(at), y: api.cy(at) }; api.tick(m, Math.hypot(m.x - p.x, m.y - p.y) < CENTRE_PX ? { x: api.cx(c), y: api.cy(c) } : null); return;
      }
      api.setGoal(`geode${s.i}:${at}`, j => j === at);
      if (api.drive() === 'skip') { skipUntil.set(s.i, t + SKIP_S); cur = null; api.setGoal('', null); }
      return;
    }
    api.setGoal('ore', i => ORE.has(w.cells[i]) && !bad.has(i) && !near.has(i));
    const r = api.drive();
    if (r === 'skip') { const e = api.end(); if (e >= 0) bad.add(e); api.setGoal('', null); api.tick(p); }
    else if (r === 'arrived') { for (let k = 0; k < 50; k++) api.tick(p); api.setGoal('', null); }
  };
  const r = runBot({ seed, route: 'hook', build, mode, minutes, anomaly: 'off', setup, onTick, brain });
  const gs = game.geodes, w = game.world;
  return { seed, mode, placed: gs.length, rings: gs.map(s => w.ring(s.i % w.w, (s.i / w.w) | 0)).join(''),
    geode: gs.reduce((a, s) => a + (s.n - s.grown.length) * worth(s.kind), 0), grownW: gs.reduce((a, s) => a + s.n * worth(s.kind), 0),
    banked: bankWorth(game.bank) - b0, pay: payT,
    ...st, deaths: r.deaths, stuck: r.stuck, minutes: r.minutes };
}

const sum = (a, f) => a.reduce((x, y) => x + f(y), 0);
const med = v => { const s = [...v].sort((a, b) => a - b); return s.length ? s[Math.floor((s.length - 1) / 2)] : Infinity; };
const mins = v => (Number.isFinite(v) ? v.toFixed(1) : 'never');
if (process.argv[1].endsWith("geoderun.mjs")) main();
function main() {
const off = report(false);
if (!process.argv.includes('--powered')) return;
const on = report(true), gain = m => sum(on[m], r => r.banked) / Math.max(1e-9, sum(off[m], r => r.banked)), ok = ['drift', 'surge'].every(m => gain(m) <= 1.15);
console.log(`powered bank: × ${gain('drift').toFixed(3)} drift, × ${gain('surge').toFixed(3)} surge of the unpowered one (≤ 1.15) ${ok ? 'ok' : 'FAIL'}`);
console.log(`gate: powered geode ${SEEDS < 8 ? `no verdict (${SEEDS} seeds < 8)` : ok && on.pass ? 'PASS' : 'FAIL'} (S-117b, ${SEEDS} seeds × ${MINUTES} min, GEODE_POWER ${GEODE_POWER})`);
}
/** Every seed in both modes, powered or not: its lines printed; the rows, and whether the band, the share and the pay back hold. */
function report(powered) {
const rows = { drift: [], surge: [] }, tag = powered ? `powered ${BUILD}` : BUILD, cap = powered ? 0.25 : 0.2;
for (let k = 1; k <= SEEDS; k++) for (const m of ['drift', 'surge']) { const r = geodeRun(k * 7919, m, BUILD, MINUTES, powered); rows[m].push(r); if (V) console.log(JSON.stringify(r)); }
const rate = m => sum(rows[m], r => r.geode) / sum(rows[m], r => r.minutes), share = m => sum(rows[m], r => r.geode) / Math.max(1e-9, sum(rows[m], r => r.banked));
const pay = m => rows[m].flatMap(r => r.pay);
for (const m of ['drift', 'surge']) {
  const R = rows[m], P = pay(m), never = P.filter(v => !Number.isFinite(v)).length;
  console.log(`${tag} ${m}: Geode worth/min ${rate(m).toFixed(2)} (grown ${(sum(R, r => r.grownW) / sum(R, r => r.minutes)).toFixed(2)}), banked worth/min ${(sum(R, r => r.banked) / sum(R, r => r.minutes)).toFixed(2)}, ` +
    `share ${(100 * share(m)).toFixed(1)} %, pay back median ${mins(med(P))} min (never ${never} of ${P.length}), Geodes placed ${sum(R, r => r.placed)} (Deep ${sum(R, r => (r.rings.match(/2/g) || []).length)}), ` +
    `detours ${sum(R, r => r.detours)}, deaths ${sum(R, r => r.deaths)} (on detours ${sum(R, r => r.detourDeaths)}), slots lost ${sum(R, r => r.lost)}, stuck ${sum(R, r => r.stuck)}`);
}
const q = rate('drift') / Math.max(1e-9, rate('surge')), band = q >= 0.8 && q <= 1.25;
// bandInterval pools (off / on − 1) a mode over resampled seeds; with on = 1 a seed, that is Σ worth / n, so its ratio is Drift / Surge.
const bi = bandInterval(rows.drift.map((r, i) => ({ drift: { on: 1, off: 1 + r.geode }, surge: { on: 1, off: 1 + rows.surge[i].geode } })));
const shareOk = ['drift', 'surge'].every(m => share(m) <= cap), payOk = ['drift', 'surge'].every(m => med(pay(m)) <= 15);
const iv = Number.isFinite(bi.lo) ? `${bi.lo.toFixed(2)}–${Number.isFinite(bi.hi) ? bi.hi.toFixed(2) : '∞'}, ${(100 * bi.inBand).toFixed(1)} % of ${BAND_DRAWS} draws in band, ${bi.overlaps ? 'meets' : 'misses'} it` : 'n/a';
console.log(`${tag} band: Drift / Surge Geode worth/min ${q.toFixed(3)} [90 % interval ${iv}] (0.8–1.25) ${band && bi.overlaps ? 'ok' : 'FAIL'}; ` +
  `share ≤ ${100 * cap} % (drift ${(100 * share('drift')).toFixed(1)} %, surge ${(100 * share('surge')).toFixed(1)} %) ${shareOk ? 'ok' : 'FAIL'}; ` +
  `pay back ≤ 15 min (drift ${mins(med(pay('drift')))}, surge ${mins(med(pay('surge')))}) ${payOk ? 'ok' : 'FAIL'}`);
const pass = band && bi.overlaps && shareOk && payOk;
if (!powered) console.log(`gate: geode ${SEEDS < 8 ? `no verdict (${SEEDS} seeds < 8)` : pass ? 'PASS' : 'FAIL'} (S-88c, ${SEEDS} seeds × ${MINUTES} min, GEODE_RATE ${GEODE_RATE})`);
return { ...rows, pass };
}
