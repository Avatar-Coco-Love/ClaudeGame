// S-99b1 Knot reads in play (D-361): how a knot shows; the rules stay in knot.js. A seen knot cell shows an interlaced loop
// (a square and the same square turned 45°) in KNOT_EDGE, so it never reads as ore or plain rock. While its solid region is
// ≤ KNOT_LINE_MAX cells, the region's outer edge draws faintly: the player sees the islet forming and which rock still ties
// it. The region is flooded only when a break near the knot cleared the cache (knot.js sets `s.isle = null`). A beam hit
// on the knot ticks (≤ 1 / KNOT_TICK_S); the first hit on a seen knot shows the hint for KNOT_HINT_S (unsaved).
import { CELL, T } from './config.js';
import { KNOT_EDGE, KNOT_LINE_MAX, KNOT_LINE_A, KNOT_TICK_S, KNOT_HINT_S } from './config-2.js';
import { LIVE, FREED, islandCells } from './knot.js';

/** Sticky: a live knot is seen once its cell is explored. */
export function knotSeen(w, s) {
  if (!s.seen && w.explored[s.y * w.w + s.x]) s.seen = true;
  return !!s.seen;
}

const liveSeen = (g, s) => s.on && s.state === LIVE && g.world.cells[s.y * g.world.w + s.x] === T.KNOT && knotSeen(g.world, s);

/** The interlaced loop at (px, py), half size h: the map's glyph reuses it (S-99b2). */
export function knotMark(ctx, px, py, h) {
  ctx.strokeRect(px - h, py - h, 2 * h, 2 * h);
  const d = h * Math.SQRT2;
  ctx.beginPath(); ctx.moveTo(px, py - d); ctx.lineTo(px + d, py); ctx.lineTo(px, py + d); ctx.lineTo(px - d, py); ctx.closePath(); ctx.stroke();
}

/** The cached region (a Set, or null past KNOT_LINE_MAX cells); flooded again only after a nearby break. */
function isle(g, s) {
  if (s.isle === undefined || s.isle === null) {
    const cells = islandCells(g.world, s, KNOT_LINE_MAX);
    s.isle = { cells: cells.size <= KNOT_LINE_MAX ? cells : null };
  }
  return s.isle.cells;
}

/** In the world, after the floor (under the darkness): each seen live knot's loop; its islet's outer edge while small. */
export function drawKnots(r, ctx, left, top, vw, vh) {
  const g = r.game, n = { marks: 0, edges: 0 };
  r.knotDrawn = n;
  if (!g.knots) return;
  const w = g.world, W = w.w;
  for (const s of g.knots.sites) {
    if (!liveSeen(g, s)) continue;
    const px = (s.x + 0.5) * CELL, py = (s.y + 0.5) * CELL;
    if (px + 20 * CELL < left || py + 20 * CELL < top || px - 20 * CELL > left + vw || py - 20 * CELL > top + vh) continue;
    ctx.save(); ctx.strokeStyle = KNOT_EDGE; ctx.shadowColor = KNOT_EDGE;
    ctx.shadowBlur = 8; ctx.lineWidth = 1.5; ctx.globalAlpha = 0.9;
    knotMark(ctx, px, py, 6); n.marks++;
    const cells = isle(g, s);
    if (cells) {
      ctx.shadowBlur = 0; ctx.globalAlpha = KNOT_LINE_A; ctx.lineWidth = 2; ctx.beginPath();
      for (const c of cells) {
        const cx = c % W, cy = (c - cx) / W, x = cx * CELL, y = cy * CELL;
        if (!cells.has(c - W)) { ctx.moveTo(x, y); ctx.lineTo(x + CELL, y); n.edges++; }
        if (!cells.has(c + W)) { ctx.moveTo(x, y + CELL); ctx.lineTo(x + CELL, y + CELL); n.edges++; }
        if (cx === 0 || !cells.has(c - 1)) { ctx.moveTo(x, y); ctx.lineTo(x, y + CELL); n.edges++; }
        if (cx === W - 1 || !cells.has(c + 1)) { ctx.moveTo(x + CELL, y); ctx.lineTo(x + CELL, y + CELL); n.edges++; }
      }
      ctx.stroke();
    }
    ctx.restore();
  }
}

/** The beam hit a knot cell this frame (beam.js): a warn tick ≤ 1 / KNOT_TICK_S; the first hit on a seen knot, the hint. */
export function knotHit(g, x, y) {
  const k = g.knots, now = g.stats.time;
  if (!k) return;
  if (k.tickAt === undefined || now - k.tickAt >= KNOT_TICK_S - 1e-9) { k.tickAt = now; k.ticks = (k.ticks || 0) + 1; if (g.audio) g.audio.knotTick(); }
  const s = k.sites.find(q => q.x === x && q.y === y);
  if (!k.hinted && s && knotSeen(g.world, s)) { k.hinted = true; k.hintUntil = now + KNOT_HINT_S; }
}

export const knotHint = g => !!(g.knots && g.knots.hintUntil !== undefined && g.stats.time < g.knots.hintUntil);

/** The toast for `knots.last` (main.js, on 'knot-freed' / 'knot-shattered'). */
export const knotToast = last => last && last.state === FREED ? `Knot freed +${last.pay.shard} ◆ +${last.pay.prism} ▲` : 'Knot shattered';
