// S-89a Chords (M23, D-286): resonant rock that pays only when struck whole. CHORD_COUNT sites in the Veil and the Deep,
// each 3–4 T.CHORD cells on the ring at Chebyshev distance 2 round a centre the player carves into. The first cell to break
// opens CHORD_WINDOW_S of play; the rest broken inside it resolves the chord (CHORD_PAY a cell, forced, at the last one),
// a lapse silences it (standing cells → T.ROCK, no pay). Untouched cells heal, so pre-cracking is no shortcut. One rule in
// Drift and Surge (D-152). Saved: `chords` (0 live, 1 resolved, 2 silenced; an open window saves as 2), `chordSkip`.
import { CELL, RINGS, T, RESOURCE, CHORD_COUNT, CHORD_GAP, CHORD_TRIES, CHORD_WINDOW_S, CHORD_HEAL_DELAY, CHORD_HEAL, CHORD_PAY } from './config.js';
import { seededStream, vaultSites, insideBorder } from './world.js';
import { gelSites } from './gel.js';
import { SPIRE_HALF } from './spire.js';

const RING = { veil: 1, deep: 2 }, KEYS = Object.keys(CHORD_COUNT);
export const CHORD_MAX = KEYS.reduce((n, k) => n + CHORD_COUNT[k], 0);
const SHELL = []; // the 16 cells at Chebyshev distance 2, in a fixed order
for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.max(Math.abs(i), Math.abs(j)) === 2) SHELL.push([i, j]);
const ROCKY = new Set([T.ROCK, T.DENSE]);

/** The ring's band (cells from the centre) a site's centre may sit in: ≥ 3 cells inside both edges. */
function band(world, ring) {
  const r1 = ring + 1 < world.profile.rings ? RINGS[ring + 1].r0 : world.w / 2;
  return [RINGS[ring].r0 + 3, r1 - 3];
}

/** Site k's cells at (x, y): 3 or 4 of the 16 shell cells, each generated ROCK / DENSE and off every gel site, none touching
 *  another (Chebyshev ≥ 2). Its own stream (`'chord:' + k`), a fixed draw count, so one site never shifts another. */
function shape(world, x, y, k, gel) {
  const rand = seededStream(world.seed, 'chord:' + k), want = rand() < 0.5 ? 3 : 4, order = SHELL.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  const picks = [];
  for (const n of order) {
    if (picks.length === want) break;
    const cx = x + SHELL[n][0], cy = y + SHELL[n][1], c = cy * world.w + cx;
    if (!ROCKY.has(world.cells[c]) || gel.has(c)) continue;
    if (picks.some(([px, py]) => Math.max(Math.abs(px - cx), Math.abs(py - cy)) < 2)) continue;
    picks.push([cx, cy]);
  }
  return picks.map(([cx, cy]) => cy * world.w + cx);
}

/** Chord sites for a world as generated (its cells, the seed, the size) and its Spires: [{ x, y, ring, key, cells }].
 *  Veil first, then Deep, from one stream ('chord', 2 draws a try); a try whose shape has < 3 cells is refused. */
export function chordSites(world, spires) {
  const seed = world.seed, size = world.w, rand = seededStream(seed, 'chord'), c = size / 2, out = [];
  const gs = gelSites(seed, size, spires), gel = new Set(gs.flatMap(g => g.cells));
  const blocks = [...vaultSites(seed, size), ...gs];
  for (const key of KEYS) {
    const ring = RING[key], [d0, d1] = band(world, ring);
    for (let n = 0; n < CHORD_COUNT[key]; n++) for (let t = 0; t < CHORD_TRIES; t++) {
      const a = rand() * Math.PI * 2, d = d0 + rand() * (d1 - d0);
      const x = Math.floor(c + Math.cos(a) * d), y = Math.floor(c + Math.sin(a) * d), dc = Math.hypot(x + 0.5 - c, y + 0.5 - c);
      if (dc < d0 || dc > d1 || !insideBorder(x, y, 2, size, size)) continue;
      if ([...blocks, ...out].some(b => Math.hypot(b.x - x, b.y - y) < CHORD_GAP)) continue;
      if ((spires || []).some(s => Math.hypot(s.x - x, s.y - y) < CHORD_GAP || Math.max(Math.abs(s.x - x), Math.abs(s.y - y)) <= SPIRE_HALF + 2)) continue;
      const cells = shape(world, x, y, out.length, gel);
      if (cells.length < 3) continue;
      out.push({ x, y, ring, key, cells });
      break;
    }
  }
  return out;
}

/** The 5×5 footprint of a site (cell indices): the save upgrade skips a site with any explored / broken cell in it. */
export const chordFootprint = (s, size) => SHELL.concat([[0, 0], [-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]]).map(([i, j]) => (s.y + j) * size + s.x + i);
export const seenChords = (sites, size, ex, br) => sites.map((s, i) => chordFootprint(s, size).some(c => ex[c] || br[c]) ? i : -1).filter(i => i >= 0);
/** A save's `chordSkip`: whole site indices only (B-037). */
export const validChordSkip = v => Array.isArray(v) ? v.filter(i => Number.isInteger(i) && i >= 0 && i < CHORD_MAX) : [];

/** Stamps the sites not in `skip` (before the Spire stamp and a save's broken cells): live / resolved as T.CHORD, silenced
 *  as T.ROCK. `states`: the save's `chords` (anything but 0 / 1 / 2 loads live). Hooks the world's break listener. */
export function makeChords(game, skip, states) {
  const w = game.world, sites = chordSites(w, game.spires), at = new Map();
  w.chord = new Uint8Array(w.w * w.h); // site id + 1 on each stamped cell (tests set a chord cell aside as the gel's)
  sites.forEach((s, id) => {
    const v = Array.isArray(states) ? states[id] : 0;
    s.on = !skip.includes(id); s.state = v === 1 || v === 2 ? v : 0; s.open = null;
    s.last = s.cells.map(() => 0); s.quiet = s.cells.map(() => 0);
    if (!s.on) return;
    for (const c of s.cells) { w.cells[c] = s.state === 2 ? T.ROCK : T.CHORD; w.damage[c] = 0; w.chord[c] = id + 1; at.set(c, id); }
  });
  const ch = { sites, at, toast: '' };
  w.listeners.push((x, y) => chordBroken(game, ch, x, y));
  return ch;
}

/** After a save's broken cells: a live site with a broken cell (a window the save never saw close) is silenced. */
export function settleChords(game) {
  for (const s of game.chords.sites) if (s.on && s.state === 0 && s.cells.some(c => game.world.cells[c] !== T.CHORD)) silence(game, s, false);
}

/** The save's `chords`: a byte a site; a site whose window is open saves as silenced (a reload is no free retry). */
export const saveChords = game => game.chords.sites.map(s => s.open !== null ? 2 : s.state);

function chordBroken(game, ch, x, y) {
  const w = game.world, id = ch.at.get(y * w.w + x);
  if (id === undefined || w.cells[y * w.w + x] !== T.EMPTY) return; // a retype (a silence) is not a break
  const s = ch.sites[id];
  if (!s.on || s.state !== 0) return;
  if (s.open === null) s.open = 0; // the first cell opens the window
  if (s.cells.every(c => w.cells[c] === T.EMPTY)) resolve(game, s, x, y);
}

function resolve(game, s, x, y) {
  s.state = 1; s.open = null;
  const cx = (x + 0.5) * CELL, cy = (y + 0.5) * CELL, pay = CHORD_PAY[s.key];
  let total = 0, glyph = '';
  for (const [kind, n] of Object.entries(pay)) {
    for (let i = n * s.cells.length; i > 0; i--) { game.spawnPickup(cx, cy, kind, true); total++; }
    glyph = RESOURCE[kind].glyph;
  }
  game.burst(cx, cy, 36, game.world.look(x, y, T.CHORD).edge, 240);
  game.audio.cache();
  game.chords.toast = `Chord resolved +${total} ${glyph}`; game.notify('chord');
}

function silence(game, s, tell = true) {
  s.state = 2; s.open = null;
  const w = game.world;
  for (const c of s.cells) if (w.cells[c] === T.CHORD) w.retype(c % w.w, Math.floor(c / w.w), T.ROCK);
  if (tell) { game.chords.toast = 'The chord fell silent'; game.notify('chord'); }
}

/** Play time: an open window runs (a mode switch or death keeps it; a hidden page never calls update); standing cells heal. */
export function updateChords(game, dt) {
  const w = game.world;
  for (const s of game.chords.sites) {
    if (!s.on || s.state !== 0) continue;
    if (s.open !== null && (s.open += dt) > CHORD_WINDOW_S) { silence(game, s); continue; }
    s.cells.forEach((c, k) => {
      const d = w.damage[c];
      if (d > s.last[k] + 1e-9) s.quiet[k] = 0;
      else if ((s.quiet[k] += dt) >= CHORD_HEAL_DELAY && d > 0) {
        w.damage[c] = Math.max(0, d - CHORD_HEAL * w.hpAt(c % w.w, Math.floor(c / w.w), T.CHORD) * dt);
      }
      s.last[k] = w.damage[c];
    });
  }
}

/** Tools only (runBot `chord: 'off'`, as clearGel): chord cells back to generated terrain, so older bot gates keep their
 *  numbers; S-89c's chordrun measures the chords themselves. */
export function clearChords(game) {
  const w = game.world, gen = new w.constructor(w.seed, game.vaultSkip, w.w);
  for (const s of game.chords.sites) { if (s.on) for (const c of s.cells) if (w.cells[c] !== T.EMPTY) w.cells[c] = gen.cells[c]; s.on = false; }
  w.chord.fill(0);
}
