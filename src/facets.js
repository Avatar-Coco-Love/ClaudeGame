// S-80 (D-247): faceted rock. A world-space lattice of jittered points (one per FACET_STEP px), each quad split along a
// hashed diagonal into two triangles, shaded by a normal from hashed corner heights lit from the top left. Pure: the
// hash takes lattice coordinates only (no seed, no game.rng), so neighbouring chunks agree on every shared point and the
// same rock looks the same in every session. terrain.js paintChunk calls paintFacets in pass 1, after the fills.
import { CELL, CHUNK, T, FACETS } from './config.js';
import { skin } from './oredim.js';

export const FACET_STEP = FACETS.step * CELL; // 64 px
const { jitter: JITTER, lift: LIFT, aMin: A_MIN, aMax: A_MAX, aEdge: A_EDGE, levels: LEVELS } = FACETS;
const LX = -Math.SQRT1_2, LY = -Math.SQRT1_2; // light from the top left (canvas y points down)

/** A 32-bit integer hash of (i, j, salt) → [0, 1). */
export function hash(i, j, salt) {
  let h = Math.imul(i | 0, 374761393) ^ Math.imul(j | 0, 668265263) ^ Math.imul(salt | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

/** Lattice point (i, j) in world px, jittered ± JITTER of the step, plus its height in [0, LIFT]. */
export function latticePoint(i, j) {
  return {
    x: (i + (hash(i, j, 1) * 2 - 1) * JITTER) * FACET_STEP,
    y: (j + (hash(i, j, 2) * 2 - 1) * JITTER) * FACET_STEP,
    z: hash(i, j, 3) * LIFT,
  };
}

/** Shade in [0, 1]: how far a triangle's face turns toward the light. */
function shade(a, b, c) {
  const ux = b.x - a.x, uy = b.y - a.y, uz = b.z - a.z, vx = c.x - a.x, vy = c.y - a.y, vz = c.z - a.z;
  let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
  if (nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
  const len = Math.hypot(nx, ny, nz) || 1;
  const t = (nx * LX + ny * LY) / len; // ≈ ±0.6 at the steepest
  return Math.max(0, Math.min(1, 0.5 + t / 1.0));
}

/** The triangles covering world-px rect [x, x + w) × [y, y + h): { p: [a, b, c], s } with s the shade in [0, 1]. */
export function facetTriangles(x, y, w, h) {
  const i0 = Math.floor(x / FACET_STEP) - 1, i1 = Math.ceil((x + w) / FACET_STEP);
  const j0 = Math.floor(y / FACET_STEP) - 1, j1 = Math.ceil((y + h) / FACET_STEP);
  const out = [], n = i1 - i0 + 2, pts = [];
  for (let j = j0; j <= j1 + 1; j++) for (let i = i0; i <= i1 + 1; i++) pts.push(latticePoint(i, j)); // each point once
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const at = (j - j0) * n + (i - i0), p00 = pts[at], p10 = pts[at + 1], p01 = pts[at + n], p11 = pts[at + n + 1];
    const tris = hash(i, j, 4) < 0.5 ? [[p00, p10, p11], [p00, p11, p01]] : [[p00, p10, p01], [p10, p11, p01]];
    for (const p of tris) {
      const minX = Math.min(p[0].x, p[1].x, p[2].x), maxX = Math.max(p[0].x, p[1].x, p[2].x);
      const minY = Math.min(p[0].y, p[1].y, p[2].y), maxY = Math.max(p[0].y, p[1].y, p[2].y);
      if (maxX <= x || minX >= x + w || maxY <= y || minY >= y + h) continue;
      out.push({ p, s: shade(p[0], p[1], p[2]), minX, maxX, minY, maxY });
    }
  }
  return out;
}

/** Rock and ore get facets. Open and woven cells never; bedrock (the world's border) and structures (vaults, caches,
 *  Spires, boss plates) stay flat so they read apart from rock (D-251: a faceted Spire core lost its hexagon's contrast). */
const FACETED = new Set([T.ROCK, T.DENSE, T.CRYSTAL, T.PRISM, T.LUMEN, T.TIDE, T.CALX]);
export function faceted(t) { return FACETED.has(t); }

/** Paint the facets of chunk (x0, y0 in cells) on `g` (already transformed to chunk-local px, pass 1's fills drawn).
 *  The colour with the most cells is drawn unclipped (the triangles over its cells); every other solid cell is refilled
 *  as pass 1 does and gets its own colour's facets, cut to its rect in JS (polygons and edge segments), so no canvas
 *  clip is used; last, open and woven cells are cleared and bedrock / structures refilled flat. Each colour fills LEVELS alpha buckets and
 *  strokes once (one path: shared edges are not doubled). Measured in headless Chromium: a clip over many cells cost
 *  ~2 ms a chunk, 'source-atop' ~4 ms, a one-rect clip per cell ~3 ms; clearRect / fillRect per cell are cheap. */
export function paintFacets(g, w, x0, y0) {
  const X0 = x0 * CELL, Y0 = y0 * CELL, cells = new Map(), rest = [], open = [];
  let top = null;
  for (let y = 0; y < CHUNK; y++) for (let x = 0; x < CHUNK; x++) {
    const t = skin(w, x0 + x, y0 + y, w.get(x0 + x, y0 + y)); // S-127: ore deep in rock is faceted as rock
    if (t === T.EMPTY || t === T.WOVEN || t === T.SET) { open.push(x, y); continue; }
    if (!faceted(t)) { rest.push(x, y, t, null); continue; } // bedrock, structures: refilled flat last
    const e = w.look(x0 + x, y0 + y, t).edge;
    let list = cells.get(e); if (!list) cells.set(e, list = []);
    list.push(x, y, t);
    if (!top || list.length > cells.get(top).length) top = e;
  }
  if (!top) return;
  const tris = facetTriangles(X0, Y0, CHUNK * CELL, CHUNK * CELL);
  for (const t of tris) for (const q of t.p) { q.lx = q.x - X0; q.ly = q.y - Y0; } // chunk-local px
  g.lineWidth = 1; g.lineJoin = 'miter'; g.lineCap = 'butt'; // set all: a reused chunk canvas keeps pass 3's round caps (B-127)
  const own = new Array(CHUNK * CHUNK), byCell = Array.from({ length: CHUNK * CHUNK }, () => []);
  for (const [e, list] of cells) for (let k = 0; k < list.length; k += 3) own[list[k + 1] * CHUNK + list[k]] = e;
  const fills = Array.from({ length: LEVELS }, () => []), lines = [];
  for (const t of tris) { // index the triangles over each cell (by bounding box); the top colour draws only those over its cells
    const cx0 = Math.max(0, Math.floor((t.minX - X0) / CELL)), cx1 = Math.min(CHUNK - 1, Math.floor((t.maxX - X0) / CELL));
    const cy0 = Math.max(0, Math.floor((t.minY - Y0) / CELL)), cy1 = Math.min(CHUNK - 1, Math.floor((t.maxY - Y0) / CELL));
    let mine = false;
    for (let cy = cy0; cy <= cy1; cy++) for (let cx = cx0; cx <= cx1; cx++) { byCell[cy * CHUNK + cx].push(t); if (own[cy * CHUNK + cx] === top) mine = true; }
    if (mine) { fills[level(t.s)].push(t.p); lines.push(t.p); }
  }
  draw(g, top, fills, lines);
  for (const [e, list] of cells) if (e !== top) for (let k = 0; k < list.length; k += 3) rest.push(list[k], list[k + 1], list[k + 2], e);
  refill(g, w, x0, y0, rest, true); // what the top colour drew over
  const sets = new Map();
  for (let k = 0; k < rest.length;) { // a run of same-colour cells in a row is cut as one rect
    const e = rest[k + 3], y = rest[k + 1], x = rest[k];
    let n = 1;
    while (e && rest[k + 4 * n + 3] === e && rest[k + 4 * n + 1] === y && rest[k + 4 * n] === x + n) n++;
    if (!e) { k += 4; continue; }
    let set = sets.get(e); if (!set) sets.set(e, set = { fills: Array.from({ length: LEVELS }, () => []), edges: [] });
    const ax = x * CELL, ay = y * CELL, bx = ax + n * CELL, by = ay + CELL, seen = new Set();
    for (let i = 0; i < n; i++) for (const t of byCell[y * CHUNK + x + i]) {
      if (seen.has(t)) continue;
      seen.add(t);
      const poly = clipPoly(t.p, ax, ay, bx, by);
      if (poly.length >= 3) set.fills[level(t.s)].push(poly);
      for (let j = 0; j < 3; j++) { const sg = clipSeg(t.p[j], t.p[(j + 1) % 3], ax, ay, bx, by); if (sg) set.edges.push(sg); }
    }
    k += 4 * n;
  }
  for (const [e, set] of sets) draw(g, e, set.fills, set.edges, false);
  // Last, so no stroke's half-pixel spill stays: open cells cleared, bedrock and structures refilled flat.
  for (let k = 0; k < open.length;) { // a row run of open cells is one clearRect
    let n = 1;
    while (open[k + 2 * n + 1] === open[k + 1] && open[k + 2 * n] === open[k] + n) n++;
    g.clearRect(open[k] * CELL, open[k + 1] * CELL, n * CELL, CELL);
    k += 2 * n;
  }
  refill(g, w, x0, y0, rest, false);
}

/** Pass 1's fill + bevel, drawn again over the `rest` cells with a colour (`coloured`) or without (flat): one fill
 *  per fill colour and one stroke per bevel colour (a call per cell cost more than the facets). */
function refill(g, w, x0, y0, rest, coloured) {
  const fills = new Map(), bevels = new Map();
  for (let k = 0; k < rest.length; k += 4) {
    if (!rest[k + 3] === coloured) continue;
    const x = rest[k], y = rest[k + 1], t = rest[k + 2], m = w.look(x0 + x, y0 + y, t);
    let f = fills.get(m.fill); if (!f) fills.set(m.fill, f = []);
    f.push(x, y);
    if (t === T.BEDROCK) continue;
    let b = bevels.get(m.edge); if (!b) bevels.set(m.edge, b = []);
    b.push(x, y);
  }
  for (const [c, f] of fills) { g.fillStyle = c; g.beginPath(); for (let k = 0; k < f.length; k += 2) g.rect(f[k] * CELL, f[k + 1] * CELL, CELL, CELL); g.fill(); }
  g.globalAlpha = 0.09;
  for (const [c, b] of bevels) { g.strokeStyle = c; g.beginPath(); for (let k = 0; k < b.length; k += 2) g.rect(b[k] * CELL + 4.5, b[k + 1] * CELL + 4.5, CELL - 9, CELL - 9); g.stroke(); }
  g.globalAlpha = 1;
}

const level = s => Math.min(LEVELS - 1, Math.floor(s * LEVELS));

/** Fill each alpha bucket of polygons, then stroke `lines` once: closed polygons, or open segments when `closed` is false. */
function draw(g, e, fills, lines, closed = true) {
  g.fillStyle = e; g.strokeStyle = e;
  for (let b = 0; b < LEVELS; b++) {
    if (!fills[b].length) continue;
    g.globalAlpha = A_MIN + (A_MAX - A_MIN) * (b + 0.5) / LEVELS;
    g.beginPath();
    for (const p of fills[b]) poly(g, p, true);
    g.fill();
  }
  g.globalAlpha = A_EDGE;
  g.beginPath();
  for (const p of lines) poly(g, p, closed);
  g.stroke();
  g.globalAlpha = 1;
}

function poly(g, p, closed) {
  g.moveTo(p[0].lx, p[0].ly);
  for (let i = 1; i < p.length; i++) g.lineTo(p[i].lx, p[i].ly);
  if (closed) g.closePath();
}

/** Sutherland–Hodgman: convex polygon `p` (chunk-local lx / ly) cut to the rect [ax, bx] × [ay, by]. */
function clipPoly(p, ax, ay, bx, by) {
  let out = p;
  for (let side = 0; side < 4 && out.length; side++) {
    const inp = out; out = [];
    const v = q => side === 0 ? q.lx - ax : side === 1 ? bx - q.lx : side === 2 ? q.ly - ay : by - q.ly;
    for (let i = 0; i < inp.length; i++) {
      const a = inp[i], b = inp[(i + 1) % inp.length], da = v(a), db = v(b);
      if (da >= 0) out.push(a);
      if ((da >= 0) !== (db >= 0)) { const t = da / (da - db); out.push({ lx: a.lx + (b.lx - a.lx) * t, ly: a.ly + (b.ly - a.ly) * t }); }
    }
  }
  return out;
}

/** Liang–Barsky: segment a → b cut to the rect, or null when it misses. */
function clipSeg(a, b, ax, ay, bx, by) {
  const dx = b.lx - a.lx, dy = b.ly - a.ly;
  let t0 = 0, t1 = 1;
  for (let side = 0; side < 4; side++) {
    const p = side === 0 ? -dx : side === 1 ? dx : side === 2 ? -dy : dy;
    const q = side === 0 ? a.lx - ax : side === 1 ? bx - a.lx : side === 2 ? a.ly - ay : by - a.ly;
    if (p === 0) { if (q < 0) return null; continue; }
    const r = q / p;
    if (p < 0) { if (r > t1) return null; if (r > t0) t0 = r; } else { if (r < t0) return null; if (r < t1) t1 = r; }
  }
  if (t1 - t0 < 1e-6) return null;
  return [{ lx: a.lx + dx * t0, ly: a.ly + dy * t0 }, { lx: a.lx + dx * t1, ly: a.ly + dy * t1 }];
}
