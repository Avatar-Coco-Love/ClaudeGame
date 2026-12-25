// S-88a (D-280, D-281) Geode: ore you grow in rock you choose. Crafted at the Nexus (Craft tab) into a carried stock, placed
// with B / ✦ (craft.js `tryPlace` asks here) on open Hearth / Veil / Deep floor outside the Nexus disc, ≥ GEODE_GAP cells from
// another Geode, never on gel. Every growS(kind) s of play it turns one of its 8 neighbours that is plain T.ROCK into its
// ring's ore (Crystal in the Hearth / Veil, Prism in the Deep; a neighbour across that line never grows, B-136; a diagonal
// only beside open floor, B-138); the pick
// is a fresh seededStream per growth (salt: the Geode's cell and its growth count), so a reload grows the same cells. No
// ROCK neighbour: its clock holds at 0.
// Mining a grown cell re-crusts it (a world listener): it yields as its ore, then is the unbroken T.ROCK it was, so the
// slot grows again; the yield lands on the Geode's own cell (pickups never sit inside rock). Same in Drift and Surge.
// S-88b (D-284): a map mark, a growth chime, and a toast on each Geode's first growth after a deposit (≤ 1 per GEODE_TOAST_S).
// A placed Geode is { i, x, y, kind, t, n, grown, pulse, armed }: `pulse` / `armed` are never saved. Picked up, its grown cells stay as
// `game.geodeLoose` (saved; ordinary ore, never re-crusted).
import { CELL, T, NEXUS_RADIUS, MATERIAL, ORE_WORTH, ORE_KIND, RESOURCE, GEODE_COST, GEODE_STOCK, GEODE_MAX, GEODE_GAP, GEODE_PICK_R,
  GEODE_RATE, GEODE_HOLD, GEODE_TOAST_S, PLACE_BURST } from './config.js';
const GEODE_DIAL_R = 15; // S-114b: the progress dial's radius, px
import { seededStream } from './world.js';
import { geodeRate } from './power.js';

const NBR = [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]];
const PULSE_S = 0.6;
export const GEODE_RINGS = 3; // Hearth, Veil, Deep (Shoal / Kiln ore stays finite, Q-028)
/** Placement refusals only a Geode has (main.js's place toast). */
export const GEODE_TOAST = { gap: 'Too near a Geode', ring: 'Geodes grow in the Hearth, Veil and Deep', gel: 'Not in the gel' };

/** Seconds per growth: the ore's mean worth over GEODE_RATE worth a minute (Crystal 40 s, Prism 90 s). */
export function growS(kind) {
  const y = MATERIAL[kind].yield;
  return (y.min + y.max) / 2 * ORE_WORTH[y.kind] / GEODE_RATE * 60;
}
export const geodeKind = (world, i) => world.ring(i % world.w, Math.floor(i / world.w)) >= 2 ? T.PRISM : T.CRYSTAL;
export const geodeColor = kind => MATERIAL[kind].edge;

export function makeGeode(world, i) {
  const x = i % world.w, y = Math.floor(i / world.w);
  return { i, x: (x + 0.5) * CELL, y: (y + 0.5) * CELL, kind: geodeKind(world, i), t: 0, n: 0, grown: [], pulse: 0 };
}

/** Stock + placed never passes GEODE_MAX, so nothing is spent on a Geode with nowhere to go. */
export function canCraftGeode(game) {
  const n = game.craft.geode, b = game.bank;
  return Object.entries(GEODE_COST).every(([k, v]) => b[k] >= v) && n < GEODE_STOCK && n + game.geodes.length < GEODE_MAX;
}
export function craftGeode(game) {
  if (!canCraftGeode(game)) return false;
  for (const [k, v] of Object.entries(GEODE_COST)) game.bank[k] -= v;
  game.craft.geode++; game.craft.last = 'geode';
  game.audio.upgrade();
  return true;
}

/** Why a Geode can't go on cell (cx, cy) now, or null. 'blocked' (not open / taken) is decided by craft.js's shared check. */
export function geodeRefusal(game, cx, cy) {
  const w = game.world;
  if (game.geodes.length >= GEODE_MAX) return 'max';
  if (Math.hypot((cx + 0.5) * CELL - game.nexus.x, (cy + 0.5) * CELL - game.nexus.y) < NEXUS_RADIUS) return 'nexus';
  if (w.ring(cx, cy) >= GEODE_RINGS) return 'ring';
  if (w.gel && w.gel[cy * w.w + cx]) return 'gel'; // the pocket is the Ripple's (S-87c)
  if (game.geodes.some(s => Math.hypot(s.i % w.w - cx, Math.floor(s.i / w.w) - cy) < GEODE_GAP)) return 'gap';
  return null;
}

/** The Geode the core sits on (within GEODE_PICK_R cells), or null: B / ✦ there picks it up. */
export function geodeAt(game) {
  const p = game.player;
  for (const s of game.geodes) if (Math.hypot(p.x - s.x, p.y - s.y) < GEODE_PICK_R * CELL) return s;
  return null;
}

/** Back into stock, free, unless GEODE_STOCK are carried already; its grown cells stay as loose ore. */
export function pickUpGeode(game, s) {
  game.placeKind = 'geode';
  if (game.craft.geode >= GEODE_STOCK) { game.placeResult = 'carrying'; game.notify('beacon'); return false; }
  game.geodes.splice(game.geodes.indexOf(s), 1);
  game.geodeLoose.push(...s.grown);
  game.craft.geode++; game.craft.last = 'geode';
  game.placeResult = 'picked';
  game.audio.beacon();
  if (game.motionOn()) game.burst(s.x, s.y, PLACE_BURST.n, geodeColor(s.kind), PLACE_BURST.speed);
  game.notify('beacon');
  return true;
}

const nbrs = (w, i) => NBR.map(([dx, dy]) => [i % w.w + dx, Math.floor(i / w.w) + dy]).filter(([x, y]) => w.inBounds(x, y)).map(([x, y]) => y * w.w + x);
/** The Geode's neighbours that are plain ROCK now (not DENSE, ore, shell, woven, gel or bedrock) in its own ore's rings: where
 *  it can grow. B-136 (D-283): a cell across the Veil / Deep line never grows, so every grown cell is its own ring's ore and
 *  stays tracked as loose ore after a pickup (`geodeLoose` keys the ore by the cell's ring). */
export const rockNbrs = (w, s) => nbrs(w, s.i).filter(c => w.cells[c] === T.ROCK && !(w.gel && w.gel[c]) && geodeKind(w, c) === s.kind && reach(w, s.i, c));
/** B-138 (D-285): a beam from the Geode's cell to a diagonal neighbour crosses one of the two cells beside it, so a diagonal
 *  grows only when one of those is open floor (mined from there, as its side neighbour); boxed in, a Geode grows its 4 sides. */
function reach(w, i, c) {
  const dx = c % w.w - i % w.w, dy = Math.floor(c / w.w) - Math.floor(i / w.w);
  return !dx || !dy || w.cells[i + dx] === T.EMPTY || w.cells[i + dy * w.w] === T.EMPTY;
}

/** World listener (Game constructor): a grown cell that broke is the unbroken ROCK it was, its slot free to grow again. */
export function recrust(game, x, y) {
  const w = game.world, c = y * w.w + x;
  if (w.cells[c] !== T.EMPTY) return;
  const s = game.geodes.find(q => q.grown.includes(c));
  if (!s) return;
  s.grown.splice(s.grown.indexOf(c), 1);
  w.broken[c] = 0;
  w.retype(x, y, T.ROCK);
}

/** The cell its next growth turns, or -1: full, or no plain rock beside it. Pure (a fresh stream per growth count). */
function nextCell(w, s) {
  const free = s.grown.length < GEODE_HOLD ? rockNbrs(w, s) : [];
  return free.length ? free[Math.floor(seededStream(w.seed, 'geode:' + s.i + ':' + s.n)() * free.length)] : -1;
}
/** S-114b (D-476): what a placed Geode is doing: 'grow' (k 0…1 to the next cell, `left` s, the cell), 'full' or 'stuck'. */
export function geodeWork(game, s) {
  const cell = nextCell(game.world, s), P = growS(s.kind);
  return cell >= 0 ? { state: 'grow', k: Math.min(1, s.t / P), left: Math.max(0, P - s.t) / geodeRate(game, s), cell } : { state: s.grown.length ? 'full' : 'stuck', k: s.grown.length ? 1 : 0, left: 0, cell };
}

/** Once a frame, after every beam (core, Echo) and before the pickups move: grow, and lift yield out of re-crusted rock. */
export function updateGeodes(game, dt) {
  const gs = game.geodes, w = game.world;
  game.geodeToastAgo = (game.geodeToastAgo ?? GEODE_TOAST_S) + dt;
  if (game.geodeLoose.length) game.geodeLoose = game.geodeLoose.filter(c => w.cells[c] === geodeKind(w, c));
  if (!gs.length) return;
  for (const q of game.pickups) {
    if (!w.solidAtPx(q.x, q.y)) continue;
    const c = Math.floor(q.y / CELL) * w.w + Math.floor(q.x / CELL);
    const s = gs.find(g => nbrs(w, g.i).includes(c));
    if (s) { q.x = s.x; q.y = s.y; }
  }
  for (const s of gs) {
    s.pulse = Math.max(0, s.pulse - dt);
    s.grown = s.grown.filter(c => w.cells[c] === s.kind); // a lair restamp or other retype took it back
    const c = nextCell(w, s);
    if (c < 0) { s.t = 0; continue; }
    s.t += dt * geodeRate(game, s); // S-117b: the clock runs faster, so losing power keeps what has grown
    const P = growS(s.kind);
    if (s.t < P) continue;
    s.t -= P;
    s.n++;
    s.grown.push(c);
    w.retype(c % w.w, Math.floor(c / w.w), s.kind);
    s.pulse = PULSE_S;
    game.audio.geode();
    if (s.armed) { s.armed = false; if (game.geodeToastAgo >= GEODE_TOAST_S) { game.geodeToastAgo = 0; game.geodeGrew = growText(s.kind); game.notify('geode-grew'); } }
    if (game.motionOn()) game.burst((c % w.w + 0.5) * CELL, (Math.floor(c / w.w) + 0.5) * CELL, PLACE_BURST.n, geodeColor(s.kind), PLACE_BURST.speed);
  }
}

/** S-88b: "Geode grew ◆" / "▲", the HUD toast (main.js 'geode-grew'). */
export const growText = kind => `Geode grew ${RESOURCE[ORE_KIND[kind]].glyph}`;
/** A deposit (game.js, once the hold is empty) arms each Geode: its next growth may toast. */
export function armGeodes(game) { for (const s of game.geodes) s.armed = true; }

export const saveGeodes = game => game.geodes.map(s => ({ i: s.i, t: s.t, n: s.n, grown: [...s.grown] }));

/** Saved Geodes (B-037: a save is never trusted): open cells outside the Nexus disc in the first 3 rings, no repeats, at most
 *  GEODE_MAX; each grown cell a neighbour that is generated, unbroken ROCK (it is set to the Geode's ore here). Runs after the
 *  broken bits are applied. Loose grown cells: unbroken ROCK, set to the ore of the ring's Geode kind. */
export function loadGeodes(game, list, loose) {
  const w = game.world, seen = new Set(), taken = new Set();
  const rock = c => Number.isInteger(c) && c >= 0 && c < w.cells.length && w.cells[c] === T.ROCK && !w.broken[c] && !taken.has(c);
  for (const e of Array.isArray(list) ? list : []) {
    const i = e && e.i;
    if (!Number.isInteger(i) || i < 0 || i >= w.cells.length || w.cells[i] !== T.EMPTY || seen.has(i) || game.geodes.length >= GEODE_MAX) continue;
    const s = makeGeode(w, i);
    if (Math.hypot(s.x - game.nexus.x, s.y - game.nexus.y) < NEXUS_RADIUS || w.ring(i % w.w, Math.floor(i / w.w)) >= GEODE_RINGS) continue;
    seen.add(i);
    s.n = Number.isInteger(e.n) && e.n >= 0 ? e.n : 0;
    s.t = Number.isFinite(e.t) ? Math.min(Math.max(0, e.t), growS(s.kind)) : 0;
    const ok = nbrs(w, i);
    for (const c of Array.isArray(e.grown) ? e.grown : []) {
      if (s.grown.length >= GEODE_HOLD || !ok.includes(c) || !rock(c) || geodeKind(w, c) !== s.kind) continue; // B-136
      taken.add(c); s.grown.push(c); w.cells[c] = s.kind;
    }
    game.geodes.push(s);
  }
  for (const c of Array.isArray(loose) ? loose : []) {
    if (!rock(c)) continue;
    taken.add(c); w.cells[c] = geodeKind(w, c); game.geodeLoose.push(c);
  }
}

function hexagon(ctx, x, y, r) {
  ctx.beginPath();
  for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3; ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
  ctx.closePath();
}

/** World pass: a filled hexagon in its ore's edge colour, a ring that swells once per growth. S-114b (D-476): round it a dial
 *  that fills to the next growth, and a thread that creeps to the cell being turned, so a placed Geode is seen to work. */
export function drawGeodes(r, ctx, left, top, vw, vh) {
  const gs = r.game.geodes;
  if (!gs.length) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const s of gs) {
    if (s.x + 24 < left || s.x - 24 > left + vw || s.y + 24 < top || s.y - 24 > top + vh) continue;
    const col = geodeColor(s.kind), k = s.pulse / PULSE_S;
    ctx.fillStyle = col; ctx.strokeStyle = col;
    ctx.globalAlpha = 0.75; hexagon(ctx, s.x, s.y, 8); ctx.fill();
    ctx.globalAlpha = 0.95; ctx.lineWidth = 2; hexagon(ctx, s.x, s.y, 11); ctx.stroke();
    const q = geodeWork(r.game, s), noon = -Math.PI / 2;
    ctx.globalAlpha = 0.25; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(s.x, s.y, GEODE_DIAL_R, 0, Math.PI * 2); ctx.stroke();
    if (q.k > 0) { ctx.globalAlpha = 0.95; ctx.beginPath(); ctx.arc(s.x, s.y, GEODE_DIAL_R, noon, noon + Math.PI * 2 * q.k); ctx.stroke(); }
    if (q.state === 'grow') {
      const w = r.game.world, tx = (q.cell % w.w + 0.5) * CELL, ty = (Math.floor(q.cell / w.w) + 0.5) * CELL, d = Math.hypot(tx - s.x, ty - s.y), a = GEODE_DIAL_R / d, b = a + (1 - a) * q.k;
      ctx.globalAlpha = 0.6; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(s.x + (tx - s.x) * a, s.y + (ty - s.y) * a); ctx.lineTo(s.x + (tx - s.x) * b, s.y + (ty - s.y) * b); ctx.stroke();
      ctx.globalAlpha = 0.15 + 0.35 * q.k; ctx.strokeRect(tx - CELL / 2 + 3, ty - CELL / 2 + 3, CELL - 6, CELL - 6);
    }
    if (k > 0) { ctx.globalAlpha = 0.8 * k; ctx.lineWidth = 2; hexagon(ctx, s.x, s.y, 11 + (1 - k) * 12); ctx.stroke(); }
  }
  ctx.restore();
}

/** Minimap + map view: a filled hexagon r 3 in its ore's colour (the Spire's is outlined), full once it holds a grown cell. */
export function drawGeodeMarks(m, g, sc, note) {
  for (const s of g.geodes) {
    const col = geodeColor(s.kind);
    m.fillStyle = col; m.globalAlpha = s.grown.length ? 1 : 0.5;
    hexagon(m, s.x * sc, s.y * sc, 3); m.fill();
    if (note) note('geode', s.x, s.y, col);
  }
  m.globalAlpha = 1;
}
