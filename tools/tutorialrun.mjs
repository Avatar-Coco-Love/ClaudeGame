// S-104d2 (M33, D-406 / D-413 / D-416): the tutorialrun gate. A node bot plays lessons 1–6 through the real update on
// 32 seeds, as a player would: steer (and aim + mine) at the nearest vein cell left, then home to bank (tutorial.cjs's
// walk, at the vein's far end, leaves one column standing on ~1 seed in 3: 7 ◆ at low yields); buy one upgrade at
// the Nexus; switch to Surge; chase and beam the one Glitch (a death sends it again). Every seed must finish, the median
// game time ≤ TUT_GATE_S and no one lesson > TUT_LESSON_MAX_S (Design 337: 11–20 s by a bot; the old "median ≤ 4 min, no
// lesson > 90 s" could never fail). A miss means a lesson got slower or stuck: fix the lesson, never the bound.
// Usage: node tools/tutorialrun.mjs [--seeds=32] [--v]
import { Game } from '../src/game.js';
import { makeTutorial, tutorialStep } from '../src/tutorial.js';
import { CELL, T } from '../src/config.js';
import { TUT_SIZE, TUT_CHAMBER, TUT_SHARDS, TUT_LESSONS, TUT_GATE_S, TUT_LESSON_MAX_S } from '../src/config-2.js';

const arg = (k, d) => { const a = process.argv.find(x => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const SEEDS = Number(arg('seeds', 32)), V = process.argv.includes('--v'), DT = 1 / 60, CAP_S = 120;
const quiet = new Proxy({}, { get: () => () => {} });
const unit = (dx, dy) => { const d = Math.hypot(dx, dy) || 1; return { x: dx / d, y: dy / d }; };

/** The vein cell still crystal nearest the core (a low-yield vein needs both columns, not one tunnel to its far end). */
function nearestVein(g) {
  let best = null, bd = Infinity;
  for (const c of g.tutorial.vein) {
    if (g.world.get(c.x, c.y) !== T.CRYSTAL) continue;
    const d = Math.hypot((c.x + 0.5) * CELL - g.player.x, (c.y + 0.5) * CELL - g.player.y);
    if (d < bd) { bd = d; best = c; }
  }
  return best;
}

/** The bot's intent for the lesson it is on (buying and the mode switch are its taps, done here too). */
export function intent(g) {
  const t = g.tutorial, p = g.player;
  if (t.step <= 4) {
    const home = g.cargo.shard + g.bank.shard >= TUT_SHARDS, c = home ? null : nearestVein(g);
    const tx = c ? (c.x + 0.5) * CELL : g.nexus.x, ty = c ? (c.y + 0.5) * CELL : g.nexus.y, m = unit(tx - p.x, ty - p.y);
    return { move: m, aim: m, fire: !home }; // the right stick aims home too, so a corner of the dug tunnel never blocks the way back
  }
  if (t.step === 5) {
    if (g.inNexus()) { g.buy('beam'); return { move: { x: 0, y: 0 }, aim: null, fire: false }; }
    const m = unit(g.nexus.x - p.x, g.nexus.y - p.y); return { move: m, aim: m, fire: false };
  }
  if (g.mode !== 'surge') g.setMode('surge');
  const e = g.enemies[0];
  if (!e) return { move: { x: 0, y: 0 }, aim: null, fire: false };
  const d = Math.hypot(e.x - p.x, e.y - p.y), m = unit(e.x - p.x, e.y - p.y), fire = d < g.beamRange() * 0.95;
  if (fire) return { move: { x: 0, y: 0 }, aim: m, fire };
  // Off the lane's axis the chamber wall stands between core and Glitch (a Glitch stops at rock): line up in the chamber first.
  const ux = Math.cos(t.ga), uy = Math.sin(t.ga), px = p.x - g.nexus.x, py = p.y - g.nexus.y;
  if (Math.abs(-px * uy + py * ux) > 0.4 * CELL) {
    const r = (TUT_CHAMBER - 2) * CELL;
    return { move: unit(g.nexus.x + ux * r - p.x, g.nexus.y + uy * r - p.y), aim: m, fire: false };
  }
  return { move: m, aim: m, fire };
}

/** One seed: game time at each lesson's end (null: not reached within CAP_S). */
export function runSeed(seed) {
  const g = new Game({ seed, mode: 'drift', audio: quiet, size: TUT_SIZE }); makeTutorial(g);
  const ends = [];
  let t0 = 0;
  while (g.stats.time < CAP_S) {
    const before = g.tutorial.step;
    g.update(DT, intent(g));
    const done = tutorialStep(g);
    for (let s = before; s < g.tutorial.step; s++) { ends.push(+(g.stats.time - t0).toFixed(2)); t0 = g.stats.time; }
    if (done) break;
  }
  return { seed, ends, total: +g.stats.time.toFixed(2), done: ends.length === TUT_LESSONS };
}

const median = a => { const s = [...a].sort((x, y) => x - y), n = s.length; return n ? (n & 1 ? s[n >> 1] : (s[n / 2 - 1] + s[n / 2]) / 2) : NaN; };

if (process.argv[1] && process.argv[1].endsWith('tutorialrun.mjs')) {
  const rows = [];
  for (let s = 1; s <= SEEDS; s++) rows.push(runSeed(s * 7919));
  if (V) for (const r of rows) console.log(`seed ${r.seed}: ${r.done ? r.total + ' s' : 'STUCK'} lessons ${r.ends.join(' / ')}`);
  const done = rows.filter(r => r.done).length, med = median(rows.map(r => (r.done ? r.total : Infinity)));
  const per = Array.from({ length: TUT_LESSONS }, (_, i) => Math.max(...rows.map(r => r.ends[i] ?? Infinity)));
  const worst = Math.max(...per), lo = Math.min(...rows.map(r => r.total)), hi = Math.max(...rows.map(r => r.total));
  console.log(`finished: ${done} / ${rows.length}`);
  console.log(`time: median ${med.toFixed(1)} s (≤ ${TUT_GATE_S}), range ${lo.toFixed(1)}–${hi.toFixed(1)} s`);
  console.log(`lesson max: ${per.map(v => v.toFixed(1)).join(' / ')} s (each ≤ ${TUT_LESSON_MAX_S})`);
  const pass = done === rows.length && med <= TUT_GATE_S && worst <= TUT_LESSON_MAX_S;
  console.log(`gate: tutorial ${SEEDS < 8 ? `no verdict (${SEEDS} seeds < 8)` : pass ? 'PASS' : 'FAIL'} (S-104d2, ${SEEDS} seeds, lessons 1–6)`);
}
