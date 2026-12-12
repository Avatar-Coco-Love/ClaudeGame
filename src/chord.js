// S-89a Chords (M23, D-286): resonant rock that pays only when struck whole. CHORD_COUNT sites in the Veil and the Deep,
// each 3–4 T.CHORD cells on the ring at Chebyshev distance 2 round a centre the player carves into. The first cell to break
// opens CHORD_WINDOW_S of play; the rest broken inside it resolves the chord (CHORD_PAY a cell, forced, at the last one),
// a lapse silences it (standing cells → T.ROCK, no pay). Untouched cells heal, so pre-cracking is no shortcut. One rule in
// Drift and Surge (D-152). Saved: `chords` (0 live, 1 resolved, 2 silenced; an open window saves as 2), `chordSkip`.
import { CELL, RINGS, T, RESOURCE, CHORD_COUNT, CHORD_GAP, CHORD_TRIES, CHORD_WINDOW_S, CHORD_HEAL_DELAY, CHORD_HEAL, CHORD_PAY, CHORD_EDGE, CHORD_PULSE_S, CHORD_BLINK_HZ } from './config.js';
import { seededStream, insideBorder } from './world.js';
import { framed } from './grow.js';
import { siteCount } from './lean.js';
import { gelSites } from './gel.js';
import { SPIRE_HALF } from './spire.js';
import { hallDim } from './hallmark.js';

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
export function chordSites(world, spires, lean = null) {
  const seed = world.seed, size = world.w, rand = seededStream(seed, 'chord'), c = size / 2, out = [];
  const gs = gelSites(seed, size, spires), gel = new Set(gs.flatMap(g => g.cells));
  const blocks = [...world.allVaults, ...gs];
  for (const key of KEYS) {
    const ring = RING[key], [d0, d1] = band(world, ring);
    for (let n = 0, N = siteCount(CHORD_COUNT[key], 'chord', lean); n < N; n++) for (let t = 0; t < CHORD_TRIES; t++) {
      const a = rand() * Math.PI * 2, d = d0 + rand() * (d1 - d0);
      const x = Math.floor(c + Math.cos(a) * d), y = Math.floor(c + Math.sin(a) * d), dc = Math.hypot(x + 0.5 - c, y + 0.5 - c);
      if (dc < d0 || dc > d1 || !insideBorder(x, y, 2, size, size)) continue;
      { const nb = b => Math.hypot(b.x - x, b.y - y) < CHORD_GAP; if (blocks.some(nb) || out.some(nb)) continue; } // audit 324: no array copy a try (B-158)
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
export const validChordSkip = (v, max = CHORD_MAX) => Array.isArray(v) ? v.filter(i => Number.isInteger(i) && i >= 0 && i < max) : []; // S-100a: max per game

/** Stamps the sites not in `skip` (before the Spire stamp and a save's broken cells): live / resolved as T.CHORD, silenced
 *  as T.ROCK. `states`: the save's `chords` (anything but 0 / 1 / 2 loads live). Hooks the world's break listener. */
export function makeChords(game, skip, states) {
  const w = game.world, sites = framed(w, game.spires, (iw, sp) => chordSites(iw, sp, game.lean)), at = new Map();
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
  const n = s.cells.filter(c => w.cells[c] === T.EMPTY).length;
  if (n === s.cells.length) resolve(game, s, x, y);
  else game.audio.chordNote(n - 1); // S-89b: one note a struck cell, in break order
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
  game.audio.chordResolve(s.cells.length); // S-89b: the site's notes at once
  game.chords.toast = `Chord resolved +${total} ${glyph}`; game.notify('chord');
}

function silence(game, s, tell = true) {
  s.state = 2; s.open = null;
  const w = game.world;
  for (const c of s.cells) if (w.cells[c] === T.CHORD) w.retype(c % w.w, Math.floor(c / w.w), T.ROCK);
  if (tell) { game.chords.toast = 'The chord fell silent'; game.notify('chord'); game.audio.chordSilence(); }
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

/** S-89b: a live chord cell's alpha. Closed: every site pulses on one clock (in sync), 0.6–1 over CHORD_PULSE_S; still (0.8)
 *  under reduced motion. Open (`open` s into its window): a CHORD_BLINK_HZ blink, 1 / 0.2 (steady 1 under reduced motion). */
export function chordAlpha(time, open, still) {
  if (open !== null) return still || Math.floor(open * CHORD_BLINK_HZ * 2) % 2 === 0 ? 1 : 0.2;
  return still ? 0.8 : 0.8 + 0.2 * Math.sin(time * Math.PI * 2 / CHORD_PULSE_S);
}

/** S-89b: over the chunk paint, each standing cell of a live site: a lime inset square at chordAlpha, and while its window
 *  is open a thin arc round it that drains over CHORD_WINDOW_S (the countdown). Silenced cells are rock, resolved ones floor.
 *  `r.chordCells` counts the cells drawn (tests). */
export function drawChords(r, ctx, left, top, vw, vh) {
  const g = r.game, w = g.world, still = !!(g.settings && g.settings.reducedMotion);
  let n = 0;
  ctx.save(); ctx.strokeStyle = CHORD_EDGE; ctx.fillStyle = CHORD_EDGE; ctx.lineWidth = 2;
  for (const s of g.chords.sites) {
    const sx = (s.x + 0.5) * CELL, sy = (s.y + 0.5) * CELL, R = 3 * CELL;
    if (!s.on || s.state !== 0 || sx + R < left || sy + R < top || sx - R > left + vw || sy - R > top + vh) continue;
    const a = chordAlpha(r.time, s.open, still), left01 = s.open === null ? 0 : Math.max(0, 1 - s.open / CHORD_WINDOW_S);
    for (const c of s.cells) {
      if (w.cells[c] !== T.CHORD) continue;
      const x = (c % w.w) * CELL, y = Math.floor(c / w.w) * CELL;
      ctx.globalAlpha = a; ctx.strokeRect(x + 3, y + 3, CELL - 6, CELL - 6);
      ctx.globalAlpha = a * 0.25; ctx.fillRect(x + 3, y + 3, CELL - 6, CELL - 6);
      if (left01 > 0) {
        ctx.globalAlpha = 0.9; ctx.lineWidth = 1.5; ctx.beginPath();
        ctx.arc(x + CELL / 2, y + CELL / 2, CELL * 0.72, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * left01); ctx.stroke(); ctx.lineWidth = 2;
      }
      n++;
    }
  }
  ctx.restore();
  r.chordCells = n;
}

/** S-89b: minimap + map: a small lime triad (three dots) at a live chord once any of its cells is explored (`s.seen`, kept:
 *  exploring never undoes); resolved / silenced chords leave no mark. Notes the legend's Chord row. */
export function drawChordMarks(m, g, sc, note) {
  const w = g.world;
  if (!g.chords) return;
  m.fillStyle = CHORD_EDGE; const dim = hallDim(g, 'chord'); // S-105b: a Resonant world's unseen chords too, dim
  for (const s of g.chords.sites) {
    if (!s.on || s.state !== 0) continue;
    const seen = s.seen || (s.seen = s.cells.some(c => w.explored[c]));
    if (!seen && !dim) continue;
    const x = (s.x + 0.5) * CELL, y = (s.y + 0.5) * CELL;
    if (!seen) m.globalAlpha = dim;
    triad(m, x * sc, y * sc); m.globalAlpha = 1;
    if (note) note('chord', x, y);
  }
}

/** Three dots in a triangle centred on (x, y): the map mark and its legend glyph. */
export function triad(m, x, y) {
  for (let k = 0; k < 3; k++) {
    const t = -Math.PI / 2 + k * Math.PI * 2 / 3;
    m.beginPath(); m.arc(x + Math.cos(t) * 2.5, y + Math.sin(t) * 2.5, 1.4, 0, Math.PI * 2); m.fill();
  }
}
