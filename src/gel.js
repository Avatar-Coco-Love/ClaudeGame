// S-87a Gel pockets (M21, D-270): GEL_COUNT seeded blobs in the Deep, carved open before the Spire stamp. The cells stay
// T.EMPTY (collision, beam, hunter fields, the Weave and cell saves read nothing new); `world.gel` (pocket id + 1 per cell)
// is the overlay. Cling (realized only, pillar 5): 1 while the core's centre cell is gel, then → 0 over GEL_CLING_S; it
// scales accel, the move step, beam range and core light by gelMul. Same in Drift and Surge; foes are not slowed.
// Sites depend on the seed, the size and the Spires alone, so the save upgrade finds them too (`gelSkip`, D-023's way).
import { CELL, RINGS, worldProfile, GEL_COUNT, GEL_D, GEL_GAP, GEL_EDGE, GEL_TRIES, GEL_R, GEL_CLING_S, GEL_RGB, GEL_GLINTS, T } from './config.js';
import { seededStream, vaultSites, needSize, insideBorder } from './world.js';

const DEEP = 2;
/** True when cell (x, y) of a `size` world is in the Deep ring (by distance, as World.rings). */
function deepCell(x, y, size) {
  const d = Math.hypot(x + 0.5 - size / 2, y + 0.5 - size / 2), rings = worldProfile(size).rings;
  return d >= RINGS[DEEP].r0 && (rings <= DEEP + 1 || d < RINGS[DEEP + 1].r0);
}

/** The blob's cells (indices, ascending): radius r × (0.8 + 0.4 noise(angle)), noise eased between 8 seeded knots. */
function blob(x, y, r, knots, size) {
  const out = [], R = Math.ceil(r * 1.2) + 1, n = knots.length;
  for (let j = y - R; j <= y + R; j++) for (let i = x - R; i <= x + R; i++) {
    const dx = i - x, dy = j - y, t = ((Math.atan2(dy, dx) / (Math.PI * 2) + 1) % 1) * n, k = Math.floor(t) % n, f = t - Math.floor(t);
    const e = (1 - Math.cos(f * Math.PI)) / 2, noise = knots[k] + (knots[(k + 1) % n] - knots[k]) * e;
    if (Math.hypot(dx, dy) <= r * (0.8 + 0.4 * noise) && insideBorder(i, j, 0, size, size) && deepCell(i, j, size)) out.push(j * size + i);
  }
  return out;
}

/** Gel sites for a world: [{ x, y, r, cells }] (≤ GEL_COUNT). Seed + size + the world's Spires only. */
export function gelSites(seed, size, spires) {
  needSize(size, 'gelSites');
  const rand = seededStream(seed, 'gel'), c = size / 2, out = [];
  const blocks = [...vaultSites(seed, size), ...(spires || [])];
  for (let n = 0; n < GEL_COUNT; n++) for (let t = 0; t < GEL_TRIES; t++) {
    const a = rand() * Math.PI * 2, d = GEL_D[0] + rand() * (GEL_D[1] - GEL_D[0]), r = GEL_R[0] + rand() * (GEL_R[1] - GEL_R[0]);
    const knots = Array.from({ length: 8 }, () => rand()); // a fixed draw count per try, so a refusal never shifts the next
    const x = Math.floor(c + Math.cos(a) * d), y = Math.floor(c + Math.sin(a) * d);
    if (x < GEL_EDGE || y < GEL_EDGE || x >= size - GEL_EDGE || y >= size - GEL_EDGE) continue;
    if ([...blocks, ...out].some(b => Math.hypot(b.x - x, b.y - y) < GEL_GAP)) continue;
    out.push({ x, y, r, cells: blob(x, y, r, knots, size) });
    break;
  }
  return out;
}

/** S-87a: indices of the sites whose cells touch a set bit of `explored` or `broken` (Uint8Arrays): the save upgrade. */
export const seenGel = (sites, ex, br) => sites.map((s, i) => s.cells.some(c => ex[c] || br[c]) ? i : -1).filter(i => i >= 0);

/** A save's `gelSkip`: whole site indices only (B-037). */
export const validGelSkip = v => Array.isArray(v) ? v.filter(i => Number.isInteger(i) && i >= 0 && i < GEL_COUNT) : [];

/** Carves the sites not in `skip` into the generated world (before the Spire stamp and a save's broken cells). */
export function makeGel(game, skip) {
  const w = game.world, sites = gelSites(w.seed, w.w, game.spires);
  w.gel = new Uint8Array(w.w * w.h);
  sites.forEach((s, id) => {
    s.on = !skip.includes(id);
    if (s.on) for (const c of s.cells) if (w.cells[c] !== T.BEDROCK && w.cells[c] !== T.SPIRE && w.cells[c] !== T.FACET) { w.cells[c] = T.EMPTY; w.damage[c] = 0; w.gel[c] = id + 1; }
  });
  return { sites, cling: 0 };
}

/** Tools only (runBot `gel: 'off'`, as clearBosses): the pockets go back to generated terrain, so a bot gate measured
 *  before S-87a keeps its numbers; S-87d's gelrun measures the gel itself. */
export function clearGel(game) {
  const w = game.world, gen = new w.constructor(w.seed, game.vaultSkip, w.w);
  for (let c = 0; c < w.gel.length; c++) if (w.gel[c]) { w.cells[c] = gen.cells[c]; w.gel[c] = 0; }
  for (const s of game.gel.sites) s.on = false;
  game.gel.cling = 0;
}

/** True when the point (world px) is over a gel cell. */
export function gelAt(world, px, py) {
  const x = Math.floor(px / CELL), y = Math.floor(py / CELL);
  return !!(world.gel && world.inBounds(x, y) && world.gel[y * world.w + x]);
}

/** Cling: 1 while the core's centre cell is gel, else falls to 0 over GEL_CLING_S. */
export function updateGel(game, dt) {
  const g = game.gel, p = game.player;
  g.cling = gelAt(game.world, p.x, p.y) ? 1 : Math.max(0, g.cling - dt / GEL_CLING_S);
}

/** Map view legend: a 'gel' entry once a pocket has an explored cell in the window. Every seen cell is offered (≤ 4 × 120;
 *  `note` drops those outside the window): B-133, the first seen cell alone missed a window over the pocket's lower part. */
export function noteGel(game, note) {
  const w = game.world;
  for (const s of game.gel.sites) if (s.on) for (const c of s.cells) if (w.explored[c]) note('gel', (c % w.w + 0.5) * CELL, (Math.floor(c / w.w) + 0.5) * CELL);
}

const hash = n => { let h = Math.imul(n ^ 0x2545f491, 0x85ebca6b); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

/** A slow shimmer: ≤ GEL_GLINTS short glints on gel cells in view (3 a pocket), each fading in and out as it drifts.
 *  None under reduced motion or on graphics Low. Visual only (no gameplay draw). */
export function drawGel(r, ctx, left, top, vw, vh) {
  const g = r.game, w = g.world;
  r.gelGlints = 0;
  if (!g.gel || r.quality >= 2 || (g.settings && g.settings.reducedMotion)) return;
  let n = 0;
  ctx.save(); ctx.strokeStyle = `rgb(${GEL_RGB})`; ctx.lineWidth = 1.5; ctx.lineCap = 'round';
  g.gel.sites.forEach((s, id) => {
    const R = (s.r * 1.2 + 1) * CELL, sx = (s.x + 0.5) * CELL, sy = (s.y + 0.5) * CELL;
    if (!s.on || sx + R < left || sy + R < top || sx - R > left + vw || sy - R > top + vh) return;
    for (let k = 0; k < 3 && n < GEL_GLINTS; k++) {
      const ph = r.time / 4 + hash(id * 8 + k), cyc = Math.floor(ph), f = ph - cyc;
      const c = s.cells[Math.floor(hash(id * 977 + k * 131 + cyc) * s.cells.length)];
      if (c === undefined || w.cells[c] !== T.EMPTY) continue;
      const x = (c % w.w + 0.5) * CELL + (f - 0.5) * 12, y = (Math.floor(c / w.w) + 0.5) * CELL - f * 6;
      ctx.globalAlpha = 0.5 * Math.sin(f * Math.PI);
      ctx.beginPath(); ctx.moveTo(x - 3, y); ctx.lineTo(x + 3, y); ctx.stroke(); n++;
    }
  });
  ctx.restore();
  r.gelGlints = n; // tests read the count
}
