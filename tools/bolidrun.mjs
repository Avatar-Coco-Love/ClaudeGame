// S-92c (M25, D-300 / D-311): the Bolide gate. Per seed and mode a mid-build core (runBot route 'hook', bolides on,
// Anomalies, gel, chords and seeps off; hunters, Glitches and weather on, as a real run) mines as surgebot's mine route.
// Once a bolide's 5×5 has been explored (or the core latched one in passing) it goes to the nearest, latches it, and plans
// a road home for the bolide: an A* over 2×2 blocks (a block's cost = crossing + digging its new cells), so every turn is
// a full 2×2 square (never a notched corner, Design 257) and open 2-wide paths cost nothing to reuse. Then it tows: the
// core digs the road's next blocks and leads AHEAD blocks ahead of the bolide (past the line); held HOLD_S with no progress (taut,
// or snagged short of it), it digs the rock the bolide presses on (what a player does). Held MISS_S with no progress (no drop key, Q-062) is a miss: the
// run ends there. Death unlatches; the bot goes back for it. Bolide time = from choosing a bolide to banking it (any
// retreat on the way included). Prints per mode: seen / banked / missed, holds, bolide worth / min (BOLIDE_PAY ×
// ORE_WORTH over bolide time), the mine route's worth / min (the rest of the bank over the rest of the time), the ratio.
// Gate (smoke, 32 seeds × 20 min): bolide ÷ mine worth / min in 0.8–1.5 in each mode (worth the trip, not a farm), and
// Surge ÷ Drift bolide worth / min in 0.8–1.25 with its 90 % interval meeting the band (huntstat.bandInterval over
// seeds), bolides banked in both modes. Tune order on a miss: BOLIDE_PAY, then BOLIDE_DRAG.
// Usage: node tools/bolidrun.mjs [--seeds=32] [--minutes=20] [--build=mid] [--lean=<key>] [--mix] [--v]
import { runBot } from './surgebot.mjs';
import { T, CELL, NEXUS_RADIUS, ORE_WORTH } from '../src/config.js';
import { BOLIDE_PAY, BOLIDE_R, BOLIDE_DRAG } from '../src/config-2.js';
import { bolideFootprint } from '../src/bolide.js';
import { bandInterval, BAND_DRAWS } from './huntstat.mjs';

const arg = (k, d) => { const a = process.argv.find(x => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const SEEDS = Number(arg('seeds', 32)), MINUTES = Number(arg('minutes', 20)), BUILD = arg('build', 'mid'), V = process.argv.includes('--v');
const LEAN = arg('lean', null); // S-100c: a LEANINGS key (leanrun), default plain
const MIX = process.argv.includes('--mix'); // S-100c: odd seeds at 160, even at 256 (leanrun), default the new-world size
const HOLD_S = 3, MISS_S = 60, AHEAD = 4, DIG_AHEAD = 6;
const ORE = new Set([T.CRYSTAL, T.PRISM, T.LUMEN]);
const WALL = new Set([T.BEDROCK, T.VAULT, T.CACHE, T.SPIRE, T.FACET, T.BOSS_PLATE, T.BOSS_CORE]); // as surgebot's
const worthOf = b => Object.entries(ORE_WORTH).reduce((a, [k, v]) => a + (b[k] || 0) * v, 0);
const PAY = Object.fromEntries(Object.entries(BOLIDE_PAY).map(([k, v]) => [k, worthOf(v)]));

/** The bolide's road home: A* over 2×2 blocks (top-left cell index), 4-neighbour. Entering a block costs crossing plus
 *  the dig time of its cells the last block did not hold; WALL cells never. Ends at a block whose centre is in the Nexus. */
export function roadHome(g, start) {
  const w = g.world, W = w.w, N = W * W, dps = g.stat('beam'), cross = CELL / g.stat('thrust');
  const cells = i => [i, i + 1, i + W, i + W + 1];
  const digT = j => { const t = w.cells[j]; return WALL.has(t) ? Infinity : t === T.EMPTY ? 0 : Math.max(0, w.hpAt(j % W, (j / W) | 0, t) - w.damage[j]) / dps; };
  const home = i => Math.hypot((i % W + 1) * CELL - g.nexus.x, (((i / W) | 0) + 1) * CELL - g.nexus.y) < NEXUS_RADIUS - CELL;
  const h = i => Math.max(0, Math.hypot((i % W + 1) * CELL - g.nexus.x, (((i / W) | 0) + 1) * CELL - g.nexus.y) - NEXUS_RADIUS) / CELL * cross;
  const dist = new Float64Array(N).fill(Infinity), prev = new Int32Array(N).fill(-1), heap = [];
  const push = (f, i) => { heap.push([f, i]); let k = heap.length - 1; while (k > 0) { const p = (k - 1) >> 1; if (heap[p][0] <= heap[k][0]) break; [heap[p], heap[k]] = [heap[k], heap[p]]; k = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let k = 0;
    for (;;) { const l = 2 * k + 1, r = l + 1; let m = k; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r;
      if (m === k) break; [heap[m], heap[k]] = [heap[k], heap[m]]; k = m; } } return top; };
  dist[start] = 0; push(h(start), start);
  while (heap.length) {
    const [f, i] = pop(), d = dist[i];
    if (f - h(i) > d + 1e-9) continue;
    if (home(i)) { const path = []; for (let k = i; k !== -1; k = prev[k]) path.push(k); return path.reverse(); }
    const x = i % W, y = (i / W) | 0, have = new Set(cells(i));
    for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
      if (nx < 1 || ny < 1 || nx > W - 3 || ny > W - 3) continue;
      const j = ny * W + nx; let c = cross;
      for (const q of cells(j)) if (!have.has(q)) c += digT(q);
      if (c < Infinity && d + c < dist[j]) { dist[j] = d + c; prev[j] = i; push(d + c + h(j), j); }
    }
  }
  return null;
}

/** One run: bolides seen / banked / missed, holds, bolide time and pay, banked worth. */
// S-105d1 `tour` (hallrun): { setup(g), over(g) }: any bolide not yet banked, seen or not; a held one does not end the run;
// stop once over(g). The game rides on the result.
export function bolideRun(seed, mode, build = BUILD, minutes = MINUTES, { lean = LEAN, size, tour = null } = {}) {
  let game = null, b0 = 0, cur = null, road = null, kb = 0, startT = 0, nowT = 0, progT = 0, holding = false, missed = 0;
  const st = { holds: 0, pay: 0, banked: 0, boT: 0 }, bad = new Set(), done = new Set();
  const setup = g => {
    game = g; b0 = worthOf(g.bank);
    const take = g.notify.bind(g);
    g.notify = ev => { if (ev === 'bolide' && cur) { st.pay += PAY[cur.key]; st.banked++; st.boT += nowT - startT; done.add(cur); cur = null; } take(ev); };
    if (tour) tour.setup(g);
  };
  const brain = api => {
    const g = api.g, p = g.player, w = g.world, W = w.w, t = api.now(), B = g.bolides;
    nowT = t;
    if (tour && tour.over(g)) return 'stop';
    if (B.latched >= 0 && cur !== B.sites[B.latched]) { // latched in passing (B-142: even on the way to another): tow that one
      if (!cur) startT = t;
      cur = B.sites[B.latched]; road = null;
    }
    if (!cur) {
      if (g.cargoRoom() < 2) { if (api.bankRun() === 'skip') api.tick(p); return; }
      let bd = Infinity;
      for (const s of B.sites) {
        if (!s.on || done.has(s) || (!tour && !bolideFootprint(s, W).some(c => w.explored[c]))) continue;
        const d = Math.hypot(s.b.x - p.x, s.b.y - p.y); if (d < bd) { bd = d; cur = s; }
      }
      if (cur) startT = t;
    }
    if (cur) {
      const s = cur, b = s.b, latched = B.latched >= 0 && B.sites[B.latched] === s;
      if (!latched) { // go to it (again, after a death): a touch latches
        road = null;
        api.setGoal(`bolide${B.sites.indexOf(s)}`, i => i === api.cellOf(b.x, b.y));
        if (api.drive() === 'skip') { api.setGoal('', null); api.tick({ x: b.x, y: b.y }); }
        return;
      }
      if (!road) { // plan from the block whose centre (a grid corner) is nearest the bolide
        road = roadHome(g, (Math.round(b.y / CELL) - 1) * W + Math.round(b.x / CELL) - 1);
        if (!road) { missed++; done.add(s); cur = null; return tour ? undefined : 'stop'; }
        kb = 0; progT = t; holding = false; api.setGoal('', null);
      }
      const ctr = k => ({ x: (road[k] % W + 1) * CELL, y: (((road[k] / W) | 0) + 1) * CELL });
      for (let k = kb + 1; k < Math.min(road.length, kb + 8); k++) // the bolide's progress: the nearest block ahead
        if (Math.hypot(ctr(k).x - b.x, ctr(k).y - b.y) < Math.hypot(ctr(kb).x - b.x, ctr(kb).y - b.y)) { kb = k; progT = t; holding = false; }
      if (t - progT > MISS_S) { missed++; st.boT += t - startT; done.add(s); cur = null; return tour ? undefined : 'stop'; } // held for good
      if (t - progT > HOLD_S) { // held (taut, or snagged short of it): dig the rock the bolide presses on
        const cx0 = Math.floor(b.x / CELL), cy0 = Math.floor(b.y / CELL), ux = (p.x - b.x), uy = (p.y - b.y), um = Math.hypot(ux, uy) || 1;
        let best = -1, bs = -Infinity;
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
          const x = cx0 + i, y = cy0 + j, c = y * W + x;
          if (!w.inBounds(x, y) || w.cells[c] === T.EMPTY || WALL.has(w.cells[c])) continue;
          const nx = Math.max(x * CELL, Math.min(b.x, (x + 1) * CELL)), ny = Math.max(y * CELL, Math.min(b.y, (y + 1) * CELL));
          if (Math.hypot(nx - b.x, ny - b.y) > BOLIDE_R * CELL + 4) continue;
          const sc = ((x + 0.5) * CELL - b.x) * ux / um + ((y + 0.5) * CELL - b.y) * uy / um;
          if (sc > bs) { bs = sc; best = c; }
        }
        if (best >= 0) { if (!holding) { holding = true; st.holds++; } api.tick({ x: p.x, y: p.y }, { x: api.cx(best), y: api.cy(best) }); return; }
      }
      // the road ahead: dig the first solid cell of the next blocks, else lead AHEAD blocks past the bolide (then home)
      for (let k = kb; k < Math.min(road.length, kb + DIG_AHEAD); k++) {
        const i0 = road[k];
        for (const c of [i0, i0 + 1, i0 + W, i0 + W + 1]) if (w.cells[c] !== T.EMPTY && !bad.has(c)) {
          const to = ctr(Math.max(kb, Math.min(k - 1, kb + AHEAD))), at = { x: api.cx(c), y: api.cy(c) };
          if (Math.hypot(at.x - p.x, at.y - p.y) > g.stat('range') * 0.9) { api.setGoal(`near${c}`, j => Math.hypot(api.cx(j) - at.x, api.cy(j) - at.y) < g.stat('range') * 0.7); if (api.drive() === 'skip') bad.add(c); return; }
          api.setGoal('', null); api.tick(to, at); return;
        }
      }
      api.setGoal('', null);
      api.tick(kb + AHEAD < road.length ? ctr(kb + AHEAD) : g.nexus);
      return;
    }
    api.setGoal('ore', i => ORE.has(w.cells[i]) && !bad.has(i));
    const r = api.drive();
    if (r === 'skip') { const e = api.end(); if (e >= 0) bad.add(e); api.setGoal('', null); api.tick(p); }
    else if (r === 'arrived') { for (let k = 0; k < 50; k++) api.tick(p); api.setGoal('', null); }
  };
  const r = runBot({ seed, route: 'hook', build, mode, minutes, anomaly: 'off', bolide: 'on', lean, size: size ?? (MIX ? (seed & 1 ? 160 : 256) : undefined), setup, brain });
  if (cur) st.boT += r.minutes * 60 - startT; // still on one at the clock: its time counts, no pay
  const W = game.world.w, sites = game.bolides.sites;
  return { seed, mode, seen: sites.filter(s => s.state === 1 || bolideFootprint(s, W).some(c => game.world.explored[c])).length,
    missed, ...st, boMin: st.boT / 60, worth: worthOf(game.bank) - b0, deaths: r.deaths, stuck: r.stuck, minutes: r.minutes, ...(tour ? { game } : {}) };
}

const sum = (a, f) => a.reduce((x, y) => x + f(y), 0);
if (process.argv[1].endsWith('bolidrun.mjs')) main();
function main() {
  const rows = { drift: [], surge: [] };
  for (let k = 1; k <= SEEDS; k++) for (const m of ['drift', 'surge']) { const r = bolideRun(k * 7919, m); rows[m].push(r); if (V) console.log(JSON.stringify(r)); }
  const rate = m => sum(rows[m], r => r.pay) / Math.max(1e-9, sum(rows[m], r => r.boMin));
  const mine = m => (sum(rows[m], r => r.worth) - sum(rows[m], r => r.pay)) / Math.max(1e-9, sum(rows[m], r => r.minutes - r.boMin));
  const vs = m => rate(m) / Math.max(1e-9, mine(m)), trip = ['drift', 'surge'].every(m => vs(m) >= 0.8 && vs(m) <= 1.5);
  for (const m of ['drift', 'surge']) {
    const R = rows[m];
    console.log(`${BUILD} ${m}: bolide worth/min ${rate(m).toFixed(2)}, mine worth/min ${mine(m).toFixed(2)}, bolide / mine ${vs(m).toFixed(3)} (0.8–1.5) ${vs(m) >= 0.8 && vs(m) <= 1.5 ? 'ok' : 'FAIL'}, ` +
      `seen ${sum(R, r => r.seen)} banked ${sum(R, r => r.banked)} missed ${sum(R, r => r.missed)}, holds ${sum(R, r => r.holds)}, bolide min ${sum(R, r => r.boMin).toFixed(1)}, deaths ${sum(R, r => r.deaths)}, stuck ${sum(R, r => r.stuck)}`);
  }
  const q = rate('surge') / Math.max(1e-9, rate('drift')), band = q >= 0.8 && q <= 1.25;
  // bandInterval pools (off / on − 1) a slot over resampled seeds: on = bolide minutes, off = minutes + pay gives worth / min;
  // Surge in its first slot, so the ratio printed is Surge ÷ Drift (as seeprun).
  const bi = bandInterval(rows.drift.map((r, i) => { const s = rows.surge[i];
    return { drift: { on: s.boMin, off: s.boMin + s.pay }, surge: { on: r.boMin, off: r.boMin + r.pay } }; }));
  const iv = Number.isFinite(bi.lo) ? `${bi.lo.toFixed(2)}–${Number.isFinite(bi.hi) ? bi.hi.toFixed(2) : '∞'}, ${(100 * bi.inBand).toFixed(1)} % of ${BAND_DRAWS} draws in band, ${bi.overlaps ? 'meets' : 'misses'} it` : 'n/a';
  const found = ['drift', 'surge'].every(m => sum(rows[m], r => r.banked) > 0);
  console.log(`${BUILD} band: Surge / Drift bolide worth/min ${q.toFixed(3)} [90 % interval ${iv}] (0.8–1.25) ${band && bi.overlaps ? 'ok' : 'FAIL'}; ` +
    `worth the trip in both modes ${trip ? 'ok' : 'FAIL'}; bolides banked in both modes ${found ? 'ok' : 'FAIL'}`);
  const pass = band && bi.overlaps && trip && found;
  console.log(`gate: bolide ${SEEDS < 8 ? `no verdict (${SEEDS} seeds < 8)` : pass ? 'PASS' : 'FAIL'} (S-92c, ${SEEDS} seeds × ${MINUTES} min, ` +
    `BOLIDE_PAY ${Object.entries(BOLIDE_PAY).map(([k, v]) => `${k} ${v.shard}◆+${v.prism}▲`).join(' / ')}, BOLIDE_DRAG ${BOLIDE_DRAG})`);
}
