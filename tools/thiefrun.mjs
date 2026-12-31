// S-128 (F-3, F-24, D-537, D-545): the Thieves gate. Calm Drift, Drift with Thieves and Surge must earn alike (pillar 2). Per ring and
// seed the surgebot mine route runs `--minutes` at the mid build from a cleared pad mid-ring with a Relay on it (huntrun's setup), mining
// only that ring's ore and shooting back: calm Drift, Drift with Thieves, Surge (all its creatures), each with the bounty (mods.js).
// Haul = ◆-worth banked + carried (ORE_WORTH), pooled over the seeds. A fourth run stands still on the pad and only shoots.
// Gate (config-2.js): Thieves ÷ calm in THIEF_BAND in each ring; Surge ÷ calm ≥ THIEF_SURGE_MIN in the Shoal and the Kiln; standing
// still earns ≤ THIEF_STILL_MAX of calm mining in each ring. Read a miss on a second set of seeds (--from=33; D-518).
// Usage: node tools/thiefrun.mjs [--rings=veil,deep,shoal,kiln] [--seeds=32] [--from=1] [--minutes=10] [--build=mid] [--threads=1] [--v]
import { Worker, isMainThread, parentPort } from 'worker_threads';
import { runBot } from './surgebot.mjs';
import { CELL, KILN_RING, UNDERTOW_RING, ORE_KIND, ORE_WORTH } from '../src/config.js';
import { THIEF_BAND, THIEF_SURGE_MIN, THIEF_STILL_MAX } from '../src/config-2.js';
import { tryPlace } from '../src/craft.js';
import { beamFoes } from '../src/spitter.js';

const arg = (k, d) => { const a = process.argv.find(x => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const RINGS = { veil: 1, deep: 2, shoal: UNDERTOW_RING, kiln: KILN_RING }, KINDS = ['calm', 'thieves', 'surge', 'still'];
const rings = arg('rings', 'veil,deep,shoal,kiln').split(','), seeds = +arg('seeds', 32), from = +arg('from', 1), minutes = +arg('minutes', 10), BUILD = arg('build', 'mid');
const worth = o => Object.entries(o).reduce((a, [k, n]) => a + (ORE_WORTH[k] || 0) * n, 0);

function run(seed, ringKey, kind) {
  const ring = RINGS[ringKey]; let game = null, first = null;
  const setup = g => {
    game = g; const w = g.world, cells = [];
    for (let i = 0; i < w.w * w.h; i++) if (w.rings[i] === ring) cells.push(Math.hypot(i % w.w - w.cx, ((i / w.w) | 0) - w.cy));
    cells.sort((a, b) => a - b); const d = cells[cells.length >> 1];
    let best = null, bd = -1;
    for (let k = 0; k < 16; k++) {
      const a = k * Math.PI / 8, x = Math.round(w.cx + Math.cos(a) * d), y = Math.round(w.cy + Math.sin(a) * d);
      const far = Math.min(...[...w.vaults, ...g.spires].map(v => Math.hypot(v.x - x, v.y - y)));
      if (w.ring(x, y) === ring && far > bd) { bd = far; best = { x, y }; }
    }
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) w.destroy(best.x + dx, best.y + dy);
    Object.assign(g.player, { x: (best.x + 0.5) * CELL, y: (best.y + 0.5) * CELL, vx: 0, vy: 0 });
    g.craft.relay = 1; g.craft.last = 'relay'; tryPlace(g);
    g.bank0 = { ...g.bank };
  };
  const onTick = g => { if (first === null && g.hunt.taken + g.swarm.taken + g.burrow.bitten > 0) first = g.stats.time; };
  const brain = kind !== 'still' ? null : api => api.tick(api.g.player); // it aims at what comes near, as the miner does
  const r = runBot({ seed, route: brain ? 'hook' : 'mine', build: BUILD, mode: kind === 'surge' ? 'surge' : 'drift', minutes, weather: 'off', anomaly: 'off', setup, onTick, brain,
    thieves: kind !== 'calm', pay: true, ore: i => game.world.rings[i] === ring && !!ORE_WORTH[ORE_KIND[game.world.cells[i]]] });
  const banked = {}; for (const k in game.bank) banked[k] = game.bank[k] - (game.bank0[k] || 0);
  return { haul: worth(banked) + worth(game.cargo), taken: game.hunt.taken + game.swarm.taken + game.burrow.bitten, kills: game.hunt.kills + game.swarm.cleared + game.burrow.kills, deaths: r.deaths, stuck: r.stuck, first, relay: game.relays.length };
}

if (!isMainThread) { parentPort.on('message', ({ i, job }) => parentPort.postMessage({ i, row: run(...job) })); parentPort.postMessage({}); await new Promise(() => {}); }
/** Every job in order, on `threads` workers (1: here); the same rows either way (huntrun's way, D-523). */
async function runAll(jobs, threads) {
  if (!(threads > 1)) return jobs.map(job => run(...job));
  const rows = new Array(jobs.length); let next = 0, left = jobs.length;
  const pool = Array.from({ length: Math.min(threads, jobs.length) }, () => new Worker(new URL(import.meta.url), { argv: process.argv.slice(2) }));
  try {
    await new Promise((resolve, reject) => { for (const w of pool) {
      w.on('error', reject); w.on('exit', code => { if (left) reject(new Error(`thiefrun: a worker ended with ${left} runs to go (${code})`)); });
      w.on('message', ({ i, row }) => { if (i !== undefined) { rows[i] = row; if (!--left) { resolve(); return; } } if (next < jobs.length) { w.postMessage({ i: next, job: jobs[next] }); next++; } });
    } });
  } finally { await Promise.all(pool.map(w => w.terminate())); }
  return rows;
}

const jobs = []; for (const ring of rings) for (const kind of KINDS) for (let k = from; k < from + seeds; k++) jobs.push([k * 7919, ring, kind]);
const rows = await runAll(jobs, +arg('threads', 1)), sum = (a, f) => a.reduce((n, r) => n + f(r), 0), miss = [];
rings.forEach((ring, q) => {
  const [calm, thieves, surge, still] = KINDS.map((_, j) => rows.slice((q * 4 + j) * seeds, (q * 4 + j + 1) * seeds)), base = sum(calm, r => r.haul), ratio = a => sum(a, r => r.haul) / base;
  const t = ratio(thieves), s = ratio(surge), z = ratio(still), ft = thieves.map(r => r.first ?? Infinity).sort((a, b) => a - b)[seeds >> 1];
  if (!(t >= THIEF_BAND[0] && t <= THIEF_BAND[1])) miss.push(`${ring} thieves`);
  if (RINGS[ring] >= UNDERTOW_RING && !(s >= THIEF_SURGE_MIN)) miss.push(`${ring} surge`);
  if (!(z <= THIEF_STILL_MAX)) miss.push(`${ring} still`);
  console.log(`${ring}: calm ${(base / seeds / minutes).toFixed(1)} ◆/min; ÷ calm: Thieves ${t.toFixed(3)}, Surge ${s.toFixed(3)}, standing still ${z.toFixed(3)}; Thieves: taken ${(sum(thieves, r => r.taken) / seeds).toFixed(1)}, beaten ${(sum(thieves, r => r.kills) / seeds).toFixed(1)} a run, first theft ${Number.isFinite(ft) ? ft.toFixed(0) + ' s' : 'none in most'}; ` +
    `calm: taken ${sum(calm, r => r.taken)}; Surge deaths ${(sum(surge, r => r.deaths) / seeds).toFixed(2)}, relays ${sum(calm, r => r.relay)}/${seeds}, stuck ${sum([...calm, ...thieves, ...surge], r => r.stuck)}`);
  if (process.argv.includes('--v')) for (let k = 0; k < seeds; k++) console.log(JSON.stringify([calm, thieves, surge, still].map(a => Math.round(a[k].haul))));
});
const said = `Thieves ÷ calm ${THIEF_BAND.join('–')}; Surge ÷ calm ≥ ${THIEF_SURGE_MIN} past the Deep; standing still ≤ ${THIEF_STILL_MAX}`;
console.log(seeds < 16 ? `gate: no verdict (${seeds} seeds < 16)` : `gate (${said}): ${miss.length ? 'FAIL ' + miss.join(', ') : 'PASS'}`);
