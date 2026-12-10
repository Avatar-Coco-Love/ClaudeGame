// S-104a the Tutorial (D-407): a small arena cut from a fresh 160 world (plain Hearth rock inside a bedrock ring, one
// seeded shard vein) and lessons in a fixed order, each ending on realized state (moved, mined, held, banked), never on a
// button press. Never saved: main.js's persist() skips a game with `tutorial` set, as it skips the title's demo world.
import { T, CELL } from './config.js';
import { TUT_R, TUT_BAND, TUT_CHAMBER, TUT_VEIN, TUT_LESSONS, TUT_MOVE, TUT_MINE, TUT_SHARDS } from './config-2.js';
import { seededStream } from './world.js';

/** Lessons 1–4 (S-104b adds 5–6). `done(g, t)` reads realized state; `touch` / `keys(k)` the line for each input kind. */
const LESSONS = [
  { done: (g, t) => Math.hypot(g.player.x - t.x0, g.player.y - t.y0) >= TUT_MOVE * CELL, touch: 'Left thumb: move', keys: k => `${k.move()} to move` },
  { done: g => g.stats.mined >= TUT_MINE, touch: 'Right thumb: aim + mine the rock', keys: k => `Aim with mouse · hold click or ${k.K('mine')}` },
  // D-409: carried + banked, so a player who flew home early with part of the vein is never stuck short of 8 in cargo
  { done: g => g.cargo.shard + g.bank.shard >= TUT_SHARDS, line: `Cyan veins drop Shards ◆: carry ${TUT_SHARDS}` },
  { done: g => g.bank.shard >= TUT_SHARDS, line: 'Fly home to the Nexus to bank them' },
];
export const TUT_DONE_LINE = 'Done · ≡ → Title to leave';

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
  // The vein: a 2-wide strip at a seeded bearing, its near end 1 cell past the chamber wall (own salt, D-025).
  const a = seededStream(w.seed, 'tut-vein')() * 2 * Math.PI, ux = Math.cos(a), uy = Math.sin(a), cand = [];
  for (let y = 0; y < w.h; y++) for (let x = 0; x < w.w; x++) {
    const px = x + 0.5 - cx, py = y + 0.5 - cy, along = px * ux + py * uy, across = -px * uy + py * ux;
    if (Math.abs(across) < 1 && along >= TUT_CHAMBER + 1 && d(x, y) < TUT_R - 1) cand.push([along, x, y]);
  }
  const vein = cand.sort((p, q) => p[0] - q[0]).slice(0, TUT_VEIN).map(([, x, y]) => ({ x, y }));
  for (const c of vein) w.cells[c.y * w.w + c.x] = T.CRYSTAL;
  g.tutorial = { step: 1, x0: g.player.x, y0: g.player.y, vein };
  return vein;
}

/** Each frame: advances past every lesson whose goal is met. True once, on the frame the last lesson ends. */
export function tutorialStep(g) {
  const t = g.tutorial;
  if (!t || t.step > LESSONS.length) return false;
  while (t.step <= LESSONS.length && LESSONS[t.step - 1].done(g, t)) t.step++;
  return t.step > LESSONS.length;
}

/** The hint slot's line: "n / 6 · …" for the current lesson, by input kind (`keys`: main.js's rebind-aware labels). */
export function tutorialLine(g, touch, keys) {
  const L = LESSONS[g.tutorial.step - 1];
  if (!L) return TUT_DONE_LINE;
  return `${g.tutorial.step} / ${TUT_LESSONS} · ${L.line || (touch ? L.touch : L.keys(keys))}`;
}
