// S-91c (M24, D-293 / D-299): the Seep gate. Per seed and mode a mid-build core (runBot route 'hook', seeps on, Anomalies,
// gel and chords off; hunters, Glitches and weather on, as a real run) mines as surgebot's mine route. Once a spring's 5×5
// has been explored it carves to the spring (the carve wakes it), then cuts a line from the spring toward the nearest seen
// ore within LINE cells (stopping beside it, so the flood reaches the ore first: D-299, a line pays twice a room), lets the
// flood run (≤ WAIT_S, while the volume still grows), then mines the ore the flood steeps (4-adjacent to it). Paths never
// dig a spring's other ring cells on the way (`g.keepCells` until the site is woken), so the carve is the bot's own choice.
// Prints per mode: springs seen / woken, lines cut, steeped worth (SEEP_BONUS × ORE_WORTH of each steeped break, any beam)
// and its share of banked worth, steeped worth / min, deaths, stuck.
// Gate (smoke, 32 seeds × 20 min): Surge ÷ Drift steeped worth / min in 0.8–1.25 with its 90 % interval meeting the band
// (huntstat.bandInterval over seeds), and springs woken in both modes (a share of 0 fails: the bot must find springs). The
// share is reported against 3–10 % (D-299's tune order: < 3 % → SEEP_BONUS 2 once; > 10 % → SEEP_REACH 30).
// Usage: node tools/seeprun.mjs [--seeds=32] [--minutes=20] [--build=mid] [--lean=<key>] [--mix] [--v]
import { runBot } from './surgebot.mjs';
import { T, MATERIAL, ORE_WORTH, SEEP_BONUS, SEEP_REACH } from '../src/config.js';
import { seepBonus, seepFootprint } from '../src/seep.js';
import { bandInterval, BAND_DRAWS } from './huntstat.mjs';

const arg = (k, d) => { const a = process.argv.find(x => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const SEEDS = Number(arg('seeds', 32)), MINUTES = Number(arg('minutes', 20)), BUILD = arg('build', 'mid'), V = process.argv.includes('--v');
const LEAN = arg('lean', null); // S-100c: a LEANINGS key (leanrun), default plain
const MIX = process.argv.includes('--mix'); // S-100c: odd seeds at 160, even at 256 (leanrun), default the new-world size
const LINE = 20, WAIT_S = 15, SKIP_S = 90, STEEP_S = 60;
const ORE = new Set([T.CRYSTAL, T.PRISM, T.LUMEN]), ALL_ORE = new Set([T.CRYSTAL, T.PRISM, T.LUMEN, T.TIDE, T.CALX]);
const N4 = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const bankWorth = b => Object.entries(ORE_WORTH).reduce((a, [k, v]) => a + (b[k] || 0) * v, 0);

/** One run: springs seen / woken, lines cut, steeped worth, banked worth. */
// S-105d1 `tour` (hallrun): { setup(g), over(g) }: any unwoken seep, seen or not, done once woken (no line, no steep);
// stop once over(g). The game rides on the result.
export function seepRun(seed, mode, build = BUILD, minutes = MINUTES, { lean = LEAN, size, tour = null } = {}) {
  let game = null, b0 = 0, cur = null, phase = '', since = 0, lastN = 0, steepW = 0;
  const st = { lines: 0, steepBreaks: 0 }, done = new Set(), skipUntil = new Map(), bad = new Set();
  const ring = s => { const W = game.world.w, o = []; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (i || j) o.push((s.y + j) * W + s.x + i); return o; };
  const steeped = i => { const w = game.world, W = w.w, x = i % W, y = (i / W) | 0;
    return ALL_ORE.has(w.cells[i]) && N4.some(([a, b]) => w.inBounds(x + a, y + b) && w.seep[(y + b) * W + x + a] && w.cells[(y + b) * W + x + a] === T.EMPTY); };
  const setup = g => {
    game = g; b0 = bankWorth(g.bank);
    g.keepCells = new Set(g.seeps.sites.filter(s => s.on).flatMap(ring)); // the carve into a ring is the bot's choice, not a path's
    const broke = g.onCellBroken.bind(g);
    g.onCellBroken = (x, y, type, crack) => { // count each steeped break as the game pays it (seepBonus, the same rule)
      const y0 = MATERIAL[type] && MATERIAL[type].yield, n = y0 && type !== T.CACHE ? seepBonus(g, x, y) : 0;
      if (n) { steepW += n * ORE_WORTH[y0.kind]; st.steepBreaks++; }
      return broke(x, y, type, crack);
    };
    if (tour) tour.setup(g);
  };
  const brain = api => {
    const g = api.g, p = g.player, w = g.world, W = w.w, t = api.now(), here = api.cellOf(p.x, p.y);
    if (tour && tour.over(g)) return 'stop';
    if (!cur) {
      if (g.cargoRoom() < 2) { if (api.bankRun() === 'skip') api.tick(p); return; }
      let bd = Infinity;
      for (const s of g.seeps.sites) {
        if (!s.on || done.has(s) || t < (skipUntil.get(s) || 0) || (tour ? s.woke : !seepFootprint(s, W).some(c => w.explored[c]))) continue;
        const d = Math.hypot(api.cx(s.spring) - p.x, api.cy(s.spring) - p.y); if (d < bd) { bd = d; cur = s; }
      }
      if (cur) { phase = 'go'; for (const c of ring(cur)) g.keepCells.delete(c); }
    }
    if (cur) {
      const s = cur;
      if (phase === 'go') {
        if (tour && s.woke) { done.add(s); cur = null; api.setGoal('', null); api.tick(p); return; } // the tour's spend: the wake
        if (here === s.spring || s.flood.length) { // woken: pick the line's end, beside the nearest seen ore
          let best = -1, bd = Infinity;
          for (let j = -LINE; j <= LINE; j++) for (let i = -LINE; i <= LINE; i++) {
            const x = s.x + i, y = s.y + j, c = y * W + x, d = Math.abs(i) + Math.abs(j);
            if (d > LINE || !w.inBounds(x, y) || !w.explored[c] || !ORE.has(w.cells[c]) || d >= bd) continue;
            bd = d; best = c;
          }
          if (best < 0) { done.add(s); cur = null; api.setGoal('', null); api.tick(p); return; }
          phase = 'line'; st.lines++; since = t;
          const bx = best % W, by = (best / W) | 0;
          api.setGoal(`line${best}`, j => j !== best && Math.abs(j % W - bx) + Math.abs(((j / W) | 0) - by) === 1);
        } else {
          api.setGoal(`spring${s.spring}`, j => j === s.spring);
          if (api.drive() === 'skip') { skipUntil.set(s, t + SKIP_S); cur = null; api.setGoal('', null); }
          return;
        }
      }
      if (phase === 'line') {
        const r = api.drive();
        if (r === 'arrived' || r === 'skip' || t - since > STEEP_S) { phase = 'wait'; since = t; lastN = s.flood.length; api.setGoal('', null); }
        return;
      }
      if (phase === 'wait') { // the flood runs SEEP_RATE cells / s; wait while it still grows
        if (s.flood.length !== lastN) { lastN = s.flood.length; since = t; }
        if (s.flood.length >= SEEP_REACH || t - since > 2) { phase = 'steep'; since = t; } else { api.tick(p); return; }
      }
      if (phase === 'steep') {
        if (t - since > STEEP_S || g.cargoRoom() < 2) { done.add(s); cur = null; api.setGoal('', null); api.tick(p); return; }
        const id = g.seeps.sites.indexOf(s) + 1; // this site's steeped ore only (the rest is the mine route's)
        api.setGoal(`steep${s.spring}`, i => !bad.has(i) && steeped(i) && N4.some(([a, b]) => w.seep[i + b * W + a] === id));
        const r = api.drive();
        if (r === 'skip') { if (api.end() < 0) { done.add(s); cur = null; } else bad.add(api.end()); api.setGoal('', null); api.tick(p); }
        else if (r === 'arrived') { for (let k = 0; k < 50; k++) api.tick(p); api.setGoal('', null); }
        return;
      }
    }
    api.setGoal('ore', i => ORE.has(w.cells[i]) && !bad.has(i));
    const r = api.drive();
    if (r === 'skip') { const e = api.end(); if (e >= 0) bad.add(e); api.setGoal('', null); api.tick(p); }
    else if (r === 'arrived') { for (let k = 0; k < 50; k++) api.tick(p); api.setGoal('', null); }
  };
  const r = runBot({ seed, route: 'hook', build, mode, minutes, anomaly: 'off', seep: 'on', lean, size: size ?? (MIX ? (seed & 1 ? 160 : 256) : undefined), setup, brain });
  const sites = game.seeps.sites.filter(s => s.on), W = game.world.w;
  return { seed, mode, seen: sites.filter(s => seepFootprint(s, W).some(c => game.world.explored[c])).length, woken: sites.filter(s => s.flood.length).length,
    steep: steepW, banked: bankWorth(game.bank) - b0, ...st, deaths: r.deaths, stuck: r.stuck, minutes: r.minutes, ...(tour ? { game } : {}) };
}

const sum = (a, f) => a.reduce((x, y) => x + f(y), 0);
if (process.argv[1].endsWith('seeprun.mjs')) main();
function main() {
  const rows = { drift: [], surge: [] };
  for (let k = 1; k <= SEEDS; k++) for (const m of ['drift', 'surge']) { const r = seepRun(k * 7919, m); rows[m].push(r); if (V) console.log(JSON.stringify(r)); }
  const rate = m => sum(rows[m], r => r.steep) / sum(rows[m], r => r.minutes), share = m => sum(rows[m], r => r.steep) / Math.max(1e-9, sum(rows[m], r => r.banked));
  for (const m of ['drift', 'surge']) {
    const R = rows[m];
    console.log(`${BUILD} ${m}: steeped worth/min ${rate(m).toFixed(2)}, banked worth/min ${(sum(R, r => r.banked) / sum(R, r => r.minutes)).toFixed(2)}, ` +
      `share ${(100 * share(m)).toFixed(1)} %, springs seen ${sum(R, r => r.seen)} woken ${sum(R, r => r.woken)}, lines ${sum(R, r => r.lines)}, ` +
      `steeped breaks ${sum(R, r => r.steepBreaks)}, deaths ${sum(R, r => r.deaths)}, stuck ${sum(R, r => r.stuck)}`);
  }
  const q = rate('surge') / Math.max(1e-9, rate('drift')), band = q >= 0.8 && q <= 1.25;
  // bandInterval pools (off / on − 1) a slot over resampled seeds: on = minutes, off = minutes + steeped worth gives worth / min;
  // Surge in its first slot, so the ratio printed is Surge ÷ Drift.
  const bi = bandInterval(rows.drift.map((r, i) => { const s = rows.surge[i];
    return { drift: { on: s.minutes, off: s.minutes + s.steep }, surge: { on: r.minutes, off: r.minutes + r.steep } }; }));
  const iv = Number.isFinite(bi.lo) ? `${bi.lo.toFixed(2)}–${Number.isFinite(bi.hi) ? bi.hi.toFixed(2) : '∞'}, ${(100 * bi.inBand).toFixed(1)} % of ${BAND_DRAWS} draws in band, ${bi.overlaps ? 'meets' : 'misses'} it` : 'n/a';
  const found = ['drift', 'surge'].every(m => share(m) > 0 && sum(rows[m], r => r.woken) > 0);
  const lo = Math.min(share('drift'), share('surge')), hi = Math.max(share('drift'), share('surge'));
  console.log(`${BUILD} band: Surge / Drift steeped worth/min ${q.toFixed(3)} [90 % interval ${iv}] (0.8–1.25) ${band && bi.overlaps ? 'ok' : 'FAIL'}; ` +
    `springs found and steeped in both modes ${found ? 'ok' : 'FAIL'}; share ${(100 * lo).toFixed(1)}–${(100 * hi).toFixed(1)} % (expect 3–10 %) ${lo >= 0.03 && hi <= 0.1 ? 'ok' : lo < 0.03 ? 'low' : 'high'}`);
  const pass = band && bi.overlaps && found;
  console.log(`gate: seep ${SEEDS < 8 ? `no verdict (${SEEDS} seeds < 8)` : pass ? 'PASS' : 'FAIL'} (S-91c, ${SEEDS} seeds × ${MINUTES} min, SEEP_BONUS ${SEEP_BONUS}, SEEP_REACH ${SEEP_REACH})`);
}
