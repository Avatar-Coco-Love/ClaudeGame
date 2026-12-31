// S-129 (D-538, D-547): the Defend gate. Per seed a start-build miner digs a new world for `--dig` minutes (surgebot's mine route); then the core stands
// at the Nexus with the build and the Wards of the row and holds one rank to its last wave. The defender: it goes for the raider nearest the
// Nexus (one with a piece first), sees it DELAY s late, its aim wanders by WOBBLE, and it stays by the ring. Wards stand where most ways in pass.
// Counted: the share of raiders that did not get away with a piece, all three waves played out whatever the pot. Gate (config-2.js): rank 1 on a start
// build with no Ward ≥ DEFEND_FIRST in both modes; rank 2 so ≤ DEFEND_BARE, with two Wards ≥ DEFEND_WARDED; rank 5 on a top build with four ≥ DEFEND_TOP. Also said: seconds, deaths, touches,
// and how many worlds had a tunnel long enough. Read a miss on a second set of seeds (--from=25; D-518).
// Usage: node tools/defendrun.mjs [--rows=gate|all] [--seeds=24] [--from=1] [--dig=5] [--threads=1] [--v]
import { Worker, isMainThread, parentPort } from 'worker_threads';
import { runBot, LEVELS } from './surgebot.mjs';
import { CELL, UPGRADES, NEXUS_RADIUS } from '../src/config.js';
import { DEFEND_FIRST, DEFEND_BARE, DEFEND_WARDED, DEFEND_TOP, DEFEND_START } from '../src/config-2.js';
import { startDefend, defendBlock, nexusField } from '../src/defend.js';
import { ringCells, downhill, fieldAt } from '../src/flow.js';
import { makeWard, wardRefusal } from '../src/ward.js';
import { seededStream } from '../src/world.js';

const arg = (k, d) => { const a = process.argv.find(x => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const seeds = +arg('seeds', 24), from = +arg('from', 1), dig = +arg('dig', 5), DELAY = 0.25, WOBBLE = +arg('wobble', 0.2), dt = 1 / 60;
// [rank, build, Wards, mode, what the share must be]
const least = m => k => k >= m, GATE = [[1, 'start', 0, 'drift', least(DEFEND_FIRST)], [1, 'start', 0, 'surge', least(DEFEND_FIRST)], [2, 'start', 0, 'drift', k => k <= DEFEND_BARE], [2, 'start', 2, 'drift', least(DEFEND_WARDED)], [5, 'max', 4, 'drift', least(DEFEND_TOP)]];
const ALL = [...GATE, [1, 'start', 2, 'drift'], [2, 'start', 4, 'drift'], [3, 'start', 0, 'drift'], [3, 'start', 2, 'drift'], [3, 'start', 4, 'drift'], [3, 'mid', 0, 'drift'], [3, 'mid', 2, 'drift'],
  [4, 'mid', 0, 'drift'], [4, 'mid', 2, 'drift'], [5, 'mid', 0, 'drift'], [5, 'mid', 2, 'drift'], [5, 'mid', 4, 'drift'], [5, 'max', 0, 'drift'], [5, 'max', 4, 'surge']];
const rowsWanted = arg('rows', 'gate') === 'all' ? ALL : GATE;

/** `n` Wards on the cells most ways in share, just outside the ring. */
function placeWards(g, n) {
  const f = nexusField(g), all = ringCells(f, ...DEFEND_START), W = g.world.w, use = new Map();
  for (let i = 0; i < all.length; i += 3) { let c = [all[i], all[i + 1]]; while (c && fieldAt(f, c[0], c[1]) > 0) { const k = c[1] * W + c[0]; use.set(k, (use.get(k) || 0) + 1); c = downhill(f, c[0], c[1]); } }
  const near = [...use].filter(([k]) => { const v = fieldAt(f, k % W, Math.floor(k / W)); return v >= 1 && v <= 9; }).sort((a, b) => b[1] - a[1] || a[0] - b[0]);
  for (const [k] of near) { if (g.wards.length >= n) break; if (!wardRefusal(g, k % W, Math.floor(k / W))) g.wards.push(makeWard(g.world, k)); }
}

function run(seed, rank, build, wards, mode) {
  let g = null;
  runBot({ seed, route: 'mine', build: 'start', mode: 'drift', minutes: dig, weather: 'off', anomaly: 'off', thieves: false, setup: x => { g = x; } });
  for (const u of UPGRADES) g.upgrades[u.id] = LEVELS[build] ? (LEVELS[build][u.id] || 0) : g.topLevel(u);
  g.setMode(mode); const p = g.player, n = g.nexus; Object.assign(p, { x: n.x, y: n.y, vx: 0, vy: 0 }); g.enemies.length = 0; g.defend.held = rank - 1;
  const block = defendBlock(g); if (block) return { block };
  placeWards(g, wards);
  let deaths = 0, touches = 0; const die = g.destabilize.bind(g), hurt = g.hurtPlayer.bind(g); g.destabilize = () => { deaths++; die(); }; g.hurtPlayer = (...a) => { touches++; hurt(...a); };
  const rng = seededStream(seed, 'defender'), t0 = g.stats.time; startDefend(g, rank);
  const R = g.defend.run, bank = { ...g.bank }, seen = new Map(); let sway = 0, swayT = 0, tgt = null, low = false;
  while (g.defend.run === R && g.stats.time - t0 < 400) {
    const live = R.raiders.filter(e => e.fade === undefined), D = e => Math.hypot(e.x - n.x, e.y - n.y);
    for (const e of live) { const h = seen.get(e) || []; h.push([e.x, e.y]); if (h.length > DELAY / dt + 1) h.shift(); seen.set(e, h); }
    if (!live.includes(tgt)) tgt = null;
    const best = live.sort((a, b) => (b.piece - a.piece) || D(a) - D(b))[0]; if (best && (!tgt || (best.piece && !tgt.piece) || D(best) < D(tgt) - 2 * CELL)) tgt = best;
    if ((swayT -= dt) <= 0) { swayT = 0.2; sway = (rng() * 2 - 1) * WOBBLE; }
    let move = { x: 0, y: 0 }, aim = null, fire = false;
    const spot = tgt ? seen.get(tgt)[0] : R.ways[0] ? [R.ways[0].x, R.ways[0].y] : null;
    if (spot) {
      const a = Math.atan2(spot[1] - n.y, spot[0] - n.x), out = Math.min(NEXUS_RADIUS * (tgt && tgt.piece ? 1.1 : 0.6), Math.hypot(spot[0] - n.x, spot[1] - n.y)), tx = n.x + Math.cos(a) * out - p.x, ty = n.y + Math.sin(a) * out - p.y, m = Math.hypot(tx, ty);
      if (m > 6) move = { x: tx / m * Math.min(1, m / 40), y: ty / m * Math.min(1, m / 40) };
      const b = Math.atan2(spot[1] - p.y, spot[0] - p.x) + sway; aim = { x: Math.cos(b), y: Math.sin(b) }; fire = !!tgt;
    }
    if (R.pot < 1) R.pot = 12; // the measure plays every wave out
    g.update(dt, { move, aim, fire }); g.events.length = 0;
    for (const k in bank) low = low || g.bank[k] < bank[k];
  }
  return { came: R.came, out: R.out, s: g.stats.time - t0, why: g.defend.last && g.defend.last.why, deaths, touches, low, ways: R.ways.length, wards: g.wards.length };
}

if (!isMainThread) { parentPort.on('message', ({ i, job }) => parentPort.postMessage({ i, row: run(...job) })); parentPort.postMessage({}); await new Promise(() => {}); }
async function runAll(jobs, threads) { // thiefrun's way (D-523)
  if (!(threads > 1)) return jobs.map(job => run(...job));
  const rows = new Array(jobs.length); let next = 0, left = jobs.length;
  const pool = Array.from({ length: Math.min(threads, jobs.length) }, () => new Worker(new URL(import.meta.url), { argv: process.argv.slice(2) }));
  try {
    await new Promise((resolve, reject) => { for (const w of pool) {
      w.on('error', reject); w.on('exit', code => { if (left) reject(new Error(`defendrun: a worker ended with ${left} runs to go (${code})`)); });
      w.on('message', ({ i, row }) => { if (i !== undefined) { rows[i] = row; if (!--left) { resolve(); return; } } if (next < jobs.length) { w.postMessage({ i: next, job: jobs[next] }); next++; } });
    } });
  } finally { await Promise.all(pool.map(w => w.terminate())); }
  return rows;
}

const jobs = []; for (const r of rowsWanted) for (let k = from; k < from + seeds; k++) jobs.push([k * 7919, ...r.slice(0, 4)]);
const all = await runAll(jobs, +arg('threads', 1)), miss = [];
rowsWanted.forEach(([rank, build, wards, mode, want], q) => {
  const mine = all.slice(q * seeds, (q + 1) * seeds), ok = mine.filter(r => !r.block), sum = f => ok.reduce((a, r) => a + f(r), 0), keep = 1 - sum(r => r.out) / sum(r => r.came), s = ok.map(r => r.s).sort((a, b) => a - b);
  if ((want && !want(keep)) || ok.some(r => r.low || (r.why !== 'held' && !(r.why === 'death' && mode === 'surge')))) miss.push(`rank ${rank} ${build} ${wards} Wards ${mode}`);
  console.log(`rank ${rank}, ${build} build, ${wards} Wards, ${mode}: ${(keep * 100).toFixed(1)} % did not get away; ${s[0].toFixed(0)}–${s[s.length - 1].toFixed(0)} s (median ${s[s.length >> 1].toFixed(0)}); ways in ${(sum(r => r.ways) / ok.length).toFixed(1)}, Wards set ${(sum(r => r.wards) / ok.length).toFixed(1)}, touches ${sum(r => r.touches)}, deaths ${sum(r => r.deaths)}; no tunnel ${mine.length - ok.length}/${seeds}`);
  if (process.argv.includes('--v')) console.log(JSON.stringify(mine));
});
console.log(seeds < 16 ? `gate: no verdict (${seeds} seeds < 16)` : `gate (new build: rank 1 bare-handed ≥ ${DEFEND_FIRST}, rank 2 ≤ ${DEFEND_BARE}, with two Wards ≥ ${DEFEND_WARDED}; rank 5 on a top build with four ≥ ${DEFEND_TOP}; the bank never falls): ${miss.length ? 'FAIL ' + miss.join(', ') : 'PASS'}`);
