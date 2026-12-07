// S-102a Seams (M31, D-383 / D-387): a short bent line of grain rock (T.SEAM) sealed in Veil / Deep rock. It pays once, when
// its last cell breaks, but only if it was cut along its grain: a break is in grain when the cell is an end of the path or a
// path neighbour of it is already open. In grain the cell opens (no yield); out of grain the seam snaps: its cells left turn
// the ring's dense rock, the site spent, no pay. Both ends may be cut toward the middle. One rule for any carver (beam,
// Pulse, Arc, the Echo, a Burrower) in Drift and Surge, read from one world break listener. SEAM_COUNT sites a ring, drawn at
// the end of knot.js siteChain (a grown world's from its 160 frame, `framed`), each its own stream 'seam:' + k (D-025).
// Saved: `seams` (a byte a site: 0 live, 1 paid, 2 snapped) and `seamSkip` (sites an old save had seen, D-023); the open
// cells are the world's own (its broken bits).
import { RINGS, T, CELL, KINDS, SPIRE_LANE } from './config.js';
import { SEAM_COUNT, SEAM_LEN, SEAM_GAP, SEAM_TRIES, SEAM_INSET, SEAM_PAY } from './config-2.js';
import { seededStream, insideBorder } from './world.js';
import { SPIRE_HALF } from './spire.js';
import { siteCount } from './lean.js';

const RING = { veil: 1, deep: 2 }, KEYS = Object.keys(SEAM_COUNT);
export const SEAM_MAX = KEYS.reduce((n, k) => n + SEAM_COUNT[k], 0);
const NATURAL = new Set([T.ROCK, T.DENSE, T.CRYSTAL, T.PRISM, T.LUMEN, T.TIDE, T.CALX]);
const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
export const LIVE = 0, PAID = 1, SNAPPED = 2;

function band(world, ring) {
  const r1 = ring + 1 < world.profile.rings ? RINGS[ring + 1].r0 : world.w / 2;
  return [RINGS[ring].r0 + SEAM_INSET, r1 - SEAM_INSET];
}

/** Seam sites: [{ x, y, ring, key, cells }] (cells: the path's indices, end to end; x, y: the bend), Veil first, then Deep.
 *  Each try draws a fixed 6 numbers (angle, distance, length, bend, first leg's direction, turn), so a refusal never shifts
 *  the next try. `kt`: knot.js siteChain's { taken, cells, spires } with its knots added to `taken`. World as generated. */
export function seamSites(world, { taken, cells, spires }, lean = null) {
  const W = world.w, c = W / 2, out = [], near = new Uint8Array(W * W);
  const disc = (bx, by) => { // every cell closer than SEAM_GAP to (bx, by)
    for (let y = Math.max(0, Math.floor(by - SEAM_GAP)); y <= Math.min(W - 1, Math.ceil(by + SEAM_GAP)); y++)
      for (let x = Math.max(0, Math.floor(bx - SEAM_GAP)); x <= Math.min(W - 1, Math.ceil(bx + SEAM_GAP)); x++) if (Math.hypot(bx - x, by - y) < SEAM_GAP) near[y * W + x] = 1;
  };
  const box = (x0, y0, x1, y1) => { for (let y = Math.max(0, y0); y <= Math.min(W - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(W - 1, x1); x++) near[y * W + x] = 1; };
  for (const b of taken) disc(b.x, b.y);
  for (const s of spires) { // the Spire stamp comes later; its four Wake lanes (wake.js) would clear a seam: keep off both (+ 1)
    const H = SPIRE_HALF + 1, L = SPIRE_HALF + SPIRE_LANE.len + 1, h = SPIRE_LANE.half + 1;
    box(s.x - H, s.y - H, s.x + H, s.y + H); box(s.x - h, s.y - L, s.x + h, s.y + L); box(s.x - L, s.y - h, s.x + L, s.y + h);
  }
  let k = 0;
  for (const key of KEYS) {
    const ring = RING[key], [d0, d1] = band(world, ring);
    for (let n = 0, N = siteCount(SEAM_COUNT[key], 'seam', lean); n < N; n++, k++) {
      const rand = seededStream(world.seed, 'seam:' + k);
      for (let t = 0; t < SEAM_TRIES; t++) {
        const a = rand() * Math.PI * 2, d = d0 + rand() * (d1 - d0), len = SEAM_LEN[0] + Math.floor(rand() * (SEAM_LEN[1] - SEAM_LEN[0] + 1));
        const bend = 2 + Math.floor(rand() * (len - 4)), dir = Math.floor(rand() * 4), turn = rand() < 0.5 ? 1 : 3;
        const bx = Math.floor(c + Math.cos(a) * d), by = Math.floor(c + Math.sin(a) * d);
        const path = seamPath(bx, by, len, bend, dir, turn);
        if (!path.every(([x, y]) => insideBorder(x, y, 2, W, W))) continue;
        if (path.some(([x, y]) => near[y * W + x])) continue; // the cheap refusals first (audit: new Game time, D-376)
        if (!path.every(([x, y]) => { const r = Math.hypot(x + 0.5 - c, y + 0.5 - c); return r >= d0 && r <= d1; })) continue;
        if (!sealed(world, path, ring, cells)) continue;
        out.push({ x: bx, y: by, ring, key, cells: path.map(([x, y]) => y * W + x) });
        for (const [x, y] of path) disc(x, y);
        break;
      }
    }
  }
  return out;
}

/** The path's cells [x, y], end to end: `bend` cells back from the bend along `dir`, then len − 1 − bend cells on after
 *  turning a right angle (`turn` 1 or 3 quarter turns). */
function seamPath(bx, by, len, bend, dir, turn) {
  const [ax, ay] = DIRS[dir], [tx, ty] = DIRS[(dir + turn) % 4], out = [];
  for (let i = bend; i >= 1; i--) out.push([bx - ax * i, by - ay * i]);
  for (let i = 0; i < len - bend; i++) out.push([bx + tx * i, by + ty * i]);
  return out;
}

/** Every path cell and 8-neighbour generated natural rock / ore of the ring (D-387: plain rock only left sites short); no other site's cell. */
function sealed(world, path, ring, cells) {
  const W = world.w;
  for (const [x, y] of path) {
    if (!NATURAL.has(world.cells[y * W + x])) return false;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      const q = (y + j) * W + x + i;
      if (!NATURAL.has(world.cells[q]) || cells.has(q) || world.rings[q] !== ring) return false;
    }
  }
  return true;
}

/** Old saves skip a site with any path cell or 8-neighbour explored or broken (D-023). */
export const seamFootprint = (s, W) => { const o = new Set(); for (const c of s.cells) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) o.add(c + j * W + i); return [...o]; };
export const seenSeams = (sites, W, ex, br) => sites.map((s, i) => seamFootprint(s, W).some(c => ex[c] || br[c]) ? i : -1).filter(i => i >= 0);
export const validSeamSkip = (v, max = SEAM_MAX) => Array.isArray(v) ? v.filter(i => Number.isInteger(i) && i >= 0 && i < max) : [];

/** Re-types each site not in `skip` as T.SEAM (before a save's broken cells); hooks the break listener. */
export function makeSeams(game, sites, skip) {
  const w = game.world, at = new Map();
  sites.forEach((s, id) => {
    s.on = !skip.includes(id); s.state = LIVE; s.open = s.cells.map(() => false);
    if (!s.on) return;
    s.cells.forEach((c, k) => { w.cells[c] = T.SEAM; w.damage[c] = 0; at.set(c, [id, k]); });
  });
  game.seams = { sites, at, last: null };
  if (at.size) w.listeners.push((x, y) => seamBreak(game, x, y));
}

/** After a save's broken cells (`raw`: the save's `seams`): open path cells are the world's; a paid or snapped site stays so
 *  (a snapped one's cells left turn dense again); a live one with every cell open is paid (no second pay). */
export function loadSeams(game, raw) {
  const w = game.world;
  game.seams.sites.forEach((s, id) => {
    if (!s.on) return;
    s.open = s.cells.map(c => w.cells[c] === T.EMPTY);
    const e = Array.isArray(raw) ? raw[id] : LIVE;
    s.state = e === PAID || e === SNAPPED ? e : s.open.every(Boolean) ? PAID : LIVE;
    if (s.state === SNAPPED) toDense(w, s);
  });
}

export const saveSeams = game => game.seams.sites.map(s => (s.on ? s.state : LIVE));
export const liveSeams = game => game.seams.sites.filter(s => s.on && s.state === LIVE);

/** In grain: the cell at path index k is an end, or a path neighbour of it is open. */
export const inGrain = (s, k) => k === 0 || k === s.cells.length - 1 || s.open[k - 1] || s.open[k + 1];

function toDense(w, s) { for (const c of s.cells) if (w.cells[c] === T.SEAM) w.retype(c % w.w, Math.floor(c / w.w), T.DENSE); }

function seamBreak(game, x, y) {
  const w = game.world, i = y * w.w + x, hit = game.seams.at.get(i);
  if (!hit || w.cells[i] !== T.EMPTY) return; // a retype (the snap's own) or another cell
  const s = game.seams.sites[hit[0]], k = hit[1];
  if (!s.on || s.state !== LIVE || s.open[k]) return;
  if (!inGrain(s, k)) { s.state = SNAPPED; toDense(w, s); spend(game, s, x, y); return; }
  s.open[k] = true;
  if (s.open.every(Boolean)) { s.state = PAID; spend(game, s, x, y); } else if (game.audio) game.audio.seamClick(); // S-102b: a soft click a cell in grain
}

function spend(game, s, x, y) {
  const paid = s.state === PAID, pay = SEAM_PAY[s.key], cx = (x + 0.5) * CELL, cy = (y + 0.5) * CELL;
  game.seams.last = { state: s.state, key: s.key, pay: paid ? { ...pay } : null };
  if (game.burst) game.burst(cx, cy, paid ? 36 : 18, game.world.look(x, y, T.SEAM).edge, paid ? 240 : 140);
  if (paid) for (const kind of KINDS) for (let n = 0; n < (pay[kind] || 0); n++) game.spawnPickup(cx, cy, kind, true);
  if (game.audio) { if (paid) game.audio.seamChime(); else game.audio.seamCrack(); } // S-102b: the copper chime / a dry crack
  game.notify(paid ? 'seam-paid' : 'seam-snapped');
}

/** Tools only (runBot `seam: 'off'`, as clearKnots): seam cells back to generated terrain, so older bot gates keep their numbers. */
export function clearSeams(game) {
  const w = game.world, gen = new w.constructor(w.seed, game.vaultSkip, w.w, w.frame);
  for (const s of game.seams.sites) { if (s.on) for (const c of s.cells) if (w.cells[c] === T.SEAM) w.cells[c] = gen.cells[c]; s.on = false; }
  game.seams.at.clear();
}

/** The cells a game's sites re-typed (live or spent): tests read them as generated, as knotStamped. */
export const seamStamped = game => new Set(game.seams.sites.filter(s => s.on).flatMap(s => s.cells));
