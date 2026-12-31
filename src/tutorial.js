// S-104a the Tutorial (D-407): a small arena cut from a fresh 160 world (plain Hearth rock inside a bedrock ring, one
// seeded shard vein) and lessons in a fixed order, each ending on realized state (moved, mined, held, banked), never on a
// button press. Never saved: main.js's persist() skips a game with `tutorial` set, as it skips the title's demo world.
// S-104b: lessons 5 Upgrade and 6 Surge (one Glitch down a lane from the arena's edge; natural spawns held); main.js
// shows the finish card (tutcard.js) on the frame lesson 6 ends.
import { T, CELL } from './config.js';
import { TUT_R, TUT_BAND, TUT_CHAMBER, TUT_VEIN, TUT_LESSONS, TUT_MOVE, TUT_MINE, TUT_SHARDS, TUT_GLITCH_AT } from './config-2.js';
import { seededStream } from './world.js';
import { makeGlitch } from './glitch.js';

/** Lessons 1–6. `done(g, t)` reads realized state; `touch` / `keys(k)` the line for each input kind, or `line` (text or (g) => text). */
const LESSONS = [
  { done: (g, t) => Math.hypot(g.player.x - t.x0, g.player.y - t.y0) >= TUT_MOVE * CELL, touch: 'Left thumb: move', keys: k => `${k.move()} to move` },
  { done: g => g.stats.mined >= TUT_MINE, touch: 'Right thumb: aim + mine the rock', keys: k => `Aim with mouse · hold click or ${k.K('mine')}` },
  // D-409: carried + banked, so a player who flew home early with part of the vein is never stuck short of 8 in cargo
  { done: g => g.cargo.shard + g.bank.shard >= TUT_SHARDS, line: `Cyan veins drop Shards ◆: carry ${TUT_SHARDS}` },
  { done: g => g.bank.shard >= TUT_SHARDS, line: 'Fly home to the Nexus to bank them' },
  { done: g => g.stats.upgrades >= 1, touch: 'Tap Core Matrix at the Nexus · buy an upgrade', keys: k => `${k.K('matrix')} at the Nexus · buy an upgrade` },
  { done: g => g.stats.glitches >= 1, line: g => g.mode === 'surge' ? 'Beam the Glitch' : 'Surge: Glitches hunt · switch in the Core Matrix' },
];
export const TUT_DONE_LINE = 'Done · ≡ → Quit to title to leave';

/** Cuts the arena into `g`'s world (call before the renderer attaches) and sets `g.tutorial`. Returns the vein cells. */
export function makeTutorial(g) {
  const w = g.world, cx = w.cx, cy = w.cy, d = (x, y) => Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
  for (let y = 0; y < w.h; y++) for (let x = 0; x < w.w; x++) {
    const r = d(x, y), i = y * w.w + x;
    if (r >= TUT_CHAMBER && r < TUT_R) w.cells[i] = T.ROCK;
    else if (r >= TUT_R && r < TUT_R + TUT_BAND) w.cells[i] = T.BEDROCK;
    else continue;
    w.damage[i] = 0; w.broken[i] = 0;
  }
  for (const s of g.anomaly.sites) if (d(s.x, s.y) < TUT_R + TUT_BAND) s.void = true; // never shown or taken
  for (const s of g.works.sites) s.on = false; // B-186: an old work can lie just outside the ring, near enough to be seen over it
  // The vein: a 2-wide strip at a seeded bearing, its near end 1 cell past the chamber wall (own salt, D-025).
  const a = seededStream(w.seed, 'tut-vein')() * 2 * Math.PI, ux = Math.cos(a), uy = Math.sin(a), cand = [];
  for (let y = 0; y < w.h; y++) for (let x = 0; x < w.w; x++) {
    const px = x + 0.5 - cx, py = y + 0.5 - cy, along = px * ux + py * uy, across = -px * uy + py * ux;
    if (Math.abs(across) < 1 && along >= TUT_CHAMBER + 1 && d(x, y) < TUT_R - 1) cand.push([along, x, y]);
  }
  const vein = cand.sort((p, q) => p[0] - q[0]).slice(0, TUT_VEIN).map(([, x, y]) => ({ x, y }));
  for (const c of vein) w.cells[c.y * w.w + c.x] = T.CRYSTAL;
  w.bright = new Set(vein.map(c => c.y * w.w + c.x)); // S-127: the lesson's vein is never dim, though it starts 1 cell inside the wall (oredim.js)
  g.tutorial = { step: 1, x0: g.player.x, y0: g.player.y, vein, ga: seededStream(w.seed, 'tut-glitch')() * 2 * Math.PI };
  return vein;
}

/** Each frame: advances past every lesson whose goal is met. True once, on the frame the last lesson ends. */
export function tutorialStep(g) {
  const t = g.tutorial;
  if (!t) return false;
  g.spawnTimer = Infinity; // S-104b: no natural Glitch spawns, in any lesson; lesson 6 sends its own
  if (t.step > LESSONS.length) return false;
  while (t.step <= LESSONS.length && LESSONS[t.step - 1].done(g, t)) t.step++;
  if (t.step === 6 && g.mode === 'surge' && !g.enemies.length) tutorialGlitch(g); // again after a death or a give-up
  return t.step > LESSONS.length;
}

/** S-104b: lesson 6's one Glitch, at the arena's edge on the seeded bearing `ga`, down a 2-wide lane cut to the chamber. */
export function tutorialGlitch(g) {
  const w = g.world, ux = Math.cos(g.tutorial.ga), uy = Math.sin(g.tutorial.ga);
  for (let y = 0; y < w.h; y++) for (let x = 0; x < w.w; x++) {
    const px = x + 0.5 - w.cx, py = y + 0.5 - w.cy, along = px * ux + py * uy, i = y * w.w + x;
    if (Math.abs(-px * uy + py * ux) >= 1 || along < TUT_CHAMBER - 1 || Math.hypot(px, py) >= TUT_R || w.cells[i] === T.EMPTY) continue;
    w.cells[i] = T.EMPTY; w.damage[i] = 0; w.markDirty(x, y);
  }
  const e = makeGlitch(g.nexus.x + ux * TUT_GLITCH_AT * CELL, g.nexus.y + uy * TUT_GLITCH_AT * CELL, 0, g.tutorial.ga);
  g.enemies.push(e);
  return e;
}

/** The hint slot's line: "n / 6 · …" for the current lesson, by input kind (`keys`: main.js's rebind-aware labels). */
export function tutorialLine(g, touch, keys) {
  const L = LESSONS[g.tutorial.step - 1];
  if (!L) return TUT_DONE_LINE;
  const line = typeof L.line === 'function' ? L.line(g) : L.line;
  return `${g.tutorial.step} / ${TUT_LESSONS} · ${line || (touch ? L.touch : L.keys(keys))}`;
}
