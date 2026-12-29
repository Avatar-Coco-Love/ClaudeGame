// S-74a (M17, D-200): the Hunters gate. Per seed, ring and mode, the surgebot mine route runs `--minutes` at the top build
// from a cleared pad mid-ring with a Relay on it (biomefoe's setup: a top-build player banks out there), mining only that
// ring's ore, once with hunters (Tracers + Pincer pairs) and once without (`hunt.off`). The ring's own creature, weather,
// Anomalies and lairs are off, so the gap is the hunters'. Haul = ◆-equivalent banked + carried (biomefoe's WEIGHT).
// Time cost = haul without / with − 1: how much longer the same haul takes with hunters (Drift: theft; Surge: damage +
// recovery). Gate 1: Drift cost / Surge cost in 0.8–1.25 over GATE_SEEDS seeds (D-158's two-faces rule; pooled, D-202).
// Gate 2 (reach): at each Tracer spawn a ghost Glitch is flown from the same spot at the frozen core (D-017's beeline and
// give-up, the tier's Glitch speed); Tracers make first contact on ≥ 80 % of spawns, the ghost on < 30 %.
// S-74b (D-201): natural Glitches off in all runs (--glitches=on restores them); one Auto Echo row per ring and mode (--no-echo).
// S-74b2 (D-202): Surge hauls pay hull debt (below); gate 1 is pooled over the rings run, with a per-ring floor.
// S-77b (D-208, D-213) --decoy: a third run per seed with hunters on, where the bot drops a Decoy on its own cell (never
// walking to place one) the first time each hunter is within DECOY_SEE cells. S-77b2 (D-218): the stock comes from the
// Nexus Lure level (built at the start, LURE_COST ▲ once, printed, not charged per run), refilled by the game whenever
// an item banks (D-220); no per-use price; a lured hunter never touches the core (the game does it). Gate: pooled per mode, the hunter
// cost with Decoys is ≥ 25 % below today's; Drift / Surge saving in 0.8–1.25 (D-158); floor: pooled cost with Decoys > 0
// in each mode (hunters still matter; D-218 replaces D-213's per-ring floor).
// S-78b (M19, D-229) --feint: per ring and mode, the same seeds with the second slot kept a Tracer (`hunt.slot`
// 'off', today's slot before S-78a) and with Wide / Arc as the beam (Feint in). Report: Feints spawned, reads, dashes, pinned;
// kill rate (killed / spawned) of Feints vs Tracers; time cost with the Tracer slot vs with the Feint. The bot aims as
// ever (no new skill: a player who ignores the tell). S-78b2 (D-230) bound, pooled per mode over the rings (Focus runs;
// a row holds ~12 Feints, one kill = 8 points): the Feint's kill rate > 0 and ≤ the Tracer's + FEINT_KILL_SLACK. The M17
// gate lines above already run with the Feint in. No Feint spawned: no verdict. --slot=live|off: other slot rules (hooks; 'alt' is the default, S-78b2b, D-236).
// S-78d (D-234): the bound is smoke's on the D-206 run (`feint` in the gate line); 'n/a' only while slot 'live' spawns none.
// S-79c (M20, D-245) --weave: a fourth run per seed with hunters on, where the bot (no new skill) weaves the first time
// each hunter is in sight and ≤ WEAVE_SEE cells: ≤ WEAVE_BOT woven cells on the line to it, nearest its middle first
// (layWoven, paid from cargo like the beam). Rows per ring and mode: cells laid, ◆ spent, hunter cost with / without the
// Weave, hunters sealed (`e.sealed` seen) and how many of those later reached the core. Bounds (reported, not gated:
// S-79d2 read them out of band at 32 seeds, D-262; a report since D-264, where S-85 gives a self-opened cell's ◆ back; '◆ refunded' adds the saving with the cells' ◆ given back): saving > 0 in each mode, Drift / Surge saving in 0.8–1.25 (D-158), pooled cost with the Weave > 0 in each mode,
// sealed hunters that later reach the core > 0 (a delay, not a delete).
// S-79d1 (D-248) --why: per-contact trace rows (whytrace.mjs) for the plain and the Weave runs, and a haul row; --seed=k one seed.
// --threads=n (D-523): the runs are dealt out to n worker threads (1); the output is the same to the last digit (tracer.cjs checks it).
// Usage: node tools/huntrun.mjs [--threads=1] [--rings=deep,shoal,kiln] [--seeds=8] [--minutes=10] [--mode=drift,surge] [--build=mid|max|start] [--glitches=on] [--no-echo] [--decoy] [--feint] [--weave] [--why] [--seed=k] [--v]
import { runBot, RETREAT } from './surgebot.mjs';
import { Worker, isMainThread, parentPort } from 'worker_threads';
import { CELL, KILN_RING, UNDERTOW_RING, ORE_KIND, GLITCH_R, GLITCH_PROGRESS_PX, GLITCH_GIVE_UP_S, TRACER_SPEED, DECOY_STOCK, LURE_COST, WEAVE_COST } from '../src/config.js';
import { tryPlace, placeRefusal, relayAt } from '../src/craft.js';
import { sinkAt } from '../src/heatsink.js';
import { wardAt } from '../src/ward.js';
import { decoyAt } from '../src/decoy.js';
import { moveBody } from '../src/body.js';
import { fieldAt } from '../src/flow.js';
import { echoDoing } from '../src/echo.js';
import { spread, floorCheck, powerCheck, bandInterval, BAND_DRAWS } from './huntstat.mjs';
import { wasKilled } from '../src/hunter.js';
import { layWoven, weaveRefusal } from '../src/weave.js';
import { whyTrace, whyRow } from './whytrace.mjs';
const GATE_SEEDS = 8; // B-092 / D-155: the seed count gate verdicts are defined on (biomefoe.mjs runs on import)

const arg = (k, d) => { const a = process.argv.find(x => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const RINGS = { deep: { ring: 2, ore: ['shard', 'prism', 'lumen'] }, shoal: { ring: UNDERTOW_RING, ore: ['shard', 'prism', 'tide'] }, kiln: { ring: KILN_RING, ore: ['shard', 'prism', 'calx'] } };
const rings = arg('rings', 'deep,shoal,kiln').split(','), seeds = Number(arg('seeds', GATE_SEEDS)), minutes = Number(arg('minutes', 10));
const modes = arg('mode', 'drift,surge').split(','), BUILD = arg('build', 'mid'), V = process.argv.includes('--v');
const DECOY = process.argv.includes('--decoy'), DECOY_SEE = 12; // S-77b: the Decoy run (see above)
const ONLY = +arg('seed', 0); // S-79d1: one seed of the set, to trace it
if (ONLY && !(ONLY >= 1 && ONLY <= seeds)) throw new Error(`--seed=${ONLY}: not one of the ${seeds} seeds`); // B-125
const N = ONLY ? 1 : seeds; // B-125: runs per row (per-run means divide by this)
const WHY = process.argv.includes('--why'); // S-79d1: per-contact trace rows for the plain and the Weave runs (whytrace.mjs)
const WEAVE = process.argv.includes('--weave'), WEAVE_SEE = 8, WEAVE_BOT = 2; // S-79c: the Weave run (see above)
const FEINT = process.argv.includes('--feint'), SLOT = arg('slot', 'alt'); // S-78b: the Feint measure; --slot=alt (B-117, D-229)
const ECHO = !process.argv.includes('--no-echo'); // S-74b: the Auto Echo row (report); --no-echo skips it
const GLITCHES = arg('glitches', 'off') === 'on'; // S-74b (D-201): Surge's Glitches off by default, so the gap is the hunters'
const WEIGHT = { shard: 1, prism: 4, lumen: 4, tide: 12, calx: 12 };
const worth = o => Object.entries(o).reduce((a, [k, n]) => a + (WEIGHT[k] || 0) * n, 0);

/** A Glitch from (x, y) at the tier's speed, flown at a core frozen where it is: does it touch before giving up? */
export function ghostReaches(world, x, y, speed, core) {
  const e = { x, y, r: GLITCH_R, vx: 0, vy: 0 }, dt = 1 / 60;
  let best = Infinity, stall = 0;
  for (let t = 0; t < 60; t += dt) {
    const dx = core.x - e.x, dy = core.y - e.y, d = Math.hypot(dx, dy) || 1;
    if (d < e.r + core.r) return true;
    e.vx += (dx / d * speed - e.vx) * Math.min(1, dt * 3); e.vy += (dy / d * speed - e.vy) * Math.min(1, dt * 3);
    moveBody(world, e, e.vx * dt, e.vy * dt);
    const gd = Math.hypot(core.x - e.x, core.y - e.y);
    if (!(gd > best - GLITCH_PROGRESS_PX)) { best = gd; stall = 0; } else if ((stall += dt) >= GLITCH_GIVE_UP_S) return false;
  }
  return false;
}

function run(seed, mode, ringKey, hunters, echo = false, decoy = false, { slot = true, beam = 'focus', weave = false } = {}) {
  const R = RINGS[ringKey], ore = new Set(R.ore); let game = null;
  const cued = new Set(); let used = 0, lured = 0;
  const wcued = new Set(), sealed = new Map(); let laid = 0; // S-79c
  const seen = new Set(), spawns = []; let ticks = 0, defend = 0;
  const why = WHY && hunters && !echo && !decoy && slot && beam === 'focus' ? whyTrace() : null; // S-79d1: plain + Weave runs
  const setup = g => {
    game = g; const w = g.world;
    if (why) why.setup(g);
    g.burrow.off = true; g.swarm.off = true; // the ring's own creature has its gate (biomefoe); this one is the hunters'
    if (!hunters) g.hunt.off = true;
    g.hunt.slot = slot ? SLOT : 'off'; // S-78b: 'off' = the second slot stays a Tracer
    if (beam !== 'focus') { g.research[beam] = true; g.beamMode = beam; } // S-78b: the Wide / Arc rows
    if (echo) g.echoOrder = 'auto'; // S-74b: the Echo row (reported, not gated): Auto's Defend share with hunters on
    if (!GLITCHES) g.spawnTimer = Infinity; // no natural Glitches: their deaths swamp the hunters' cost (seed noise ±10 %)
    const cells = []; for (let i = 0; i < w.w * w.h; i++) if (w.rings[i] === R.ring) cells.push(Math.hypot(i % w.w - w.cx, ((i / w.w) | 0) - w.cy));
    cells.sort((a, b) => a - b); const d = cells[cells.length >> 1];
    let best = null, bd = -1;
    for (let k = 0; k < 16; k++) {
      const a = k * Math.PI / 8, x = Math.round(w.cx + Math.cos(a) * d), y = Math.round(w.cy + Math.sin(a) * d);
      const far = Math.min(...[...w.vaults, ...g.spires].map(v => Math.hypot(v.x - x, v.y - y)));
      if (w.ring(x, y) === R.ring && far > bd) { bd = far; best = { x, y }; }
    }
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) w.destroy(best.x + dx, best.y + dy);
    Object.assign(g.player, { x: (best.x + 0.5) * CELL, y: (best.y + 0.5) * CELL, vx: 0, vy: 0 });
    g.craft.relay = 1; g.craft.last = 'relay'; tryPlace(g);
    g.bank0 = { ...g.bank };
    if (decoy) { g.nexusLevels.lure = 1; g.craft.decoy = DECOY_STOCK; } // S-77b2: Lure built (its ▲ is printed once, not charged)
  };
  // S-77b: a hunter first within DECOY_SEE cells cues a Decoy on the core's cell, once the cell takes one (not on a Relay's pad)
  const lure = g => {
    const p = g.player;
    for (const e of g.hunters) if (e.lure && g.decoys.includes(e.lure)) lured += 1 / 60;
    const near = g.hunters.filter(e => !cued.has(e) && Math.hypot(e.x - p.x, e.y - p.y) <= DECOY_SEE * CELL);
    if (!near.length || g.craft.decoy < 1) return;
    const ok = !(relayAt(g) || sinkAt(g) || wardAt(g) || decoyAt(g) || placeRefusal(g, 'decoy')) && (g.craft.last = 'decoy') && tryPlace(g);
    if (ok) { used++; for (const e of near) cued.add(e); }
  };
  // S-79c: a hunter first in sight (a clear ray) and ≤ WEAVE_SEE cells: weave ≤ WEAVE_BOT cells on the line to it, middle first
  const weaveAt = g => {
    const p = g.player, w = g.world;
    for (const e of g.hunters) {
      if (e.sealed && !sealed.has(e)) sealed.set(e, !!e.met); // met before the seal: not 'later'
      if (wcued.has(e)) continue;
      const dx = e.x - p.x, dy = e.y - p.y, d = Math.hypot(dx, dy);
      if (d > WEAVE_SEE * CELL || d < CELL) continue;
      const hit = w.raycast(p.x, p.y, dx / d, dy / d, d);
      if (hit && hit.dist < d - CELL / 2) continue; // not in sight yet
      wcued.add(e);
      const line = [], keys = new Set();
      for (let t = CELL; t < d - CELL / 2; t += CELL / 4) {
        const x = Math.floor((p.x + dx / d * t) / CELL), y = Math.floor((p.y + dy / d * t) / CELL), k = y * w.w + x;
        if (!keys.has(k)) { keys.add(k); line.push({ x, y, m: Math.abs(t - d / 2) }); }
      }
      line.sort((a, b) => a.m - b.m);
      let n = 0;
      for (const c of line) if (n < WEAVE_BOT && !weaveRefusal(g, c.x, c.y)) { layWoven(g, c.x, c.y); n++; laid++; }
    }
  };
  const onTick = (g, dt, bot) => {
    if (why) why.tick(g, dt, bot);
    if (decoy) lure(g);
    if (weave) weaveAt(g);
    if (g.echo) { ticks++; if (echoDoing(g, g.echo) === 'defend') defend++; }
    for (const e of g.hunters) if (!seen.has(e)) { // a new hunter: fly its ghost Glitch now
      seen.add(e); const p = g.player;
      spawns.push({ e, kind: e.hunter, ghost: e.hunter === 'tracer' || e.hunter === 'feint' ? ghostReaches(g.world, e.x, e.y, e.speed / TRACER_SPEED, { x: p.x, y: p.y, r: p.r }) : null });
    }
    for (const s of spawns) if (!s.end) { // how each one ended before contact: beamed down, gave up (stall), off the field
      const e = s.e;
      if (e.met) s.end = 'met';
      else if (e.fade !== undefined) s.end = e.part ? 'parted' : g.flow && fieldAt(g.flow, Math.floor(e.x / CELL), Math.floor(e.y / CELL)) >= 0 ? 'stall' : 'off';
      else if (!g.hunters.includes(e)) s.end = wasKilled(g, e) ? 'killed' : 'lost'; // B-118: a core death clears the list
    }
  };
  const r = runBot({ seed, route: 'mine', build: BUILD, mode, minutes, weather: 'off', anomaly: 'off', echo, setup, onTick,
    ore: i => game.world.rings[i] === R.ring && ore.has(ORE_KIND[game.world.cells[i]]) });
  const banked = {}; for (const k in game.bank) banked[k] = game.bank[k] - (game.bank0[k] || 0);
  // Reach is judged on Tracers that met the core or gave up; one beamed down on its way says nothing about its path.
  const tr = spawns.filter(s => s.ghost !== null && (s.end === 'met' || s.end === 'stall' || s.end === 'off')), ends = {};
  for (const s of spawns) { const k = `${s.ghost === null ? 'pincer' : s.kind} ${s.end || 'alive'}`; ends[k] = (ends[k] || 0) + 1; }
  const kinds = {}; // S-78b: spawned / killed per kind (killed: beamed down before or after contact; B-118: hp ≤ 0, so one
  // cleared by a core death or the ending is not a kill)
  for (const s of spawns) { const o = kinds[s.kind] || (kinds[s.kind] = { n: 0, killed: 0 }); o.n++; if (wasKilled(game, s.e)) o.killed++; }
  const sealedMet = [...sealed].filter(([e, was]) => e.met && !was).length; // sealed, then reached the core
  return { ...r, why: why ? why.out : null, haul: worth(banked) + worth(game.cargo), used, lured, kinds, laid, sealed: sealed.size, sealedMet,  hunt: { ...game.hunt }, ticks, defend, tracers: tr.length, met: tr.filter(s => s.end === 'met').length,
    ghost: tr.filter(s => s.ghost).length, blind: tr.filter(s => !s.ghost).length, blindMet: tr.filter(s => !s.ghost && s.end === 'met').length, ends };
}

// A worker only runs what it is dealt; the await keeps it out of everything below, and the main thread ends it.
if (!isMainThread) { parentPort.on('message', ({ i, job }) => parentPort.postMessage({ i, row: run(...job) })); parentPort.postMessage({}); await new Promise(() => {}); }
/** Every job (run's arguments) → its row, in the jobs' order, on `threads` workers (1: here). */
async function runAll(jobs, threads) {
  if (!(threads > 1)) return jobs.map(job => run(...job));
  const rows = new Array(jobs.length); let next = 0, left = jobs.length;
  const pool = Array.from({ length: Math.min(threads, jobs.length) }, () => new Worker(new URL(import.meta.url), { argv: process.argv.slice(2) }));
  try {
    await new Promise((resolve, reject) => { for (const w of pool) {
      w.on('error', reject); w.on('exit', code => { if (left) reject(new Error(`huntrun: a worker ended with ${left} runs to go (${code})`)); });
      w.on('message', ({ i, row }) => { if (i !== undefined) { rows[i] = row; if (!--left) { resolve(); return; } } if (next < jobs.length) { w.postMessage({ i: next, job: jobs[next] }); next++; } });
    } });
  } finally { await Promise.all(pool.map(w => w.terminate())); }
  return rows;
}

const sum = (rows, f) => rows.reduce((x, y) => x + f(y), 0);
const ends = rows => { const o = {}; for (const r of rows) for (const k in r.ends) o[k] = (o[k] || 0) + r.ends[k]; return Object.keys(o).sort().map(k => `${k} ${o[k]}`).join(' / '); };
const pct = c => `${(100 * c).toFixed(1)} %`;
const tot = { tracers: 0, met: 0, ghost: 0, blind: 0, blindMet: 0 }, cost = {}, pool = {}, costSe = {};
// S-74b2 (D-202) hull debt: a Surge run that ends below full hull has not paid its retreat yet. It owes the hull deficit
// / (1 − RETREAT) heal trips, each priced at the ring's mean trip (s, over its Surge runs with and without hunters; a ring
// with no trip takes the mean over all rings run), and its haul is scaled by run time / (run time + owed).
const debt = (rows, trip) => { for (const r of rows) { r.owed = (1 - Math.min(1, r.hull)) / (1 - RETREAT) * trip; r.haul = r.raw * minutes * 60 / (minutes * 60 + r.owed); } };
const runs = {}, dpool = {}, fpool = {}, wpool = {}, FEINT_KILL_SLACK = 0.05, jobs = [], into = [];
for (const ringKey of rings) for (const mode of modes) {
  const on = [], off = [], dec = [], tr = [], wv = [], fb = { wide: [], arc: [] };
  const job = (rows, k, ...how) => { jobs.push([k * 7919, mode, ringKey, ...how]); into.push(rows); };
  for (let k = 1; k <= seeds; k++) {
    if (ONLY && k !== ONLY) continue; // S-79d1: --seed=k runs only the k-th seed (k × 7919)
    job(on, k, true); job(off, k, false);
    if (DECOY) job(dec, k, true, false, true);
    if (WEAVE) job(wv, k, true, false, false, { weave: true }); // S-79c
    if (FEINT) { job(tr, k, true, false, false, { slot: false }); for (const b of ['wide', 'arc']) job(fb[b], k, true, false, false, { beam: b }); }
  }
  runs[`${ringKey} ${mode}`] = { on, off, dec, tr, wv, fb };
}
(await runAll(jobs, +arg('threads', 1))).forEach((row, i) => into[i].push(row));
for (const { on, off, dec, tr, wv } of Object.values(runs)) for (const r of [...on, ...off, ...dec, ...tr, ...wv]) r.raw = r.haul;
const surge = rings.flatMap(k => runs[`${k} surge`] ? [...runs[`${k} surge`].on, ...runs[`${k} surge`].off] : []);
const tripAll = sum(surge, r => r.healS) / Math.max(1, sum(surge, r => r.trips));
for (const ringKey of rings) {
  cost[ringKey] = {}; costSe[ringKey] = {};
  for (const mode of modes) {
    const { on, off, dec, tr, wv, fb } = runs[`${ringKey} ${mode}`];
    let note = '';
    if (mode === 'surge') {
      const both = [...on, ...off], n = sum(both, r => r.trips), trip = n ? sum(both, r => r.healS) / n : tripAll;
      debt([...both, ...dec, ...tr, ...wv], trip); // the Decoy (and S-78b Tracer-slot) runs pay the same trip price (it is the ring's, measured without them)
      note = `, hull debt: end hull with ${(sum(on, r => r.hull) / N).toFixed(2)} / without ${(sum(off, r => r.hull) / N).toFixed(2)}, trip ${trip.toFixed(0)} s (${n ? `${n} trips` : 'all rings'}), ` +
        `owed with ${(sum(on, r => r.owed) / N).toFixed(0)} s / without ${(sum(off, r => r.owed) / N).toFixed(0)} s, cost before debt ${pct(sum(off, r => r.raw) / Math.max(1e-9, sum(on, r => r.raw)) - 1)}`;
    }
    for (const [i, a] of on.entries()) if (V) console.log(JSON.stringify({ seed: (i + 1) * 7919, ring: ringKey, mode, on: { haul: a.haul, hull: a.hull, trips: a.trips, deaths: a.deaths, hunt: a.hunt }, off: { haul: off[i].haul, hull: off[i].hull, deaths: off[i].deaths } }));
    cost[ringKey][mode] = sum(off, r => r.haul) / Math.max(1e-9, sum(on, r => r.haul)) - 1;
    pool[mode] = pool[mode] || { on: 0, off: 0 }; pool[mode].on += sum(on, r => r.haul); pool[mode].off += sum(off, r => r.haul);
    for (const k in tot) tot[k] += sum(on, r => r[k]);
    const sp = spread(on.map((r, i) => off[i].haul / Math.max(1e-9, r.haul) - 1)); // S-79d1b2: per-seed sd and the standard error
    costSe[ringKey][mode] = sp.se; // S-79d1b3: the floor reads it
    console.log(`${ringKey} ${mode}: time cost ${pct(cost[ringKey][mode])} ± ${pct(sp.se)} (sd ${pct(sp.sd)} a seed) (◆-eq/min with ${(sum(on, r => r.haul) / N / minutes).toFixed(1)}, without ${(sum(off, r => r.haul) / N / minutes).toFixed(1)}), ` +
      `hunters ${sum(on, r => r.hunt.spawned)} (pairs ${sum(on, r => r.hunt.pairs)}), reached ${sum(on, r => r.hunt.reached)}, gave up ${sum(on, r => r.hunt.gaveUp)}, kills ${sum(on, r => r.hunt.kills)}, taken ${sum(on, r => r.hunt.taken)}, ` +
      `Tracers met ${sum(on, r => r.met)}/${sum(on, r => r.tracers)} (ghost Glitch ${sum(on, r => r.ghost)}), ends ${ends(on)}, deaths with ${sum(on, r => r.deaths)} / without ${sum(off, r => r.deaths)}, stuck ${sum(on, r => r.stuck) + sum(off, r => r.stuck)}${note}`);
    if (DECOY) { // S-77b: the same seeds with Decoys (S-77b2: no per-use price)
      const used = sum(dec, r => r.used), cd = sum(off, r => r.haul) / Math.max(1e-9, sum(dec, r => r.haul)) - 1;
      dpool[mode] = (dpool[mode] || 0) + sum(dec, r => r.haul);
      console.log(`${ringKey} ${mode} + Decoys: time cost ${pct(cd)} (without Decoys ${pct(cost[ringKey][mode])}), Decoys used ${used} (${(used / N).toFixed(1)}/run), ` +
        `lured ${(sum(dec, r => r.lured) / Math.max(1, used)).toFixed(1)} hunter-s per Decoy, ` +
        `taken ${sum(dec, r => r.hunt.taken)} (without ${sum(on, r => r.hunt.taken)}), deaths ${sum(dec, r => r.deaths)}`);
    }
    if (WEAVE) { // S-79c: the same seeds with the bot weaving at each hunter's first sight
      const cw = sum(off, r => r.haul) / Math.max(1e-9, sum(wv, r => r.haul)) - 1, laid = sum(wv, r => r.laid);
      const wp = wpool[mode] || (wpool[mode] = { haul: 0, free: 0, sealed: 0, met: 0 }); wp.haul += sum(wv, r => r.haul); wp.free += sum(wv, r => r.haul) + laid * WEAVE_COST * WEIGHT.shard; wp.sealed += sum(wv, r => r.sealed); wp.met += sum(wv, r => r.sealedMet);
      console.log(`${ringKey} ${mode} + Weave: time cost ${pct(cw)} (without the Weave ${pct(cost[ringKey][mode])}), cells laid ${laid} (${(laid / N).toFixed(1)}/run), ` +
        `◆ spent ${laid * WEAVE_COST}, hunters ${sum(wv, r => r.hunt.spawned)}, sealed ${sum(wv, r => r.sealed)} (later reached the core ${sum(wv, r => r.sealedMet)}), ` +
        `taken ${sum(wv, r => r.hunt.taken)} (without ${sum(on, r => r.hunt.taken)}), deaths ${sum(wv, r => r.deaths)}`);
    }
    if (WHY) { // S-79d1: the per-contact trace, plain runs and (with --weave) Weave runs
      console.log(whyRow(`${ringKey} ${mode} why plain`, on.map(r => r.why), sum(on, r => r.trips)));
      if (WEAVE) { // and the haul side: raw haul, owed s, cells mined, the seeds where the Weave hauls less (the 3 worst)
        console.log(whyRow(`${ringKey} ${mode} why Weave`, wv.map(r => r.why), sum(wv, r => r.trips)));
        const q = wv.map((r, i) => ({ s: r.seed, q: r.haul / Math.max(1e-9, on[i].haul) })).sort((a, b) => a.q - b.q), f = (rows, k) => sum(rows, r => r[k] || 0).toFixed(0);
        console.log(`${ringKey} ${mode} why haul: raw with ${f(on, 'raw')} / Weave ${f(wv, 'raw')}, owed s ${f(on, 'owed')} / ${f(wv, 'owed')}, ` +
          `the Weave hauls less on ${q.filter(x => x.q < 1).length}/${q.length} seeds, median ${q[q.length >> 1].q.toFixed(3)}, worst ${q.slice(0, 3).map(x => `${x.s} ${x.q.toFixed(2)}`).join(' / ')}`);
      }
    }
    if (FEINT) { // S-78b: the Feint measure (report + bounds); Wide / Arc rows are reported, the bounds are Focus's
      const kr = (rows, k) => { const n = sum(rows, r => (r.kinds[k] || {}).n || 0); return { n, rate: sum(rows, r => (r.kinds[k] || {}).killed || 0) / Math.max(1, n) }; };
      const f = kr(on, 'feint'), t = kr(on, 'tracer'), ct = sum(off, r => r.haul) / Math.max(1e-9, sum(tr, r => r.haul)) - 1;
      const fp = fpool[mode] || (fpool[mode] = { fn: 0, fk: 0, tn: 0, tk: 0 }); fp.fn += f.n; fp.fk += f.rate * f.n; fp.tn += t.n; fp.tk += t.rate * t.n;
      const h = k => sum(on, r => r.hunt[k]);
      console.log(`${ringKey} ${mode} feint: Feints ${f.n}, reads ${h('reads')}, dashes ${h('dashes')}, pinned ${h('pinned')}; kill rate Feint ${pct(f.rate)} vs Tracer ${pct(t.rate)} (of ${t.n}); ` +
        `time cost with the Tracer slot ${pct(ct)} vs with the Feint ${pct(cost[ringKey][mode])}` +
        ['wide', 'arc'].map(b => { const rows = fb[b], x = kr(rows, 'feint'), y = kr(rows, 'tracer'); return `; ${b}: Feint ${pct(x.rate)} of ${x.n} vs Tracer ${pct(y.rate)}, dashes ${sum(rows, r => r.hunt.dashes)}`; }).join(''));
    }
    if (ECHO) { // S-74b: the same seeds with hunters on and an Auto Echo along (reported, not gated; no hull debt)
      const ec = []; for (let k = 1; k <= seeds; k++) if (!ONLY || k === ONLY) ec.push(run(k * 7919, mode, ringKey, true, true));
      console.log(`${ringKey} ${mode} + Auto Echo: time cost ${pct(sum(off, r => r.raw) / Math.max(1e-9, sum(ec, r => r.haul)) - 1)}, ` +
        `Defend share ${(100 * sum(ec, r => r.defend) / Math.max(1, sum(ec, r => r.ticks))).toFixed(1)} % (report)`);
    }
  }
  const c = cost[ringKey];
  if (c.drift !== undefined && c.surge !== undefined) console.log(`${ringKey}: Drift / Surge time cost ${c.surge > 0 && c.drift > 0 ? (c.drift / c.surge).toFixed(3) : 'n/a (a cost ≤ 0)'} (report; the gate is pooled, D-202)`);
}
// D-202: the cost gate is pooled over the rings run (sum of hauls), Drift / Surge in 0.8–1.25. D-206: ceiling, no ring's
// Drift cost past DRIFT_CEIL. S-79d1b3 (D-258, supersedes D-200's "a free face fails" sign): floor, every face's cost > −2 SE
// (no face pays beyond noise; a one-seed row needs > 0); power, with all three rings each mode's pooled cost ≥ 2 SE, the SE
// from per-seed pooled hauls (sum over the rings per seed). A cost ≤ 0 has no ratio.
const DRIFT_CEIL = 0.18;
let costPass = null;
if (pool.drift && pool.surge) {
  const pd = pool.drift.off / Math.max(1e-9, pool.drift.on) - 1, ps = pool.surge.off / Math.max(1e-9, pool.surge.on) - 1;
  const q = pd > 0 && ps > 0 ? pd / ps : NaN, band = q >= 0.8 && q <= 1.25;
  const fl = floorCheck(rings.flatMap(k => modes.map(m => ({ name: `${k} ${m}`, cost: cost[k][m], se: costSe[k][m] }))));
  const hot = rings.filter(k => cost[k].drift > DRIFT_CEIL);
  const all3 = ['deep', 'shoal', 'kiln'].every(k => rings.includes(k)), pooled = { drift: pd, surge: ps };
  const pw = all3 ? Object.fromEntries(modes.map(m => {
    const rows = rings.map(k => runs[`${k} ${m}`]), per = rows[0].on.map((_, i) => sum(rows, x => x.off[i].haul) / Math.max(1e-9, sum(rows, x => x.on[i].haul)) - 1);
    return [m, powerCheck(pooled[m], per)];
  })) : null;
  const pwFail = pw ? modes.filter(m => pw[m].ok === false) : [];
  const bi = N >= 2 ? bandInterval(runs[`${rings[0]} drift`].on.map((_, i) => Object.fromEntries(['drift', 'surge'].map(m => [m, // S-86 (D-265)
    { on: sum(rings, k => runs[`${k} ${m}`].on[i].haul), off: sum(rings, k => runs[`${k} ${m}`].off[i].haul) }])))) : null;
  const iv = bi && Number.isFinite(bi.lo) ? ` [90 % interval ${bi.lo.toFixed(2)}–${Number.isFinite(bi.hi) ? bi.hi.toFixed(2) : '∞'}, ${pct(bi.inBand)} of ${BAND_DRAWS} draws in band, ${bi.overlaps ? 'meets' : 'misses'} it; report, S-86]` : '';
  costPass = band && !fl.fails.length && !hot.length && !pwFail.length;
  const w = fl.worst, worst = w ? `; worst ${w.name} ${pct(w.cost)} (${Number.isFinite(w.se) ? `−2 SE ${pct(w.bar)}` : 'one seed: > 0'})` : '';
  console.log(`pooled (${rings.join(' + ')}): Drift ${pct(pd)}, Surge ${pct(ps)}, Drift / Surge ${Number.isNaN(q) ? 'n/a (a cost ≤ 0)' : q.toFixed(3)}${iv} (0.8–1.25) ${band ? 'ok' : 'FAIL'}; ` +
    `floor (every face > −2 SE in every ring${worst}) ${fl.fails.length ? `FAIL: ${fl.fails.join(', ')}` : 'ok'}; ` +
    `ceiling (Drift ≤ ${pct(DRIFT_CEIL)} in every ring) ${hot.length ? `FAIL: ${hot.join(', ')}` : 'ok'}` +
    (pw ? `; power (pooled cost ≥ 2 SE: ${modes.map(m => `${m} ${pct(pooled[m])} vs ${Number.isFinite(pw[m].se) ? pct(2 * pw[m].se) : 'n/a'}`).join(', ')}) ` +
      `${pwFail.length ? `FAIL: ${pwFail.join(', ')}` : modes.every(m => pw[m].ok === null) ? 'n/a (one seed)' : 'ok'}` : ''));
}
// S-77b (D-208, D-213): the Decoy gate. Saving = 1 − cost with / cost without, pooled per mode, ≥ DECOY_SAVE in each;
// Drift / Surge saving in 0.8–1.25; floor (S-77b2, D-218): pooled cost with Decoys > 0 in each mode (hunters still matter).
const DECOY_SAVE = 0.25;
let decoyPass = null;
if (DECOY && pool.drift && pool.surge) {
  const sv = m => { const c0 = pool[m].off / Math.max(1e-9, pool[m].on) - 1, c1 = pool[m].off / Math.max(1e-9, dpool[m]) - 1; return c0 > 0 ? 1 - c1 / c0 : NaN; };
  const sd = sv('drift'), ss = sv('surge'), q = sd > 0 && ss > 0 ? sd / ss : NaN;
  const big = sd >= DECOY_SAVE && ss >= DECOY_SAVE, band = q >= 0.8 && q <= 1.25;
  const left = m => pool[m].off / Math.max(1e-9, dpool[m]) - 1, neg = modes.filter(m => !(left(m) > 0));
  decoyPass = big && band && !neg.length;
  console.log(`decoy (${rings.join(' + ')}): saving Drift ${pct(sd)}, Surge ${pct(ss)} (≥ ${pct(DECOY_SAVE)} each) ${big ? 'ok' : 'FAIL'}; ` +
    `Drift / Surge saving ${Number.isNaN(q) ? 'n/a' : q.toFixed(3)} (0.8–1.25) ${band ? 'ok' : 'FAIL'}; floor (pooled cost with Decoys > 0: Drift ${pct(left('drift'))}, Surge ${pct(left('surge'))}) ${neg.length ? `FAIL: ${neg.join(', ')}` : 'ok'}; Lure ▲ ${LURE_COST} once (not charged)`);
}
// S-79c (D-245): the Weave bounds, pooled per mode: a report (D-264; S-79d2 found them out of band at 32 seeds, D-262). Saving = 1 − cost with / without.
let weavePass = null;
if (WEAVE && pool.drift && pool.surge) {
  const sv = (m, k = 'haul') => { const c0 = pool[m].off / Math.max(1e-9, pool[m].on) - 1, c1 = pool[m].off / Math.max(1e-9, wpool[m][k]) - 1; return c0 > 0 ? 1 - c1 / c0 : NaN; };
  const left = m => pool[m].off / Math.max(1e-9, wpool[m].haul) - 1;
  const sd = sv('drift'), ss = sv('surge'), q = sd > 0 && ss > 0 ? sd / ss : NaN, saves = sd > 0 && ss > 0, band = q >= 0.8 && q <= 1.25;
  const neg = modes.filter(m => !(left(m) > 0)), sealed = sum(modes, m => wpool[m].sealed), later = sum(modes, m => wpool[m].met);
  weavePass = saves && band && !neg.length && later > 0;
  console.log(`weave (${rings.join(' + ')}): saving Drift ${pct(sd)}, Surge ${pct(ss)} (> 0 each) ${saves ? 'ok' : 'FAIL'}; ` +
    `Drift / Surge saving ${Number.isNaN(q) ? 'n/a' : q.toFixed(3)} (0.8–1.25) ${band ? 'ok' : 'FAIL'}; floor (pooled cost with the Weave > 0: Drift ${pct(left('drift'))}, Surge ${pct(left('surge'))}) ${neg.length ? `FAIL: ${neg.join(', ')}` : 'ok'}; ` +
    `sealed ${sealed}, later reached the core ${later} (> 0) ${later > 0 ? 'ok' : 'FAIL'}; ◆ refunded (S-79d2 report: the saving if the cells were free) Drift ${pct(sv('drift', 'free'))}, Surge ${pct(sv('surge', 'free'))} (report, not gated: D-262)`);
}
const pc = (a, b) => (100 * a / Math.max(1, b)).toFixed(0), blind = tot.blindMet / Math.max(1, tot.blind), rok = blind >= 0.8;
console.log(`reach: Tracers ${pc(tot.met, tot.tracers)} % of ${tot.tracers} that met or gave up, a ghost Glitch from the same spots ${pc(tot.ghost, tot.tracers)} % (report); ` +
  `where the ghost gives up, Tracers ${pc(tot.blindMet, tot.blind)} % of ${tot.blind} (≥ 80) ${rok ? 'ok' : 'FAIL'}`);
let feintPass = null; // S-78d (D-234): smoke's verdict; 'n/a' while no mode spawned a Feint (slot 'live', B-117)
if (FEINT) { // S-78b2 (D-230): pooled per mode; a mode with no Feint spawned has no verdict
  const ok = m => { const p = fpool[m], fr = p.fk / Math.max(1, p.fn), tr = p.tk / Math.max(1, p.tn); return !p.fn ? null : fr > 0 && fr <= tr + FEINT_KILL_SLACK; };
  const vs = modes.map(ok); feintPass = vs.every(v => v === null) ? 'n/a' : vs.includes(false) ? 'FAIL' : 'PASS';
  const parts = modes.map(m => { const p = fpool[m], fr = p.fk / Math.max(1, p.fn), tr = p.tk / Math.max(1, p.tn), v = ok(m);
    return `${m} Feint ${pct(fr)} of ${p.fn} vs Tracer ${pct(tr)} of ${p.tn} ${v === null ? 'n/a (no Feint)' : v ? 'ok' : 'FAIL'}`; });
  console.log(`feint (${rings.join(' + ')}): pooled kill rate > 0 and ≤ the Tracer's + ${pct(FEINT_KILL_SLACK)}: ${parts.join('; ')}; slot rule ${SLOT} (S-78b2, D-230)`);
}
if (N < GATE_SEEDS) console.log(`gate: no verdict (${N} seeds < ${GATE_SEEDS}, B-092${ONLY ? `; --seed=${ONLY}, B-125` : ''})`);
else console.log(`gate: reach ${rok ? 'PASS' : 'FAIL'}; cost ${costPass === null ? 'n/a (one mode)' : costPass ? 'PASS' : 'FAIL'}${rings.length < 3 ? ` (pooled over ${rings.join(' + ')} only)` : ''} (S-74b2 tunes it, D-202)${decoyPass === null ? '' : `; decoy ${decoyPass ? 'PASS' : 'FAIL'} (S-77b2, D-218)`}${feintPass === null ? '' : `; feint ${feintPass} (S-78d, D-234)`}${weavePass === null ? '' : `; weave ${weavePass ? 'PASS' : 'FAIL'} (report, D-264)`}`);
