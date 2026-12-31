// Terrain chunk painting (S-26, split out of render.js): one CHUNK×CHUNK-cell canvas of fills, ore glyphs and neon edges.
// The Renderer's chunk cache (render.js `getChunk`) calls this when a chunk is first seen or was mined (dirty).
import { CELL, CHUNK, T, MATERIAL, ORE_KIND, GEL_RGB, GEL_ALPHA } from './config.js';
import { DENSE_MARK, ORE_DIM } from './config-2.js';
import { oreDepth, skin } from './oredim.js';
import { lattice } from './weave.js';
import { paintFacets } from './facets.js';

let blur = 1; // shadowBlur ignores the transform: × the chunk's scale

function hexPath(g, x, y, r) {
  g.beginPath();
  for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3; g[k ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r); }
  g.closePath();
}

/** S-19: a Spire's glyphs, drawn over pass 1: facets and the core's inner hexagon (cores centred up to one cell outside
 *  this chunk are drawn too; the canvas clips them). The outer hexagon is drawn per frame (S-27 breath, spire.js). */
function paintSpires(g, w, x0, y0) {
  const S = MATERIAL[T.SPIRE], F = MATERIAL[T.FACET];
  g.shadowBlur = 8 * blur;
  for (let y = -1; y <= CHUNK; y++) for (let x = -1; x <= CHUNK; x++) {
    const gx = x0 + x, gy = y0 + y, t = w.get(gx, gy), px = x * CELL + CELL / 2, py = y * CELL + CELL / 2;
    if (t === T.FACET && x >= 0 && y >= 0 && x < CHUNK && y < CHUNK) { // a small dim hexagon in its shell cell
      g.shadowColor = F.edge; g.strokeStyle = F.edge; g.lineWidth = 1.5; g.globalAlpha = 0.55;
      hexPath(g, px, py, 7); g.stroke(); g.globalAlpha = 1;
    } else if (t === T.SPIRE && w.get(gx - 1, gy) === T.SPIRE && w.get(gx + 1, gy) === T.SPIRE
      && w.get(gx, gy - 1) === T.SPIRE && w.get(gx, gy + 1) === T.SPIRE) { // the core's centre cell
      g.shadowColor = S.edge; g.strokeStyle = S.edge; g.lineWidth = 2; // the outer hexagon breathes: spire.js drawSpireBreath (S-27)
      g.globalAlpha = 0.3; hexPath(g, px, py, CELL * 0.7); g.stroke(); g.globalAlpha = 1;
    }
  }
  g.shadowBlur = 0;
}

/** S-87a: a gel cell: a translucent lime fill and a 1 px rim on each side next to rock. */
function paintGel(g, w, gx, gy, px, py) {
  g.fillStyle = `rgba(${GEL_RGB}, ${GEL_ALPHA})`; g.fillRect(px, py, CELL, CELL);
  g.strokeStyle = `rgba(${GEL_RGB}, 0.9)`; g.lineWidth = 1.5; g.lineCap = 'butt'; g.beginPath(); // B-168: own cap, not the dense ticks' square
  if (w.solid(gx, gy - 1)) { g.moveTo(px, py + 0.5); g.lineTo(px + CELL, py + 0.5); }
  if (w.solid(gx, gy + 1)) { g.moveTo(px, py + CELL - 0.5); g.lineTo(px + CELL, py + CELL - 0.5); }
  if (w.solid(gx - 1, gy)) { g.moveTo(px + 0.5, py); g.lineTo(px + 0.5, py + CELL); }
  if (w.solid(gx + 1, gy)) { g.moveTo(px + CELL - 0.5, py); g.lineTo(px + CELL - 0.5, py + CELL); }
  g.stroke();
}

/** One hatch line of the cell at (px, py): x + y = s, cut to the cell. */
function hatchLine(g, px, py, s) {
  const a = Math.max(0, s - CELL), b = Math.min(CELL, s);
  g.moveTo(px + a, py + s - a); g.lineTo(px + b, py + s - b);
}
/** D-483: the first `frac` of a dense cell's hatch lines, for the beam's crack on it (render.js). */
export function hatchPart(g, px, py, frac) {
  const n = Math.ceil(frac * CELL * 2 / DENSE_MARK.gap);
  for (let k = 0; k < n; k++) hatchLine(g, px, py, (k + 0.5) * DENSE_MARK.gap);
}

/** S-106b1 (D-430), S-114b (D-476): a dense cell's diagonal hatch (/) in its ring's edge colour, one path per colour, so
 *  dense reads apart from rock by shape in every ring (tests/colours.cjs 'dense'). The lines join across cells, so a dense
 *  patch is one hatched mass and never a row of gems. Rock gets none. */
function paintDenseMarks(g, w, x0, y0) {
  const { gap, width, alpha } = DENSE_MARK, paths = new Map();
  for (let y = 0; y < CHUNK; y++) for (let x = 0; x < CHUNK; x++) {
    if (w.get(x0 + x, y0 + y) !== T.DENSE) continue;
    const e = w.look(x0 + x, y0 + y, T.DENSE).edge;
    let list = paths.get(e); if (!list) paths.set(e, list = []);
    list.push(x * CELL, y * CELL);
  }
  if (!paths.size) return;
  g.shadowBlur = 0; g.lineWidth = width; g.lineCap = 'butt'; g.lineJoin = 'miter'; g.globalAlpha = alpha;
  for (const [e, list] of paths) {
    g.strokeStyle = e; g.beginPath();
    for (let k = 0; k < list.length; k += 2) for (let s = gap / 2; s < CELL * 2; s += gap) hatchLine(g, list[k], list[k + 1], s);
    g.stroke();
  }
  g.globalAlpha = 1;
}

/** S-117c: set rock is woven rock's lattice, steady, on a filled plate that a woven cell lacks: that it stays shows at a glance. */
function paintSet(g, w, x0, y0) {
  const m = MATERIAL[T.SET]; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = m.edge;
  for (let y = 0; y < CHUNK; y++) for (let x = 0; x < CHUNK; x++) {
    if (w.get(x0 + x, y0 + y) !== T.SET) continue;
    g.fillStyle = m.fill; g.fillRect(x * CELL + 3, y * CELL + 3, CELL - 6, CELL - 6);
    lattice(g, x * CELL, y * CELL);
    g.globalAlpha = 0.25; g.lineWidth = 5; g.stroke(); g.globalAlpha = 0.95; g.lineWidth = 2; g.stroke(); g.globalAlpha = 1;
  }
  g.lineCap = 'butt'; g.lineJoin = 'miter';
}

/** `k` (audit 84): the canvas is pre-scaled by zoom·dpr, so draw through k and scale the (transform-free) shadow blurs.
 *  `facets` (S-80): faceted rock over the fills; off on graphics Low (quality 2), where a mined chunk's repaint costs most. */
export function paintChunk(w, c, cx, cy, k = 1, facets = true) {
  const g = c.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, c.width, c.height);
  g.setTransform(k, 0, 0, k, 0, 0);
  g.lineCap = 'butt'; g.lineJoin = 'miter'; g.globalAlpha = 1; g.shadowBlur = 0; // B-168: a reused chunk canvas keeps the last paint's state
  blur = k;
  const x0 = cx * CHUNK, y0 = cy * CHUNK;
  // Pass 1: fills + subtle bevel.
  for (let y = 0; y < CHUNK; y++) for (let x = 0; x < CHUNK; x++) {
    const t = w.get(x0 + x, y0 + y);
    if (t === T.EMPTY || t === T.WOVEN || t === T.SET) continue; // S-79a: a woven cell is drawn per frame (weave.js drawWoven)
    const m = w.look(x0 + x, y0 + y, skin(w, x0 + x, y0 + y, t)); // S-127: ore deep in rock wears the rock's look
    g.fillStyle = m.fill;
    g.fillRect(x * CELL, y * CELL, CELL, CELL);
    if (t !== T.BEDROCK) {
      g.strokeStyle = m.edge; g.globalAlpha = 0.09; g.lineWidth = 1;
      g.strokeRect(x * CELL + 4.5, y * CELL + 4.5, CELL - 9, CELL - 9);
      g.globalAlpha = 1;
    }
  }
  if (facets) paintFacets(g, w, x0, y0);
  paintDenseMarks(g, w, x0, y0); // S-106b1: after the facets (they refill solid cells)
  if (w.gel) for (let y = 0; y < CHUNK; y++) for (let x = 0; x < CHUNK; x++) { // S-87a: after the facets (they clear open cells)
    const gx = x0 + x, gy = y0 + y;
    if (w.inBounds(gx, gy) && w.gel[gy * w.w + gx] && w.get(gx, gy) === T.EMPTY) paintGel(g, w, gx, gy, x * CELL, y * CELL);
  }
  paintSet(g, w, x0, y0);
  paintSpires(g, w, x0, y0);
  // Pass 2: ore gems (glowing; S-127: dimmer and without the glow where rock covers them).
  for (let y = 0; y < CHUNK; y++) for (let x = 0; x < CHUNK; x++) {
    const t = w.get(x0 + x, y0 + y);
    if (!(t in ORE_KIND) && t !== T.CACHE && t !== T.CHORD && t !== T.TEMPER) continue;
    const m = MATERIAL[t], px = x * CELL + CELL / 2, py = y * CELL + CELL / 2, deep = t in ORE_KIND ? oreDepth(w, x0 + x, y0 + y) : 0, dim = ORE_DIM[deep];
    g.shadowBlur = deep ? 0 : 10 * blur; g.globalAlpha = 1;
    if (t === T.CACHE) { // S-9: a square-in-square glyph, upright, so it never reads as ore
      g.shadowColor = m.edge; g.strokeStyle = m.edge; g.lineWidth = 2;
      g.strokeRect(px - 9, py - 9, 18, 18); g.fillStyle = m.edge; g.fillRect(px - 4, py - 4, 8, 8);
      continue;
    }
    if (t === T.CHORD) { // S-89a: three upright bars (a struck chord), so its lime never rests on colour against the ores
      g.shadowColor = m.edge; g.strokeStyle = m.edge; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath();
      for (const dx of [-5, 0, 5]) { g.moveTo(px + dx, py - 7); g.lineTo(px + dx, py + 7); }
      g.stroke(); continue;
    }
    if (t === T.TEMPER) { // S-94b1 (D-316): a diagonal cross-hatch, so the ember never rests on colour against the Kiln edges
      g.shadowBlur = 0; g.strokeStyle = m.edge; g.lineWidth = 1.5; g.lineCap = 'round'; g.globalAlpha = 0.7; g.beginPath();
      for (const o of [-4, 4]) { g.moveTo(px - 6 + o, py + 6 + o); g.lineTo(px + 6 + o, py - 6 + o); g.moveTo(px - 6 + o, py - 6 - o); g.lineTo(px + 6 + o, py + 6 - o); }
      g.stroke(); continue;
    }
    if (t === T.LUMEN) { // S-10: a round gold bead with a halo ring; the only round ore, so it never reads as ◆ or ▲
      g.shadowColor = m.edge; g.fillStyle = m.edge; g.strokeStyle = m.edge; g.lineWidth = 1.5;
      g.globalAlpha = 0.9 * dim; g.beginPath(); g.arc(px, py, 5, 0, Math.PI * 2); g.fill();
      g.globalAlpha = 0.6 * dim; g.beginPath(); g.arc(px, py, 9, 0, Math.PI * 2); g.stroke();
      continue;
    }
    if (t === T.TIDE || t === T.CALX) { // S-49: upright, so the shape alone tells them from ◆ / ▲ (tests/colours.cjs)
      g.shadowColor = m.edge; g.fillStyle = m.edge; g.strokeStyle = m.edge;
      if (t === T.TIDE) { g.globalAlpha = dim; g.lineWidth = 2; g.lineCap = 'round'; waves(g, px, py, 7, 3, 2.5); g.stroke(); }
      else { g.globalAlpha = 0.85 * dim; pentagon(g, px, py, 7); g.fill(); }
      continue;
    }
    const h = (((x0 + x) * 73856093) ^ ((y0 + y) * 19349663)) >>> 0;
    const rot = (h % 628) / 100, sz = 5 + (h % 4);
    g.shadowColor = m.edge; g.fillStyle = m.edge; g.strokeStyle = m.edge;
    g.save(); g.translate(px, py); g.rotate(rot);
    g.beginPath();
    if (t === T.CRYSTAL) { g.moveTo(0, -sz); g.lineTo(sz * 0.6, 0); g.lineTo(0, sz); g.lineTo(-sz * 0.6, 0); }
    else { g.moveTo(0, -sz); g.lineTo(sz * 0.87, sz * 0.5); g.lineTo(-sz * 0.87, sz * 0.5); }
    g.closePath();
    g.globalAlpha = 0.85 * dim; g.fill();
    g.restore();
  }
  g.globalAlpha = 1;
  // Pass 3: neon edges wherever solid meets open space.
  g.lineWidth = 2; g.lineCap = 'round'; g.shadowBlur = 8 * blur;
  for (let y = 0; y < CHUNK; y++) for (let x = 0; x < CHUNK; x++) {
    const gx = x0 + x, gy = y0 + y, t = w.get(gx, gy);
    if (t === T.EMPTY || t === T.WOVEN || t === T.SET) continue;
    const m = w.look(gx, gy, t);
    g.strokeStyle = m.edge; g.shadowColor = m.edge;
    const px = x * CELL, py = y * CELL;
    g.beginPath();
    if (!w.solid(gx, gy - 1)) { g.moveTo(px + 1, py + 1); g.lineTo(px + CELL - 1, py + 1); }
    if (!w.solid(gx, gy + 1)) { g.moveTo(px + 1, py + CELL - 1); g.lineTo(px + CELL - 1, py + CELL - 1); }
    if (!w.solid(gx - 1, gy)) { g.moveTo(px + 1, py + 1); g.lineTo(px + 1, py + CELL - 1); }
    if (!w.solid(gx + 1, gy)) { g.moveTo(px + CELL - 1, py + 1); g.lineTo(px + CELL - 1, py + CELL - 1); }
    g.stroke();
  }
  g.shadowBlur = 0;
}

/** S-49 Tide ≈: two wave strokes, half-width `hw`, amplitude `amp`, rows `gap` above and below the centre (path only). */
export function waves(g, cx, cy, hw, gap, amp) {
  g.beginPath();
  for (const dy of [-gap, gap]) {
    for (let k = 0; k <= 8; k++) { const t = k / 8, x = cx - hw + 2 * hw * t, y = cy + dy - Math.sin(t * Math.PI * 2) * amp * 0.5; g[k ? 'lineTo' : 'moveTo'](x, y); }
  }
}
/** S-49 Calx ⬟: an upright regular pentagon of radius r (path only). */
export function pentagon(g, cx, cy, r) {
  g.beginPath();
  for (let j = 0; j < 5; j++) { const a = -Math.PI / 2 + j * Math.PI * 2 / 5; g[j ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
  g.closePath();
}
