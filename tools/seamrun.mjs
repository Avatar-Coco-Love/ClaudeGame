// S-102c (M31, D-383 / D-389): the Seam gate, as knotrun (S-99c, D-366). Per seed and mode a mid-build core (runBot route
// 'hook', seams on; Anomalies, gel, chords, seeps, bolides, tempers and knots off; hunters, Glitches, the Burrower and
// weather on, as a real run) starts on a cleared pad with a Relay in the Veil or the Deep (seed k: ring by bit 1, world size
// 160 / 256 by bit 0) and mines that ring's ore. Once a live seam has been seen (a footprint cell explored), it is within
// DETOUR cells and the cargo has room for the pay, it takes a lane to the cell beyond the seam's nearer end, in line with
// that end's leg (paths never dig a live seam: `g.keepCells`), then beams each path cell from the one before it, stepping
// in as it opens, round the bend. Seam time = from choosing a seam to the pay in the cargo (travel in; a heal trip or a
// death ends it where the core left, the cut picked up later from the same end); cut time = the first beam to the pay.
// Seam worth = the pay over seam time (a seam has no ore of its own; the lane's ore is reported as held gain, D-390: with
// it Surge ÷ Drift read 1.19, Surge's faster lane digging, not the seam); the ring's mine worth = held worth outside seam time.
// Gate (smoke, 32 seeds × 20 min): seam ÷ mine worth / min 0.8–1.5 a mode; Surge ÷ Drift 0.8–1.25 (90 % interval meets
// it, leave-one-seed-out in band, D-333); snap share ≤ 10 % (every seam that snapped in the run counts, by cause: Wide side
// ray, Pulse, Arc, other); median cut ≤ 20 s. No verdict under 8 seeds or MIN_PAID paid in a mode. Tune order on a miss:
// SEAM_PAY, then SEAM_LEN.
// Usage: node tools/seamrun.mjs [--seeds=32] [--minutes=20] [--build=mid] [--lean=<key>] [--v]
import { runBot } from './surgebot.mjs';
import { CELL, T, ORE_KIND, ORE_WORTH, BEAM_MODES } from '../src/config.js';
import { SEAM_PAY, SEAM_LEN } from '../src/config-2.js';
import { tryPlace } from '../src/craft.js';
import { LIVE, PAID, SNAPPED, seamFootprint } from '../src/seam.js';
import { bandInterval, BAND_DRAWS } from './huntstat.mjs';

const arg = (k, d) => { const a = process.argv.find(x => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const SEEDS = Number(arg('seeds', 32)), MINUTES = Number(arg('minutes', 20)), BUILD = arg('build', 'mid'), V = process.argv.includes('--v');
const LEAN = arg('lean', null); // S-102d: a LEANINGS key (leanrun), default plain
const GIVE_S = 60, DETOUR = 30, LEAVE = 1.5, SKIP_S = 90, COLLECT = 300;
const worthOf = b => Object.entries(ORE_WORTH).reduce((a, [k, v]) => a + (b[k] || 0) * v, 0);
const PAY_N = k => Object.values(SEAM_PAY[k]).reduce((a, n) => a + n, 0);
export const MIN_PAID = 10;
/** The gate's verdict: none with too few seeds or seams paid (a rate off a handful is noise), else PASS / FAIL. */
export const seamVerdict = (seeds, paid, pass) => seeds < 8 ? `no verdict (${seeds} seeds < 8)` :
  Math.min(...paid) < MIN_PAID ? `no verdict (seams paid ${paid.join(' / ')}, < ${MIN_PAID} in a mode)` : pass ? 'PASS' : 'FAIL';
const med = v => { if (!v.length) return NaN; const s = [...v].sort((a, b) => a - b); return s.length % 2 ? s[s.length >> 1] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2; };
/** The lane's end cell for a seam cut from end `e` (0 or 1): one past that end, in line with the end's leg (W cells a row). */
export function laneEnd(s, e, W) {
  const c = s.cells, a = e ? c[c.length - 1] : c[0], b = e ? c[c.length - 2] : c[1];
  return a + (a - b); // 4-adjacent: the step is ±1 or ±W, so one more step in line
}
/** The path cells in cutting order from end `e`. */
export const cutOrder = (s, e) => (e ? [...s.cells].reverse() : [...s.cells]);

/** A pad on ring `ring`: its median-distance cell on the axis farthest from vaults / Spires / seams, cleared 3×3, a Relay. */
function ringStart(g, ring) {
  const w = g.world, d0 = [];
  for (let i = 0; i < w.w * w.h; i++) if (w.rings[i] === ring) d0.push(Math.hypot(i % w.w - w.cx, ((i / w.w) | 0) - w.cy));
  d0.sort((a, b) => a - b); const d = d0[d0.length >> 1];
  let best = null, bd = -1;
  for (let k = 0; k < 16; k++) {
    const a = k * Math.PI / 8, x = Math.round(w.cx + Math.cos(a) * d), y = Math.round(w.cy + Math.sin(a) * d);
    const far = Math.min(...[...w.vaults, ...g.spires, ...g.seams.sites].map(v => Math.hypot(v.x - x, v.y - y)));
    if (w.ring(x, y) === ring && far > bd) { bd = far; best = { x, y }; }
  }
  for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) w.destroy(best.x + dx, best.y + dy);
  Object.assign(g.player, { x: (best.x + 0.5) * CELL, y: (best.y + 0.5) * CELL, vx: 0, vy: 0 });
  g.craft.relay = 1; g.craft.last = 'relay'; tryPlace(g);
}

/** One run: seams seen / paid / snapped (by cause) / given up, seam time and pay, cut times, held worth. */
// S-105d1 `tour` (hallrun): as knotrun's: no pad, any live seam at any distance, seen or not; stop once over(g).
export function seamRun(seed, mode, { build = BUILD, minutes = MINUTES, ring = 1, size = 256, lean = LEAN, tour = null } = {}) {
  let game = null, banking = false, b0 = 0, cur = null, end = 0, phase = '', startT = 0, cutS = 0, lastT = 0, hold = 0, v0 = 0, lastB = 0, lastHeld = 0, cutOn = false, dig = -1;
  const held = () => worthOf(game.bank) + worthOf(game.cargo); // banked + carried: a deposit moves worth, it adds none
  const st = { gain: 0, left: 0, paid: 0, snapped: 0, snapOwn: 0, gaveUp: 0, pay: 0, sT: 0, cutS: [], cause: { wide: 0, pulse: 0, arc: 0, other: 0 } };
  const skipUntil = new Map(), bad = new Set(), done = new Set(), kept = new Map(), ends = new Map(), keep = new Set();
  const close = (t, h = held()) => { st.sT += t - startT; st.gain += h - v0; };
  const setup = g => {
    game = g;
    if (!tour) ringStart(g, ring);
    b0 = held();
    for (const s of g.seams.sites) if (s.on) for (const c of s.cells) keep.add(c);
    g.keepCells = keep; // paths never dig a live seam: the cut is the bot's own, end to end
    // The snap's cause, read in the break that snapped it (this listener runs after the seam's own).
    g.world.listeners.push((x, y) => {
      const i = y * g.world.w + x, hit = g.seams.at.get(i); if (!hit) return;
      const s = g.seams.sites[hit[0]]; if (s.state !== SNAPPED || s.why) return;
      const m = BEAM_MODES[g.beamMode] || {}, b = g.beam;
      s.why = b.flash > 0 && m.pulse ? 'pulse' : b.arcs && i !== dig ? 'arc' : m.offsets && m.offsets.length > 1 && i !== dig ? 'wide' : 'other';
    });
    const take = g.notify.bind(g);
    g.notify = ev => {
      const s = g.seams.last && g.seams.sites.find(q => q.on && q.state !== LIVE && !q.counted);
      if (s && (ev === 'seam-paid' || ev === 'seam-snapped')) {
        s.counted = true;
        for (const c of s.cells) keep.delete(c);
        if (ev === 'seam-snapped') { st.snapped++; st.cause[s.why || 'other']++; }
        if (s === cur && ev === 'seam-paid') { st.paid++; st.cutS.push(cutS); phase = 'collect'; hold = COLLECT; }
        if (s === cur && ev === 'seam-snapped') { st.snapOwn++; close(lastB); done.add(cur); cur = null; phase = ''; }
      }
      take(ev);
    };
    if (tour) tour.setup(g);
  };
  const open = i => game.world.cells[i] === T.EMPTY;
  const ore = i => (tour || game.world.rings[i] === ring) && ORE_KIND[game.world.cells[i]] && !bad.has(i) && !keep.has(i);
  const brain = api => {
    const g = api.g, p = g.player, w = g.world, W = w.w, t = api.now();
    if (tour && tour.over(g)) return 'stop';
    // A heal trip (Surge) or a death leaves the seam: its time ends where the core left it, picked again from within DETOUR.
    if (cur && (t - lastB > 0.5 || !tour && Math.hypot((cur.x + 0.5) * CELL - p.x, (cur.y + 0.5) * CELL - p.y) > LEAVE * DETOUR * CELL)) {
      close(lastB, lastHeld); st.left++;
      if (phase === 'collect') { st.pay += worthOf(SEAM_PAY[cur.key]); done.add(cur); } else kept.set(cur, cutS);
      cur = null; phase = ''; api.setGoal('', null);
    }
    lastB = t; lastHeld = held(); dig = -1;
    if (cur && phase === 'collect') { // to the last cell until the pay is in the cargo (≤ COLLECT frames), then its time ends
      const L = cutOrder(cur, end), last = L[L.length - 1], mid = { x: api.cx(last), y: api.cy(last) };
      api.tick(mid);
      const left = g.pickups.some(q => q.kept && Math.hypot(q.x - mid.x, q.y - mid.y) < 5 * CELL);
      if (--hold <= 0 || !left) { st.pay += worthOf(SEAM_PAY[cur.key]); close(t); done.add(cur); cur = null; phase = ''; api.setGoal('', null); }
      return;
    }
    if (!cur) {
      if (banking && g.cargoTotal() === 0) banking = false;
      if (g.cargoRoom() < 2 || banking) { if (api.bankRun() === 'skip') api.tick(p); return; }
      let bd = Infinity, pick = null;
      for (const s of g.seams.sites) {
        if (!s.on || s.state !== LIVE || done.has(s) || t < (skipUntil.get(s) || 0) || (!tour && !seamFootprint(s, W).some(c => w.explored[c]))) continue;
        const d = Math.hypot((s.x + 0.5) * CELL - p.x, (s.y + 0.5) * CELL - p.y); if ((tour || d <= DETOUR * CELL) && d < bd) { bd = d; pick = s; }
      }
      if (pick && g.cargoRoom() < PAY_N(pick.key) + 4) { banking = true; if (api.bankRun() === 'skip') api.tick(p); return; } // bank first (to empty)
      if (pick) {
        cur = pick; phase = 'go'; startT = t; cutS = kept.get(pick) || 0; v0 = held(); cutOn = false;
        if (!ends.has(pick)) { // the nearer end, by its lane cell
          const dist = e => { const l = laneEnd(pick, e, W); return Math.hypot(api.cx(l) - p.x, api.cy(l) - p.y); };
          ends.set(pick, dist(1) < dist(0) ? 1 : 0);
        }
        end = ends.get(pick);
      }
    }
    if (cur) {
      const s = cur, L = cutOrder(s, end), lane = laneEnd(s, end, W), here = api.cellOf(p.x, p.y), inL = L.indexOf(here);
      if (phase === 'go') {
        if (here === lane || (inL >= 0 && open(here))) { phase = 'cut'; lastT = t; api.setGoal('', null); }
        else {
          api.setGoal(`seam${s.cells[0]}`, i => i === lane || (L.includes(i) && open(i)));
          if (api.drive() === 'skip') { skipUntil.set(s, t + SKIP_S); close(t); kept.set(s, cutS); cur = null; api.setGoal('', null); }
          return;
        }
      }
      if (inL < 0 && here !== lane) { phase = 'go'; api.tick(p); return; } // knocked off the path (a hit, a retreat): back to it
      if (cutOn) cutS += t - lastT;
      lastT = t;
      if (cutS > GIVE_S) { st.gaveUp++; close(t); done.add(s); cur = null; api.tick(p); return; }
      const next = L[inL + 1]; // from the lane (inL −1) the end cell, on the path the next one along
      if (next === undefined) { api.tick(p); return; } // the last cell open: the pay is on its way (notify sets collect)
      if (open(next)) { api.tick({ x: api.cx(next), y: api.cy(next) }); return; } // step into it
      cutOn = true; dig = next;
      api.tick({ x: api.cx(here), y: api.cy(here) }, { x: api.cx(next), y: api.cy(next) }); // beam it from the cell before it
      return;
    }
    api.setGoal('ore', ore);
    const r = api.drive();
    if (r === 'skip') { const e = api.end(); if (e < 0) { if (!tour) return 'stop'; api.setGoal('', null); api.tick(p); return; } bad.add(e); api.setGoal('', null); api.tick(p); } // no path: the ring's ore is out
    else if (r === 'arrived') { for (let k = 0; k < 50; k++) api.tick(p); api.setGoal('', null); }
  };
  const r = runBot({ seed, route: 'hook', build, mode, minutes, size, anomaly: 'off', seam: 'on', lean, setup, brain });
  if (cur) close(r.minutes * 60);
  if (cur && phase === 'collect') st.pay += worthOf(SEAM_PAY[cur.key]);
  const ex = game.world.explored, W = game.world.w, sites = game.seams.sites.filter(s => s.on);
  return { seed, mode, ring, size, seen: sites.filter(s => seamFootprint(s, W).some(c => ex[c])).length, ...st, sMin: st.sT / 60,
    worth: held() - b0, deaths: r.deaths, stuck: r.stuck, minutes: r.minutes, paidAll: sites.filter(s => s.state === PAID).length, ...(tour ? { game } : {}) };
}

const sum = (a, f) => a.reduce((x, y) => x + f(y), 0);
if (process.argv[1].endsWith('seamrun.mjs')) main();
function main() {
  const rows = { drift: [], surge: [] };
  for (let k = 1; k <= SEEDS; k++) for (const m of ['drift', 'surge']) {
    const r = seamRun(k * 7919, m, { size: k % 2 ? 160 : 256, ring: (k >> 1) % 2 ? 2 : 1 }); rows[m].push(r);
    if (V) console.log(JSON.stringify({ ...r, cutS: r.cutS.map(x => x.toFixed(1)).join(','), cause: JSON.stringify(r.cause) }));
  }
  const rate = m => sum(rows[m], r => r.pay) / Math.max(1e-9, sum(rows[m], r => r.sMin));
  const mine = m => (sum(rows[m], r => r.worth) - sum(rows[m], r => r.gain)) / Math.max(1e-9, sum(rows[m], r => r.minutes - r.sMin));
  const vs = m => rate(m) / Math.max(1e-9, mine(m)), trip = ['drift', 'surge'].every(m => vs(m) >= 0.8 && vs(m) <= 1.5);
  const all = f => [...rows.drift, ...rows.surge].flatMap(f), runs = all(r => [r]);
  const cut = med(all(r => r.cutS)), snaps = sum(runs, r => r.snapped), tries = sum(runs, r => r.paidAll) + snaps, snap = snaps / Math.max(1, tries);
  for (const m of ['drift', 'surge']) {
    const R = rows[m];
    console.log(`${m}: seam worth/min ${rate(m).toFixed(2)} (held gain ${(sum(R, r => r.gain) / Math.max(1e-9, sum(R, r => r.sMin))).toFixed(2)}), mine worth/min ${mine(m).toFixed(2)}, seam / mine ${vs(m).toFixed(3)} (0.8–1.5) ${vs(m) >= 0.8 && vs(m) <= 1.5 ? 'ok' : 'FAIL'}, ` +
      `seen ${sum(R, r => r.seen)} paid ${sum(R, r => r.paid)} snapped ${sum(R, r => r.snapped)} (own cut ${sum(R, r => r.snapOwn)}) gave up ${sum(R, r => r.gaveUp)} left ${sum(R, r => r.left)}, ` +
      `cut med ${med(R.flatMap(r => r.cutS)).toFixed(1)} s, seam time ${(60 * sum(R, r => r.sMin) / Math.max(1, sum(R, r => r.paid))).toFixed(1)} s a paid seam, deaths ${sum(R, r => r.deaths)}, stuck ${sum(R, r => r.stuck)}`);
  }
  const q = rate('surge') / Math.max(1e-9, rate('drift')), band = q >= 0.8 && q <= 1.25;
  // bandInterval pools (off / on − 1) a slot over resampled seeds: on = seam minutes, off = minutes + pay gives worth / min;
  // Surge in its first slot, so the ratio printed is Surge ÷ Drift (as knotrun).
  const bi = bandInterval(rows.drift.map((r, i) => { const s = rows.surge[i];
    return { drift: { on: s.sMin, off: s.sMin + s.pay }, surge: { on: r.sMin, off: r.sMin + r.pay } }; }));
  const loo = rows.drift.map((_, i) => { const r = m => sum(rows[m].filter((_, j) => j !== i), x => x.pay) / Math.max(1e-9, sum(rows[m].filter((_, j) => j !== i), x => x.sMin));
    return r('surge') / Math.max(1e-9, r('drift')); });
  const steady = SEEDS > 1 && Math.min(...loo) >= 0.8 && Math.max(...loo) <= 1.25; // no pass that rests on one seed
  const jk = SEEDS > 1 ? `; leave-one-seed-out ${Math.min(...loo).toFixed(2)}–${Math.max(...loo).toFixed(2)} ${steady ? 'in' : 'off'} band` : '';
  const iv = Number.isFinite(bi.lo) ? `${bi.lo.toFixed(2)}–${Number.isFinite(bi.hi) ? bi.hi.toFixed(2) : '∞'}, ${(100 * bi.inBand).toFixed(1)} % of ${BAND_DRAWS} draws in band, ${bi.overlaps ? 'meets' : 'misses'} it${jk}` : 'n/a';
  const safe = snap <= 0.1, quick = cut <= 20, c = k => sum(runs, r => r.cause[k]);
  console.log(`band: Surge / Drift seam worth/min ${q.toFixed(3)} [90 % interval ${iv}] (0.8–1.25) ${band && bi.overlaps && steady ? 'ok' : 'FAIL'}; ` +
    `worth the trip in both modes ${trip ? 'ok' : 'FAIL'}; snap ${(100 * snap).toFixed(1)} % (Wide ${c('wide')}, Pulse ${c('pulse')}, Arc ${c('arc')}, other ${c('other')}) (≤ 10 %) ${safe ? 'ok' : 'FAIL'}; cut med ${cut.toFixed(1)} s (≤ 20) ${quick ? 'ok' : 'FAIL'}`);
  const pass = band && bi.overlaps && steady && trip && safe && quick;
  const paid = ['drift', 'surge'].map(m => sum(rows[m], r => r.paid));
  console.log(`gate: seam ${seamVerdict(SEEDS, paid, pass)} (S-102c, ${SEEDS} seeds × ${MINUTES} min, ` +
    `SEAM_LEN ${SEAM_LEN.join('–')}, SEAM_PAY Veil ${SEAM_PAY.veil.shard}◆+${SEAM_PAY.veil.prism}▲ Deep ${SEAM_PAY.deep.shard}◆+${SEAM_PAY.deep.prism}▲)`);
}
