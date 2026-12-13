// S-99c (M28, D-356 / D-362): the Knot gate. Per seed and mode a mid-build core (runBot route 'hook', knots on; Anomalies,
// gel, chords, seeps, bolides and tempers off; hunters, Glitches, the Burrower and weather on, as a real run) starts on a
// cleared pad with a Relay in the Veil or the Deep (seed k: ring by bit 1, world size 160 / 256 by bit 0, so 32 seeds
// cover both rings × both sizes) and mines that ring's ore. Once a live knot's seal has been explored, the knot is within
// DETOUR cells and the cargo has room for the pay, it cuts the knot as the Design 297 probe: a lane to a cell just outside
// the plan's ring (paths never dig a live knot or the plan's square: `g.keepCells`), then the ring cells in order, each
// beamed from the cell before it, stepping into each as it opens. --plan=d1 cuts the 8 cells round the knot, d2 the 16
// one ring out. Knot time = from choosing a knot to the pay in the cargo (travel included; a heal trip or a death ends it
// where the core left, the cut picked up again later, as temperrun); cut time = cutting only, the first ring beam to the
// free. Knot worth = held gain over knot time: the pay plus the moat's own ore (D-328's rule).
// Gate (smoke, 32 seeds × 20 min): d1: knot ÷ the ring's mine worth / min in 0.8–1.5 a mode; Surge ÷ Drift knot worth /
// min in 0.8–1.25 (90 % interval meets it, any one seed left out stays in it, D-333); both plans: shatter ≤ 10 %, median
// cut ≤ 20 s (d2's worth reported, D-366). No verdict under 8 seeds or MIN_KNOTS freed in a mode. Tune order on a miss:
// KNOT_PAY, then KNOT_HP.
// Usage: node tools/knotrun.mjs [--plan=d1|d2] [--seeds=32] [--minutes=20] [--build=mid] [--lean=<key>] [--v]
import { runBot } from './surgebot.mjs';
import { CELL, T, ORE_KIND, ORE_WORTH } from '../src/config.js';
import { KNOT_PAY, KNOT_HP, KNOT_SEAL } from '../src/config-2.js';
import { tryPlace } from '../src/craft.js';
import { LIVE, FREED, SHATTERED } from '../src/knot.js';
import { bandInterval, BAND_DRAWS } from './huntstat.mjs';

const arg = (k, d) => { const a = process.argv.find(x => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const SEEDS = Number(arg('seeds', 32)), MINUTES = Number(arg('minutes', 20)), BUILD = arg('build', 'mid'), V = process.argv.includes('--v');
const LEAN = arg('lean', null); // S-100c: a LEANINGS key (leanrun), default plain
const PLAN = arg('plan', 'd1'), D = PLAN === 'd2' ? 2 : 1;
const GIVE_S = 60, DETOUR = 30, LEAVE = 1.5, SKIP_S = 90, COLLECT = 300;
const worthOf = b => Object.entries(ORE_WORTH).reduce((a, [k, v]) => a + (b[k] || 0) * v, 0);
const PAY_N = k => Object.values(KNOT_PAY[k]).reduce((a, n) => a + n, 0);
export const MIN_KNOTS = 10;
/** The gate's verdict: none with too few seeds or knots freed (a rate off a handful is noise), else PASS / FAIL. */
export const knotVerdict = (seeds, freed, pass) => seeds < 8 ? `no verdict (${seeds} seeds < 8)` :
  Math.min(...freed) < MIN_KNOTS ? `no verdict (knots freed ${freed.join(' / ')}, < ${MIN_KNOTS} in a mode)` : pass ? 'PASS' : 'FAIL';
const med = v => { if (!v.length) return NaN; const s = [...v].sort((a, b) => a - b); return s.length % 2 ? s[s.length >> 1] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2; };
const cheb = (s, x, y) => Math.max(Math.abs(x - s.x), Math.abs(y - s.y));
/** The ring of Chebyshev radius d round s, in cyclic order (each cell 4-adjacent to the next), as [x, y]. */
export function ringOrder(s, d) {
  const o = [];
  for (let i = -d; i < d; i++) o.push([s.x + i, s.y - d]);
  for (let j = -d; j < d; j++) o.push([s.x + d, s.y + j]);
  for (let i = d; i > -d; i--) o.push([s.x + i, s.y + d]);
  for (let j = d; j > -d; j--) o.push([s.x - d, s.y + j]);
  return o;
}

/** A pad on ring `ring` (S-105d1 hallrun: its Deep Relay pad, any family): its median-distance cell on the axis farthest from vaults / Spires / knots, cleared 3×3, a Relay. */
export function ringStart(g, ring, avoid = g.knots.sites) {
  const w = g.world, d0 = [];
  for (let i = 0; i < w.w * w.h; i++) if (w.rings[i] === ring) d0.push(Math.hypot(i % w.w - w.cx, ((i / w.w) | 0) - w.cy));
  d0.sort((a, b) => a - b); const d = d0[d0.length >> 1];
  let best = null, bd = -1;
  for (let k = 0; k < 16; k++) {
    const a = k * Math.PI / 8, x = Math.round(w.cx + Math.cos(a) * d), y = Math.round(w.cy + Math.sin(a) * d);
    const far = Math.min(...[...w.vaults, ...g.spires, ...avoid].map(v => Math.hypot(v.x - x, v.y - y)));
    if (w.ring(x, y) === ring && far > bd) { bd = far; best = { x, y }; }
  }
  for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) w.destroy(best.x + dx, best.y + dy);
  Object.assign(g.player, { x: (best.x + 0.5) * CELL, y: (best.y + 0.5) * CELL, vx: 0, vy: 0 });
  g.craft.relay = 1; g.craft.last = 'relay'; tryPlace(g);
}

/** One run: knots seen / freed / shattered / given up, knot time and gain, cut times, held worth. */
// S-105d1 `tour` (hallrun): { setup(g), over(g) }: no pad (the tour sets its own), any knot in any ring, seen or not, at any
// distance; any ring's ore only while none is pickable; stop once over(g) (no unspent knot left). The game rides on the result.
export function knotRun(seed, mode, { plan = D, build = BUILD, minutes = MINUTES, ring = 1, size = 256, lean = LEAN, tour = null } = {}) {
  let game = null, banking = false, b0 = 0, cur = null, phase = '', startT = 0, cutS = 0, lastT = 0, hold = 0, v0 = 0, lastB = 0, lastHeld = 0, cutOn = false;
  const held = () => worthOf(game.bank) + worthOf(game.cargo); // banked + carried: a deposit moves worth, it adds none
  const st = { gain: 0, left: 0, freed: 0, shattered: 0, gaveUp: 0, pay: 0, kT: 0, cutS: [] }, skipUntil = new Map(), bad = new Set(), done = new Set();
  const close = (t, h = held()) => { st.kT += t - startT; st.gain += h - v0; };
  const kept = new Map(); // a left knot's cutting time so far
  const keep = new Set();
  const square = (s, d) => { const o = []; for (let j = -d; j <= d; j++) for (let i = -d; i <= d; i++) o.push((s.y + j) * game.world.w + s.x + i); return o; };
  const setup = g => {
    game = g;
    if (!tour) ringStart(g, ring);
    b0 = held();
    for (const s of g.knots.sites) if (s.on) keep.add(s.y * g.world.w + s.x);
    g.keepCells = keep; // paths never dig a live knot (nor, while cutting one, its plan's square)
    const take = g.notify.bind(g);
    g.notify = ev => {
      const last = g.knots.last;
      if (cur && ev === 'knot-freed' && cur.state === FREED) { st.freed++; st.cutS.push(cutS); phase = 'collect'; hold = COLLECT; }
      if (ev === 'knot-shattered' && cur && cur.state === SHATTERED) { st.shattered++; close(lastB); done.add(cur); unkeep(cur); cur = null; phase = ''; }
      take(ev); void last;
    };
    if (tour) tour.setup(g);
  };
  const unkeep = s => { for (const c of square(s, plan - 1)) if (c !== s.y * game.world.w + s.x) keep.delete(c); };
  const open = i => game.world.cells[i] === T.EMPTY || game.world.cells[i] === T.WOVEN;
  const ore = i => (tour || game.world.rings[i] === ring) && ORE_KIND[game.world.cells[i]] && !bad.has(i) && !keep.has(i);
  const brain = api => {
    const g = api.g, p = g.player, w = g.world, W = w.w, t = api.now();
    if (tour && tour.over(g)) return 'stop';
    // A heal trip (Surge) or a death leaves the knot: its time ends where the core left it, picked again from within DETOUR.
    // Left by distance only past LEAVE × DETOUR: a lane that bends out past DETOUR is still the trip (no pick / leave swing).
    if (cur && (t - lastB > 0.5 || !tour && Math.hypot((cur.x + 0.5) * CELL - p.x, (cur.y + 0.5) * CELL - p.y) > LEAVE * DETOUR * CELL)) {
      close(lastB, lastHeld); st.left++;
      if (phase === 'collect') { st.pay += worthOf(KNOT_PAY[cur.key]); done.add(cur); } else kept.set(cur, cutS);
      cur = null; phase = ''; api.setGoal('', null);
    }
    lastB = t; lastHeld = held();
    if (cur && phase === 'collect') { // to the knot's cell until the pay is in the cargo (≤ COLLECT frames), then its time ends
      const mid = { x: (cur.x + 0.5) * CELL, y: (cur.y + 0.5) * CELL };
      api.tick(mid);
      const left = g.pickups.some(q => q.kept && Math.hypot(q.x - mid.x, q.y - mid.y) < 5 * CELL);
      if (--hold <= 0 || !left) { st.pay += worthOf(KNOT_PAY[cur.key]); close(t); done.add(cur); unkeep(cur); cur = null; phase = ''; api.setGoal('', null); }
      return;
    }
    if (!cur) {
      if (banking && g.cargoTotal() === 0) banking = false;
      if (g.cargoRoom() < 2 || banking) { if (api.bankRun() === 'skip') api.tick(p); return; }
      let bd = Infinity, pick = null;
      for (const s of g.knots.sites) {
        if (!s.on || s.state !== LIVE || done.has(s) || t < (skipUntil.get(s) || 0) || (!tour && !square(s, KNOT_SEAL).some(c => w.explored[c]))) continue;
        const d = Math.hypot((s.x + 0.5) * CELL - p.x, (s.y + 0.5) * CELL - p.y); if ((tour || d <= DETOUR * CELL) && d < bd) { bd = d; pick = s; }
      }
      if (pick && g.cargoRoom() < PAY_N(pick.key) + 4) { banking = true; if (api.bankRun() === 'skip') api.tick(p); return; } // bank first (to empty: no swing at the DETOUR edge)
      if (pick) { cur = pick; phase = 'go'; startT = t; cutS = kept.get(pick) || 0; v0 = held(); cutOn = false; for (const c of square(pick, plan - 1)) keep.add(c); }
    }
    if (cur) {
      const s = cur, R = ringOrder(s, plan).map(([x, y]) => y * W + x), here = api.cellOf(p.x, p.y);
      const lane = i => { const x = i % W, y = (i / W) | 0; return cheb(s, x, y) === plan + 1 && R.some(r => Math.abs(r % W - x) + Math.abs(((r / W) | 0) - y) === 1); };
      const inR = R.indexOf(here);
      if (phase === 'go') {
        if (lane(here) || (inR >= 0 && open(here))) { phase = 'cut'; lastT = t; api.setGoal('', null); }
        else {
          api.setGoal(`knot${s.y * W + s.x}`, i => lane(i) || (R.includes(i) && open(i)));
          if (api.drive() === 'skip') { skipUntil.set(s, t + SKIP_S); close(t); kept.set(s, cutS); unkeep(s); cur = null; api.setGoal('', null); }
          return;
        }
      }
      if (inR < 0 && !lane(here)) { phase = 'go'; api.tick(p); return; } // knocked off the ring (a hit, a retreat): back to it
      if (cutOn) cutS += t - lastT;
      lastT = t;
      if (cutS > GIVE_S) { st.gaveUp++; close(t); done.add(s); unkeep(s); cur = null; api.tick(p); return; }
      // The next ring cell: from the lane, the ring cell beside it; on the ring, the next one round (+1).
      const next = inR >= 0 ? R[(inR + 1) % R.length] : R.find(r => Math.abs(r % W - here % W) + Math.abs(((r / W) | 0) - ((here / W) | 0)) === 1);
      if (R.every(open)) { st.gaveUp++; close(t); done.add(s); unkeep(s); cur = null; api.tick(p); return; } // not freed with the ring open (woven inside)
      if (open(next)) { api.tick({ x: api.cx(next), y: api.cy(next) }); return; } // step into it
      cutOn = true;
      api.tick({ x: api.cx(here), y: api.cy(here) }, { x: api.cx(next), y: api.cy(next) }); // beam it from the cell before it
      return;
    }
    api.setGoal('ore', ore);
    const r = api.drive();
    if (r === 'skip') { const e = api.end(); if (e < 0) { if (!tour) return 'stop'; api.setGoal('', null); api.tick(p); return; } bad.add(e); api.setGoal('', null); api.tick(p); } // no path: the ring's ore is out (as surgebot's mine route)
    else if (r === 'arrived') { for (let k = 0; k < 50; k++) api.tick(p); api.setGoal('', null); }
  };
  const r = runBot({ seed, route: 'hook', build, mode, minutes, size, anomaly: 'off', knot: 'on', lean, setup, brain });
  if (cur) close(r.minutes * 60);
  if (cur && phase === 'collect') st.pay += worthOf(KNOT_PAY[cur.key]);
  const ex = game.world.explored, sites = game.knots.sites.filter(s => s.on);
  return { seed, mode, ring, size, seen: sites.filter(s => square(s, KNOT_SEAL).some(c => ex[c])).length, ...st, kMin: st.kT / 60,
    worth: held() - b0, deaths: r.deaths, stuck: r.stuck, minutes: r.minutes, ...(tour ? { game } : {}) };
}

const sum = (a, f) => a.reduce((x, y) => x + f(y), 0);
if (process.argv[1].endsWith('knotrun.mjs')) main();
function main() {
  const rows = { drift: [], surge: [] };
  for (let k = 1; k <= SEEDS; k++) for (const m of ['drift', 'surge']) {
    const r = knotRun(k * 7919, m, { size: k % 2 ? 160 : 256, ring: (k >> 1) % 2 ? 2 : 1 }); rows[m].push(r);
    if (V) console.log(JSON.stringify({ ...r, cutS: r.cutS.map(x => x.toFixed(1)).join(',') }));
  }
  const rate = m => sum(rows[m], r => r.gain) / Math.max(1e-9, sum(rows[m], r => r.kMin));
  const mine = m => (sum(rows[m], r => r.worth) - sum(rows[m], r => r.gain)) / Math.max(1e-9, sum(rows[m], r => r.minutes - r.kMin));
  const vs = m => rate(m) / Math.max(1e-9, mine(m)), trip = ['drift', 'surge'].every(m => vs(m) >= 0.8 && vs(m) <= 1.5);
  const all = f => [...rows.drift, ...rows.surge].flatMap(f);
  const cut = med(all(r => r.cutS)), tries = sum(all(r => [r]), r => r.freed + r.shattered), shat = sum(all(r => [r]), r => r.shattered) / Math.max(1, tries);
  for (const m of ['drift', 'surge']) {
    const R = rows[m];
    console.log(`${PLAN} ${m}: knot worth/min ${rate(m).toFixed(2)} (pay ${(sum(R, r => r.pay) / Math.max(1e-9, sum(R, r => r.kMin))).toFixed(2)}), ` +
      `mine worth/min ${mine(m).toFixed(2)}, knot / mine ${vs(m).toFixed(3)} (0.8–1.5) ${D === 2 ? 'reported' : vs(m) >= 0.8 && vs(m) <= 1.5 ? 'ok' : 'FAIL'}, ` +
      `seen ${sum(R, r => r.seen)} freed ${sum(R, r => r.freed)} shattered ${sum(R, r => r.shattered)} gave up ${sum(R, r => r.gaveUp)} left ${sum(R, r => r.left)}, ` +
      `cut med ${med(R.flatMap(r => r.cutS)).toFixed(1)} s, knot time med ${(60 * sum(R, r => r.kMin) / Math.max(1, sum(R, r => r.freed))).toFixed(1)} s a freed knot, deaths ${sum(R, r => r.deaths)}, stuck ${sum(R, r => r.stuck)}`);
  }
  const q = rate('surge') / Math.max(1e-9, rate('drift')), band = q >= 0.8 && q <= 1.25;
  // bandInterval pools (off / on − 1) a slot over resampled seeds: on = knot minutes, off = minutes + gain gives worth / min;
  // Surge in its first slot, so the ratio printed is Surge ÷ Drift (as temperrun).
  const bi = bandInterval(rows.drift.map((r, i) => { const s = rows.surge[i];
    return { drift: { on: s.kMin, off: s.kMin + s.gain }, surge: { on: r.kMin, off: r.kMin + r.gain } }; }));
  const loo = rows.drift.map((_, i) => { const r = m => sum(rows[m].filter((_, j) => j !== i), x => x.gain) / Math.max(1e-9, sum(rows[m].filter((_, j) => j !== i), x => x.kMin));
    return r('surge') / Math.max(1e-9, r('drift')); });
  const steady = SEEDS > 1 && Math.min(...loo) >= 0.8 && Math.max(...loo) <= 1.25; // no pass that rests on one seed
  const jk = SEEDS > 1 ? `; leave-one-seed-out ${Math.min(...loo).toFixed(2)}–${Math.max(...loo).toFixed(2)} ${steady ? 'in' : 'off'} band` : '';
  const iv = Number.isFinite(bi.lo) ? `${bi.lo.toFixed(2)}–${Number.isFinite(bi.hi) ? bi.hi.toFixed(2) : '∞'}, ${(100 * bi.inBand).toFixed(1)} % of ${BAND_DRAWS} draws in band, ${bi.overlaps ? 'meets' : 'misses'} it${jk}` : 'n/a';
  const safe = shat <= 0.1, quick = cut <= 20;
  console.log(`${PLAN} band: Surge / Drift knot worth/min ${q.toFixed(3)} [90 % interval ${iv}] (0.8–1.25) ${D === 2 ? 'reported' : band && bi.overlaps && steady ? 'ok' : 'FAIL'}; ` +
    `worth the trip in both modes ${D === 2 ? 'reported' : trip ? 'ok' : 'FAIL'}; shatter ${(100 * shat).toFixed(1)} % (≤ 10 %) ${safe ? 'ok' : 'FAIL'}; cut med ${cut.toFixed(1)} s (≤ 20) ${quick ? 'ok' : 'FAIL'}`);
  // D-366: the worth bands gate the tight plan (d1, the one the tie marks teach); the wide plan (d2) is the second row:
  // its worth is reported, its shatter and cut time gated (16 cells for one pay: ~0.6× the mine by design, not a farm).
  const pass = (D === 2 || (band && bi.overlaps && steady && trip)) && safe && quick;
  const freed = ['drift', 'surge'].map(m => sum(rows[m], r => r.freed));
  console.log(`gate: knot ${PLAN} ${knotVerdict(SEEDS, freed, pass)} (S-99c, ${SEEDS} seeds × ${MINUTES} min, ` +
    `KNOT_HP ${KNOT_HP}, KNOT_PAY Veil ${KNOT_PAY.veil.shard}◆+${KNOT_PAY.veil.prism}▲ Deep ${KNOT_PAY.deep.shard}◆+${KNOT_PAY.deep.prism}▲)`);
}
