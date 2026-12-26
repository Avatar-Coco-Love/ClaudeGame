// S-99b1 Knot reads in play (D-361): how a knot shows; the rules stay in knot.js. A seen knot cell shows an interlaced loop
// (a square and the same square turned 45°) in KNOT_EDGE, so it never reads as ore or plain rock. S-99b2 (D-362): once
// ≥ KNOT_TIE_SHARE of the more-cut moat ring (d1 or d2) is open, each still-solid cell of that ring draws a tie mark: the
// cells left to cut. Counted again only when a break near the knot cleared the cache (knot.js sets `s.ties = null`). A beam
// held on the knot ≥ KNOT_WARN_S straight ticks (≤ 1 / KNOT_TICK_S); the first such hold on a seen knot shows the hint for
// KNOT_HINT_S (unsaved). A 1–2-frame graze while cutting the ring stays quiet.
import { CELL, T } from './config.js';
import { KNOT_EDGE, KNOT_TIE_SHARE, KNOT_LINE_A, KNOT_TICK_S, KNOT_HINT_S, KNOT_WARN_S } from './config-2.js';
import { LIVE, FREED } from './knot.js';
import { hallDim } from './hallmark.js';
/** Sticky: a live knot is seen once its cell is explored. */
export function knotSeen(w, s) {
  if (!s.seen && w.explored[s.y * w.w + s.x]) s.seen = true;
  return !!s.seen;
}

const liveSeen = (g, s) => s.on && s.state === LIVE && g.world.cells[s.y * g.world.w + s.x] === T.KNOT && knotSeen(g.world, s);

/** The interlaced loop at (px, py), half size h: the map's glyph reuses it (S-99b3). */
export function knotMark(ctx, px, py, h) {
  ctx.strokeRect(px - h, py - h, 2 * h, 2 * h);
  const d = h * Math.SQRT2;
  ctx.beginPath(); ctx.moveTo(px, py - d); ctx.lineTo(px + d, py); ctx.lineTo(px, py + d); ctx.lineTo(px - d, py); ctx.closePath(); ctx.stroke();
}

const open = t => t === T.EMPTY || t === T.WOVEN || t === T.SET; // the island rule's sense (knot.js)

/** The tie cells (indices) of a live knot: the still-solid cells of the more-cut ring (d1 wins a draw) once ≥ KNOT_TIE_SHARE
 *  of it is open, else none. Cached on the site until a nearby break. */
export function knotTies(w, s) {
  if (s.ties) return s.ties;
  let best = null;
  for (const d of [1, 2]) {
    const ring = [];
    for (let j = -d; j <= d; j++) for (let i = -d; i <= d; i++) {
      if (Math.max(Math.abs(i), Math.abs(j)) !== d || !w.inBounds(s.x + i, s.y + j)) continue;
      ring.push((s.y + j) * w.w + s.x + i);
    }
    const solid = ring.filter(c => !open(w.cells[c])), share = 1 - solid.length / ring.length;
    if (share >= KNOT_TIE_SHARE - 1e-9 && (!best || share > best.share)) best = { share, solid };
  }
  return (s.ties = best ? best.solid : []);
}

/** In the world, after the floor (under the darkness): each seen live knot's loop; its tie marks once the moat is half cut. */
export function drawKnots(r, ctx, left, top, vw, vh) {
  const g = r.game, n = { marks: 0, ties: 0 };
  r.knotDrawn = n;
  if (!g.knots) return;
  const w = g.world, W = w.w;
  for (const s of g.knots.sites) {
    if (!liveSeen(g, s)) continue;
    const px = (s.x + 0.5) * CELL, py = (s.y + 0.5) * CELL;
    if (px + 4 * CELL < left || py + 4 * CELL < top || px - 4 * CELL > left + vw || py - 4 * CELL > top + vh) continue;
    ctx.save(); ctx.strokeStyle = KNOT_EDGE; ctx.shadowColor = KNOT_EDGE;
    ctx.shadowBlur = 8; ctx.lineWidth = 1.5; ctx.globalAlpha = 0.9;
    knotMark(ctx, px, py, 6); n.marks++;
    const ties = knotTies(w, s);
    if (ties.length) {
      ctx.shadowBlur = 0; ctx.globalAlpha = KNOT_LINE_A; ctx.lineWidth = 2;
      for (const c of ties) { const cx = c % W, cy = (c - cx) / W; ctx.strokeRect(cx * CELL + 5, cy * CELL + 5, CELL - 10, CELL - 10); n.ties++; }
    }
    ctx.restore();
  }
}

/** The beam hit a knot cell this frame (beam.js; dt: the frame's). Once held ≥ KNOT_WARN_S straight (a frame without a hit
 *  resets it): a warn tick ≤ 1 / KNOT_TICK_S, and on a seen knot the hint, once. */
export function knotHit(g, x, y, dt) {
  const k = g.knots, now = g.stats.time;
  if (!k) return;
  if (k.hitAt !== now) { // arcs may hit it again the same frame: count the frame once
    k.held = k.hitAt !== undefined && now - k.hitAt <= dt * 1.5 + 1e-9 ? (k.held || 0) + dt : dt;
    k.hitAt = now;
  }
  if (k.held < KNOT_WARN_S - 1e-9) return;
  if (k.tickAt === undefined || now - k.tickAt >= KNOT_TICK_S - 1e-9) { k.tickAt = now; k.ticks = (k.ticks || 0) + 1; if (g.audio) g.audio.knotTick(); }
  const s = k.sites.find(q => q.x === x && q.y === y);
  if (!k.hinted && s && knotSeen(g.world, s)) { k.hinted = true; k.hintUntil = now + KNOT_HINT_S; }
}

export const knotHint = g => !!(g.knots && g.knots.hintUntil !== undefined && g.stats.time < g.knots.hintUntil);

/** The toast for `knots.last` (main.js, on 'knot-freed' / 'knot-shattered'). */
export const knotToast = last => last && last.state === FREED ? `Knot freed +${last.pay.shard} ◆ +${last.pay.prism} ▲` : 'Knot shattered';

/** S-99b3: the map and its legend glyph: the loop at the map's size, in KNOT_EDGE. */
export function knotMapMark(m, x, y) { m.strokeStyle = KNOT_EDGE; m.lineWidth = 1.1; knotMark(m, x, y, 2.5); }

/** On the map: each seen live knot at its cell (freed or shattered: none). */
export function drawKnotMarks(m, g, sc, note) {
  if (!g.knots) return;
  const dim = hallDim(g, 'knot'); // S-105b: a Knotted world's unseen live knots too, dim
  for (const s of g.knots.sites) {
    const seen = liveSeen(g, s);
    if (!seen && !(dim && s.on && s.state === LIVE && g.world.cells[s.y * g.world.w + s.x] === T.KNOT)) continue;
    const x = (s.x + 0.5) * CELL, y = (s.y + 0.5) * CELL;
    if (!seen) m.globalAlpha = dim;
    knotMapMark(m, x * sc, y * sc); m.globalAlpha = 1;
    if (note) note('knot', x, y);
  }
}
