// S-94c (M26, D-312 / D-318): the Temper gate. Per seed and mode a mid-build core (runBot route 'hook', tempers on;
// Anomalies, gel, chords, seeps and bolides off; hunters, Glitches, the Burrower and weather on, as a real run) starts on a
// cleared pad mid-Kiln with a Relay there (biomefoe's Kiln start: a build that reached the Kiln banks there), no Heat Sinks,
// and mines Kiln ore (◆ ▲ ⬟ in the Kiln ring, surgebot's mine route). Once a vein's cell has been explored, the vein is
// within DETOUR cells, the hull ≥ VEIN_HULL and the cargo has room for the pay (D-328), it goes beside the vein (paths go round temper cells: `g.keepCells`), parks, and holds the beam on the
// standing cell nearest its aim: the beam on the vein warms the core itself (D-318). An attempt = one climb of the heat to
// the key (TEMPER_HEAT), ended by an overheat or the last cell. A vein not cleared in GIVE_S of cutting is given up.
// Vein time = from choosing a vein to the pay pulled into the cargo (travel included, as bolidrun; a heal trip or death
// ends it where the core left: `left`, picked up again later); clear time = from the
// first beam on it to the last cell, cutting time only.
// Prints per mode: veins seen / cleared / given up, attempts and clear time (medians a vein), vein worth / min (TEMPER_PAY ×
// ORE_WORTH over vein time), the Kiln mine route's worth / min (the rest of the held worth, bank + cargo, over the rest of
// the time), the ratio; held gain / min while on veins is reported, not gated (D-328).
// Gate (smoke, 32 seeds × 20 min): vein ÷ mine worth / min in 0.8–1.5 in each mode (worth the trip, not a farm); Surge ÷
// Drift vein worth / min in 0.8–1.25 with its 90 % interval meeting the band (huntstat.bandInterval over seeds); median
// attempts a vein ≤ 3 (learnable, not a wall); median clear ≤ 20 s (D-318); veins cleared in both modes.
// Tune order on a miss (D-312): TEMPER_HP, then TEMPER_HEAT, then TEMPER_PAY.
// Audit 269 (D-333): no verdict under 8 seeds or under MIN_VEINS veins cleared in a mode (8 seeds clear ~2 in Surge: too
// few to read a rate); the Surge ÷ Drift ratio must stay in its band with any one seed left out (printed), so a pass never
// rests on one seed and a near edge shows before it flips.
// Usage: node tools/temperrun.mjs [--seeds=32] [--from=1] [--minutes=20] [--build=mid] [--v]
import { runBot } from './surgebot.mjs';
import { CELL, T, KILN_RING, ORE_KIND, ORE_WORTH } from '../src/config.js';
import { TEMPER_HEAT, TEMPER_HP, TEMPER_PAY } from '../src/config-2.js';
import { tryPlace } from '../src/craft.js';
import { bandInterval, BAND_DRAWS } from './huntstat.mjs';

const arg = (k, d) => { const a = process.argv.find(x => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
// --from=N (D-521): seeds N … N + seeds − 1, a second and a third set to read a miss or a pass on (D-518); the smoke's set starts at 1.
const FROM = Number(arg('from', 1)), SEEDS = Number(arg('seeds', 32)), MINUTES = Number(arg('minutes', 20)), BUILD = arg('build', 'mid'), V = process.argv.includes('--v');
const GIVE_S = 60, VEIN_HULL = 0.75, DETOUR = 30, SKIP_S = 90, COLLECT = 300, NEAR = 1.6;
const KILN_ORE = new Set(['shard', 'prism', 'calx']);
const worthOf = b => Object.entries(ORE_WORTH).reduce((a, [k, v]) => a + (b[k] || 0) * v, 0);
const PAY = worthOf(TEMPER_PAY), PAY_N = Object.values(TEMPER_PAY).reduce((a, n) => a + n, 0);
export const MIN_VEINS = 10;
/** The gate's verdict: none with too few seeds or veins (a rate off a handful of veins is noise), else PASS / FAIL. */
export const temperVerdict = (seeds, cleared, pass) => seeds < 8 ? `no verdict (${seeds} seeds < 8)` :
  Math.min(...cleared) < MIN_VEINS ? `no verdict (veins cleared ${cleared.join(' / ')}, < ${MIN_VEINS} in a mode)` : pass ? 'PASS' : 'FAIL';
const med = v => { if (!v.length) return NaN; const s = [...v].sort((a, b) => a - b); return s.length % 2 ? s[s.length >> 1] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2; };

/** biomefoe's Kiln start: the ring's median-distance cell on the axis farthest from vaults / Spires, a 3×3 pad, a Relay. */
function kilnStart(g) {
  const w = g.world, d0 = [];
  for (let i = 0; i < w.w * w.h; i++) if (w.rings[i] === KILN_RING) d0.push(Math.hypot(i % w.w - w.cx, ((i / w.w) | 0) - w.cy));
  d0.sort((a, b) => a - b); const d = d0[d0.length >> 1];
  let best = null, bd = -1;
  for (let k = 0; k < 16; k++) {
    const a = k * Math.PI / 8, x = Math.round(w.cx + Math.cos(a) * d), y = Math.round(w.cy + Math.sin(a) * d);
    const far = Math.min(...[...w.vaults, ...g.spires, ...g.tempers.sites].map(v => Math.hypot(v.x - x, v.y - y)));
    if (w.ring(x, y) === KILN_RING && far > bd) { bd = far; best = { x, y }; }
  }
  for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) w.destroy(best.x + dx, best.y + dy);
  Object.assign(g.player, { x: (best.x + 0.5) * CELL, y: (best.y + 0.5) * CELL, vx: 0, vy: 0 });
  g.craft.relay = 1; g.craft.last = 'relay'; tryPlace(g);
}

/** One run: veins seen / cleared / given up, attempts and clear times a vein, vein time and pay, banked worth. */
export function temperRun(seed, mode, build = BUILD, minutes = MINUTES) {
  let game = null, b0 = 0, cur = null, phase = '', startT = 0, cutS = 0, lastT = 0, hold = 0, prevHeat = 0, tries = 0, nowT = 0, v0 = 0, lastB = 0, lastHeld = 0;
  const held = () => worthOf(game.bank) + worthOf(game.cargo); // banked + carried: a deposit moves worth, it adds none
  const close = (t, h = held()) => { st.veT += t - startT; st.gain += h - v0; };
  const kept = new Map(); // a left vein's cutting time and attempts so far, picked up again on its next visit
  const st = { gain: 0, left: 0, cleared: 0, gaveUp: 0, pay: 0, veT: 0, attempts: [], clearS: [] }, skipUntil = new Map(), bad = new Set(), done = new Set();
  const setup = g => {
    game = g;
    kilnStart(g);
    b0 = held();
    g.keepCells = new Set(g.tempers.sites.filter(s => s.on).flatMap(s => s.cells)); // paths go round the veins, never through
    const take = g.notify.bind(g);
    g.notify = ev => { if (ev === 'temper' && cur && cur.paid) { st.cleared++; st.attempts.push(tries); st.clearS.push(cutS); phase = 'collect'; hold = COLLECT; } take(ev); };
  };
  const ore = i => game.world.rings[i] === KILN_RING && KILN_ORE.has(ORE_KIND[game.world.cells[i]]) && !bad.has(i);
  const brain = api => {
    const g = api.g, p = g.player, w = g.world, W = w.w, t = api.now();
    nowT = t;
    // A heal trip (Surge: the driver's, between two steps) or a death (respawn at the Nexus) leaves the vein: its time ends
    // where the core left it, and it can be picked again from within DETOUR. The trip is the mode's cost wherever it falls
    // (the mine route pays its own), so one landing in a 15 s vein would not swing the vein's worth / min by itself.
    if (cur && (t - lastB > 0.5 || Math.hypot((cur.x + 0.5) * CELL - p.x, (cur.y + 0.5) * CELL - p.y) > DETOUR * CELL)) {
      close(lastB, lastHeld); st.left++;
      if (cur.paid) { st.pay += PAY; done.add(cur); } else kept.set(cur, { cutS, tries });
      cur = null; phase = ''; api.setGoal('', null);
    }
    lastB = t; lastHeld = held();
    if (cur && phase === 'collect') { // to the vein's centre until the pay is in the cargo (≤ COLLECT frames), then its time ends
      const mid = { x: (cur.x + 0.5) * CELL, y: (cur.y + 0.5) * CELL };
      api.tick(mid);
      const left = g.pickups.some(q => q.kept && Math.hypot(q.x - mid.x, q.y - mid.y) < 5 * CELL);
      if (--hold <= 0 || !left) { st.pay += PAY; close(t); done.add(cur); cur = null; phase = ''; api.setGoal('', null); }
      return;
    }
    if (!cur) {
      if (api.full()) { if (api.bankRun() === 'skip') api.tick(p); return; }
      let bd = Infinity, pick = null;
      for (const s of g.tempers.sites) {
        if (!s.on || s.paid || done.has(s) || t < (skipUntil.get(s) || 0) || !s.cells.some(c => w.explored[c])) continue;
        const d = Math.hypot((s.x + 0.5) * CELL - p.x, (s.y + 0.5) * CELL - p.y); if (d <= DETOUR * CELL && d < bd) { bd = d; pick = s; }
      }
      if (pick && p.integrity < VEIN_HULL * g.stat('hull')) pick = null; // a player starts a standing job with the hull high (Surge)
      if (pick && g.cargoRoom() < PAY_N) { if (api.bankRun() === 'skip') api.tick(p); return; } // bank first: the pay must fit
      if (pick) { const k = kept.get(pick) || { cutS: 0, tries: 0 }; cur = pick; phase = 'go'; startT = t; ({ cutS, tries } = k); prevHeat = g.heat; v0 = held(); }
    }
    if (cur) {
      const s = cur, standing = s.cells.filter(c => w.cells[c] === T.TEMPER);
      if (!standing.length) { api.tick(p); return; } // the pay's notify sets 'collect'
      const nearOne = i => standing.some(c => Math.hypot(api.cx(c) - api.cx(i), api.cy(c) - api.cy(i)) <= NEAR * CELL);
      if (phase === 'cut' && !nearOne(api.cellOf(p.x, p.y))) phase = 'go'; // back from a heal retreat (Surge): go again
      if (phase === 'go') {
        if (nearOne(api.cellOf(p.x, p.y))) { phase = 'cut'; lastT = t; api.setGoal('', null); prevHeat = g.heat; }
        else {
          api.setGoal(`temper${s.y * W + s.x}`, nearOne);
          if (api.drive() === 'skip') { skipUntil.set(s, t + SKIP_S); close(t); cur = null; api.setGoal('', null); }
          return;
        }
      }
      cutS += t - lastT; lastT = t; // cutting time only (a retreat's trip is vein time, not clear time)
      if (cutS > GIVE_S) { st.gaveUp++; close(t); done.add(s); cur = null; api.tick(p); return; }
      if (g.heat >= TEMPER_HEAT - 1e-9 && prevHeat < TEMPER_HEAT - 1e-9) tries++; // one climb to the key
      if (tries === 0 && g.heat >= TEMPER_HEAT - 1e-9) tries = 1; // arrived already hot
      prevHeat = g.heat;
      let aim = null, ba = Infinity; // the standing cell nearest the aim (no swinging between cells)
      for (const c of standing) {
        const a = Math.atan2(api.cy(c) - p.y, api.cx(c) - p.x) - p.angle, da = Math.abs(Math.atan2(Math.sin(a), Math.cos(a)));
        const r = Math.hypot(api.cx(c) - p.x, api.cy(c) - p.y), sc = da + r / (4 * CELL);
        if (sc < ba) { ba = sc; aim = c; }
      }
      const here = api.cellOf(p.x, p.y);
      api.tick({ x: api.cx(here), y: api.cy(here) }, { x: api.cx(aim), y: api.cy(aim) });
      return;
    }
    api.setGoal('ore', ore);
    const r = api.drive();
    if (r === 'skip') { const e = api.end(); if (e >= 0) bad.add(e); api.setGoal('', null); api.tick(p); }
    else if (r === 'arrived') { for (let k = 0; k < 50; k++) api.tick(p); api.setGoal('', null); }
  };
  const r = runBot({ seed, route: 'hook', build, mode, minutes, anomaly: 'off', temper: 'on', setup, brain });
  if (cur) close(r.minutes * 60); // still on one at the clock: its time and gain count
  if (cur && phase === 'collect') st.pay += PAY;
  const ex = game.world.explored, sites = game.tempers.sites.filter(s => s.on);
  return { seed, mode, seen: sites.filter(s => s.cells.some(c => ex[c])).length, ...st, veMin: st.veT / 60,
    worth: held() - b0, deaths: r.deaths, stuck: r.stuck, minutes: r.minutes };
}

const sum = (a, f) => a.reduce((x, y) => x + f(y), 0);
if (process.argv[1].endsWith('temperrun.mjs')) main();
function main() {
  const rows = { drift: [], surge: [] };
  for (let k = FROM; k < FROM + SEEDS; k++) for (const m of ['drift', 'surge']) {
    const r = temperRun(k * 7919, m); rows[m].push(r);
    if (V) console.log(JSON.stringify({ ...r, attempts: r.attempts.join(','), clearS: r.clearS.map(x => x.toFixed(1)).join(',') }));
  }
  const rate = m => sum(rows[m], r => r.pay) / Math.max(1e-9, sum(rows[m], r => r.veMin));
  const mine = m => (sum(rows[m], r => r.worth) - sum(rows[m], r => r.gain)) / Math.max(1e-9, sum(rows[m], r => r.minutes - r.veMin));
  const vs = m => rate(m) / Math.max(1e-9, mine(m)), trip = ['drift', 'surge'].every(m => vs(m) >= 0.8 && vs(m) <= 1.5);
  const all = f => [...rows.drift, ...rows.surge].flatMap(f);
  const tries = med(all(r => r.attempts)), clear = med(all(r => r.clearS));
  for (const m of ['drift', 'surge']) {
    const R = rows[m];
    console.log(`${BUILD} ${m}: vein worth/min ${rate(m).toFixed(2)}, mine worth/min ${mine(m).toFixed(2)}, vein / mine ${vs(m).toFixed(3)} (0.8–1.5) ${vs(m) >= 0.8 && vs(m) <= 1.5 ? 'ok' : 'FAIL'}, ` +
      `held gain/min on veins ${(sum(R, r => r.gain) / Math.max(1e-9, sum(R, r => r.veMin))).toFixed(2)}, ` +
      `seen ${sum(R, r => r.seen)} cleared ${sum(R, r => r.cleared)} gave up ${sum(R, r => r.gaveUp)} left ${sum(R, r => r.left)}, attempts med ${med(R.flatMap(r => r.attempts))}, ` +
      `clear med ${med(R.flatMap(r => r.clearS)).toFixed(1)} s, vein min ${sum(R, r => r.veMin).toFixed(1)}, deaths ${sum(R, r => r.deaths)}, stuck ${sum(R, r => r.stuck)}`);
  }
  const q = rate('surge') / Math.max(1e-9, rate('drift')), band = q >= 0.8 && q <= 1.25;
  // bandInterval pools (off / on − 1) a slot over resampled seeds: on = vein minutes, off = minutes + pay gives worth / min;
  // Surge in its first slot, so the ratio printed is Surge ÷ Drift (as bolidrun).
  const bi = bandInterval(rows.drift.map((r, i) => { const s = rows.surge[i];
    return { drift: { on: s.veMin, off: s.veMin + s.pay }, surge: { on: r.veMin, off: r.veMin + r.pay } }; }));
  const loo = rows.drift.map((_, i) => { const r = m => sum(rows[m].filter((_, j) => j !== i), x => x.pay) / Math.max(1e-9, sum(rows[m].filter((_, j) => j !== i), x => x.veMin));
    return r('surge') / Math.max(1e-9, r('drift')); });
  const steady = SEEDS > 1 && Math.min(...loo) >= 0.8 && Math.max(...loo) <= 1.25; // no pass that rests on one seed
  const jk = SEEDS > 1 ? `; leave-one-seed-out ${Math.min(...loo).toFixed(2)}–${Math.max(...loo).toFixed(2)} ${steady ? 'in' : 'off'} band` : '';
  const iv = Number.isFinite(bi.lo) ? `${bi.lo.toFixed(2)}–${Number.isFinite(bi.hi) ? bi.hi.toFixed(2) : '∞'}, ${(100 * bi.inBand).toFixed(1)} % of ${BAND_DRAWS} draws in band, ${bi.overlaps ? 'meets' : 'misses'} it${jk}` : 'n/a';
  const found = ['drift', 'surge'].every(m => sum(rows[m], r => r.cleared) > 0), learn = tries <= 3, quick = clear <= 20;
  console.log(`${BUILD} band: Surge / Drift vein worth/min ${q.toFixed(3)} [90 % interval ${iv}] (0.8–1.25) ${band && bi.overlaps && steady ? 'ok' : 'FAIL'}; ` +
    `worth the trip in both modes ${trip ? 'ok' : 'FAIL'}; attempts a vein med ${tries} (≤ 3) ${learn ? 'ok' : 'FAIL'}; ` +
    `clear med ${clear.toFixed(1)} s (≤ 20) ${quick ? 'ok' : 'FAIL'}; veins cleared in both modes ${found ? 'ok' : 'FAIL'}`);
  const pass = band && bi.overlaps && steady && trip && learn && quick && found;
  const cleared = ['drift', 'surge'].map(m => sum(rows[m], r => r.cleared));
  console.log(`gate: temper ${temperVerdict(SEEDS, cleared, pass)} (S-94c, ${SEEDS} seeds × ${MINUTES} min, ` +
    `TEMPER_HP ${TEMPER_HP}, TEMPER_HEAT ${TEMPER_HEAT}, TEMPER_PAY ${TEMPER_PAY.calx}⬟+${TEMPER_PAY.shard}◆)`);
}
