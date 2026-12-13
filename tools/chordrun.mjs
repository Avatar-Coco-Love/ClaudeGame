// S-89c (M23, D-286): the Chord gate, in two parts.
// Solvable (deterministic, no bot): 64 seeds × both sizes, every site: from its centre the time to break the other 2–3 cells
// in turn (CHORD_HP × ring hpMul / Focus dps + TURN_S each) ≤ SOLVE_SHARE × CHORD_WINDOW_S at Beam Power L0 in the Veil and
// L2 in the Deep, and every chord cell's centre within L0 Beam Range of the centre cell's.
// Fair (bot): per seed and mode a mid-build core (runBot route 'hook', chords on, Anomalies and gel off; hunters, Glitches
// and weather on, as a real run) mines as surgebot's mine route, and once a chord cell has been explored and its cargo has
// room for the pay, it carves to the site's centre (paths never dig a chord cell: `g.keepCells`), settles, opens the
// distance-1 cells (unless a stray hit opened the window), then strikes the standing chord cells, the one nearest its aim first. Seed k beams with
// BEAM[k % 4] (Focus / Wide / Pulse / Arc researched), the same in both modes. Pulse releases on the break mark (S-90).
// Prints per mode: struck (windows opened), resolved, silenced, chord worth / banked worth, resolves by beam mode.
// Gate (smoke, 32 seeds × 20 min): resolved / struck, Surge ÷ Drift, in 0.8–1.25 with its 90 % interval meeting the band
// (huntstat.bandInterval over seeds); the chord share of banked worth is reported (expect ≤ 10 %: a find, not a farm).
// Usage: node tools/chordrun.mjs [--seeds=32] [--minutes=20] [--build=mid] [--lean=<key>] [--mix] [--solve-only] [--v]
import { runBot } from './surgebot.mjs';
import { CELL, T, RINGS, UPGRADES, ORE_WORTH, CHORD_HP, CHORD_WINDOW_S, CHORD_PAY } from '../src/config.js';
import { World } from '../src/world.js';
import { chooseSpires } from '../src/spire.js';
import { chordSites } from '../src/chord.js';
import { pulseBreaks } from '../src/beam.js';
import { bandInterval, BAND_DRAWS } from './huntstat.mjs';

const arg = (k, d) => { const a = process.argv.find(x => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const SEEDS = Number(arg('seeds', 32)), MINUTES = Number(arg('minutes', 20)), BUILD = arg('build', 'mid'), V = process.argv.includes('--v');
const LEAN = arg('lean', null); // S-100c: a LEANINGS key (leanrun), default plain
const MIX = process.argv.includes('--mix'); // S-100c: odd seeds at 160, even at 256 (leanrun), default the new-world size
export const TURN_S = 0.25, SOLVE_SHARE = 0.8, SOLVE_LEVEL = { veil: 0, deep: 2 };
export const BEAM = ['focus', 'wide', 'pulse', 'arc'], CENTRE_PX = 4, STRIKE_S = 40, SKIP_S = 90, COLLECT = 90;
const ORE = new Set([T.CRYSTAL, T.PRISM, T.LUMEN]), WALL = new Set([T.BEDROCK, T.VAULT, T.CACHE, T.SPIRE, T.FACET, T.BOSS_PLATE, T.BOSS_CORE]);
const up = id => UPGRADES.find(u => u.id === id);
const payWorth = s => Object.entries(CHORD_PAY[s.key]).reduce((a, [k, n]) => a + n * ORE_WORTH[k], 0) * s.cells.length;
const bankWorth = b => Object.entries(ORE_WORTH).reduce((a, [k, v]) => a + (b[k] || 0) * v, 0);

/** The deterministic part: worst strike time / window share and worst reach over 64 seeds × both sizes. */
export function solvable(seeds = 64) {
  let worst = 0, reach = 0, sites = 0, at = '';
  for (const size of [160, 256]) for (let s = 1; s <= seeds; s++) {
    const seed = s * 7919, w = new World(seed, [], size);
    for (const q of chordSites(w, chooseSpires(seed, null, null, size))) {
      sites++;
      const dps = up('beam').value(SOLVE_LEVEL[q.key]), hp = CHORD_HP * RINGS[q.ring].hpMul;
      const t = (q.cells.length - 1) * (hp / dps + TURN_S), share = t / CHORD_WINDOW_S;
      if (share > worst) { worst = share; at = `${size}/${seed} ${q.key} ${q.cells.length} cells ${t.toFixed(2)} s`; }
      for (const c of q.cells) reach = Math.max(reach, Math.hypot(c % w.w - q.x, Math.floor(c / w.w) - q.y) * CELL);
    }
  }
  return { sites, worst, reach, at, ok: worst <= SOLVE_SHARE && reach <= up('range').value(0) };
}

/** One run: chord states and worth, banked worth, the beam mode. */
// S-105d1 `tour` (hallrun): { setup(g), over(g) }: any standing chord, seen or not; stop once over(g). The game rides on the result.
export function chordRun(seed, mode, beam, build = BUILD, minutes = MINUTES, { lean = LEAN, size, tour = null } = {}) {
  let game = null, b0 = 0, cur = null, phase = '', since = 0, hold = 0;
  const skipUntil = new Map(), bad = new Set(), st = { tries: 0, gaveUp: 0 };
  const setup = g => {
    game = g; b0 = bankWorth(g.bank);
    if (beam !== 'focus') g.research[beam] = true;
    g.beamMode = beam;
    g.keepCells = new Set(g.chords.sites.filter(s => s.on).flatMap(s => s.cells)); // paths go round chord cells, never through
    if (tour) tour.setup(g);
  };
  const brain = api => {
    const g = api.g, p = g.player, w = g.world, W = w.w, t = api.now(), here = api.cellOf(p.x, p.y);
    if (tour && tour.over(g)) return 'stop';
    if (cur && cur.state !== 0 && phase !== 'collect') { phase = 'collect'; hold = COLLECT; } // resolved (pay to pull in) or silenced
    if (cur && phase === 'collect') { api.tick(p); if (--hold <= 0) { cur = null; phase = ''; api.setGoal('', null); } return; }
    if (!cur) {
      if (g.cargoRoom() < 2) { if (api.bankRun() === 'skip') api.tick(p); return; }
      let bd = Infinity;
      for (const s of g.chords.sites) {
        if (!s.on || s.state !== 0 || t < (skipUntil.get(s) || 0) || (!tour && !s.cells.some(c => w.explored[c]))) continue;
        const d = Math.hypot(api.cx(s.y * W + s.x) - p.x, api.cy(s.y * W + s.x) - p.y); if (d < bd) { bd = d; cur = s; }
      }
      if (cur && g.cargoRoom() < Object.values(CHORD_PAY[cur.key])[0] * cur.cells.length) { cur = null; if (api.bankRun() === 'skip') api.tick(p); return; }
      if (cur) { phase = 'go'; st.tries++; }
    }
    if (cur) {
      const s = cur, centre = s.y * W + s.x, mid = { x: api.cx(centre), y: api.cy(centre) };
      if (phase === 'go') {
        if (here === centre) { phase = 'strike'; since = t; api.setGoal('', null); }
        else {
          api.setGoal(`chord${centre}`, j => j === centre);
          if (api.drive() === 'skip') { skipUntil.set(s, t + SKIP_S); cur = null; api.setGoal('', null); }
          return;
        }
      }
      if (t - since > STRIKE_S) { st.gaveUp++; skipUntil.set(s, Infinity); cur = null; api.tick(p); return; }
      if (Math.hypot(mid.x - p.x, mid.y - p.y) >= CENTRE_PX) { api.tick(mid); return; } // settle on the centre first
      let aim = null; // the distance-1 cells first (the approach; skipped once a window is open), then the chord cells nearest the aim
      for (let dy = -1; dy <= 1 && !aim && s.open === null; dy++) for (let dx = -1; dx <= 1 && !aim; dx++) {
        const c = centre + dy * W + dx, ty = w.cells[c];
        if ((dx || dy) && ty !== T.EMPTY && !WALL.has(ty)) aim = c;
      }
      if (!aim) {
        let ba = Infinity;
        for (const c of s.cells) {
          if (w.cells[c] !== T.CHORD) continue;
          const a = Math.abs(Math.atan2(Math.sin(Math.atan2(api.cy(c) - p.y, api.cx(c) - p.x) - p.angle), Math.cos(Math.atan2(api.cy(c) - p.y, api.cx(c) - p.x) - p.angle)));
          if (a < ba) { ba = a; aim = c; }
        }
      }
      if (aim !== null && pulseBreaks(g) > 0) { api.tick(p); return; } // S-90: Pulse lets go on the break mark (the aim held, fire off)
      api.tick(mid, aim === null ? null : { x: api.cx(aim), y: api.cy(aim) });
      return;
    }
    api.setGoal('ore', i => ORE.has(w.cells[i]) && !bad.has(i));
    const r = api.drive();
    if (r === 'skip') { const e = api.end(); if (e >= 0) bad.add(e); api.setGoal('', null); api.tick(p); }
    else if (r === 'arrived') { for (let k = 0; k < 50; k++) api.tick(p); api.setGoal('', null); }
  };
  const r = runBot({ seed, route: 'hook', build, mode, minutes, anomaly: 'off', chord: 'on', lean, size: size ?? (MIX ? (seed & 1 ? 160 : 256) : undefined), setup, brain });
  const sites = game.chords.sites.filter(s => s.on);
  const resolved = sites.filter(s => s.state === 1), silenced = sites.filter(s => s.state === 2);
  return { seed, mode, beam, struck: resolved.length + silenced.length, resolved: resolved.length, silenced: silenced.length,
    chordW: resolved.reduce((a, s) => a + payWorth(s), 0), banked: bankWorth(game.bank) - b0, ...st, deaths: r.deaths, stuck: r.stuck, minutes: r.minutes, ...(tour ? { game } : {}) };
}

const sum = (a, f) => a.reduce((x, y) => x + f(y), 0);
if (process.argv[1].endsWith('chordrun.mjs')) main();
function main() {
  const sv = solvable();
  console.log(`solvable: ${sv.sites} sites, worst strike ${(100 * sv.worst).toFixed(1)} % of the ${CHORD_WINDOW_S} s window (≤ ${100 * SOLVE_SHARE} %; ${sv.at}), ` +
    `reach ${sv.reach.toFixed(1)} px (≤ ${up('range').value(0)}) ${sv.ok ? 'ok' : 'FAIL'}`);
  if (process.argv.includes('--solve-only')) return;
  const rows = { drift: [], surge: [] };
  for (let k = 1; k <= SEEDS; k++) for (const m of ['drift', 'surge']) { const r = chordRun(k * 7919, m, BEAM[k % BEAM.length]); rows[m].push(r); if (V) console.log(JSON.stringify(r)); }
  const rate = m => sum(rows[m], r => r.resolved) / Math.max(1, sum(rows[m], r => r.struck));
  const share = m => sum(rows[m], r => r.chordW) / Math.max(1e-9, sum(rows[m], r => r.banked));
  for (const m of ['drift', 'surge']) {
    const R = rows[m], by = BEAM.map(b => `${b} ${sum(R.filter(r => r.beam === b), r => r.resolved)}/${sum(R.filter(r => r.beam === b), r => r.struck)}`).join(', ');
    console.log(`${BUILD} ${m}: struck ${sum(R, r => r.struck)}, resolved ${sum(R, r => r.resolved)} (${(100 * rate(m)).toFixed(1)} %), silenced ${sum(R, r => r.silenced)}, ` +
      `tries ${sum(R, r => r.tries)} (gave up ${sum(R, r => r.gaveUp)}), chord share ${(100 * share(m)).toFixed(1)} % of banked worth ` +
      `(${(sum(R, r => r.banked) / sum(R, r => r.minutes)).toFixed(2)} / min), by beam ${by}, deaths ${sum(R, r => r.deaths)}, stuck ${sum(R, r => r.stuck)}`);
  }
  const q = rate('surge') / Math.max(1e-9, rate('drift')), band = q >= 0.8 && q <= 1.25;
  // bandInterval pools (off / on − 1) a slot over resampled seeds: on = struck, off = struck + resolved gives Σ resolved / Σ struck;
  // Surge in its first slot, so the ratio printed is Surge ÷ Drift.
  const bi = bandInterval(rows.drift.map((r, i) => { const s = rows.surge[i];
    return { drift: { on: s.struck, off: s.struck + s.resolved }, surge: { on: r.struck, off: r.struck + r.resolved } }; }));
  const iv = Number.isFinite(bi.lo) ? `${bi.lo.toFixed(2)}–${Number.isFinite(bi.hi) ? bi.hi.toFixed(2) : '∞'}, ${(100 * bi.inBand).toFixed(1)} % of ${BAND_DRAWS} draws in band, ${bi.overlaps ? 'meets' : 'misses'} it` : 'n/a';
  const shareMax = Math.max(share('drift'), share('surge'));
  console.log(`${BUILD} band: Surge / Drift resolved per struck ${q.toFixed(3)} [90 % interval ${iv}] (0.8–1.25) ${band && bi.overlaps ? 'ok' : 'FAIL'}; ` +
    `chord share ${(100 * shareMax).toFixed(1)} % (expect ≤ 10 %) ${shareMax <= 0.1 ? 'ok' : 'high'}`);
  const pass = sv.ok && band && bi.overlaps;
  console.log(`gate: chord ${SEEDS < 8 ? `no verdict (${SEEDS} seeds < 8)` : pass ? 'PASS' : 'FAIL'} (S-89c, ${SEEDS} seeds × ${MINUTES} min, CHORD_HP ${CHORD_HP}, CHORD_WINDOW_S ${CHORD_WINDOW_S})`);
}
