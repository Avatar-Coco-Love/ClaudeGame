// S-102a Seam reads (D-387): how a seam shows; the rule stays in seam.js. A seam cell's own fill / edge (SEAM_FILL /
// SEAM_EDGE, pale copper) come from the terrain chunks; over them each seen live seam draws its grain line through its
// still-standing cells' centres, and a bright cap across each cell that may be cut now (an end, or the open front: a cell
// next to an open one), so the way in reads before the first cut. Toasts on pay / snap (main.js). S-102b: the open front's
// caps pulse (an untouched end's stays steady); a beam held ≥ SEAM_WARN_S straight on an out-of-grain cell ticks (the
// knot's rule, D-361 / D-362: a graze is quiet; in grain never); the map draws a seen live seam's path in copper ('seam').
import { CELL, T } from './config.js';
import { SEAM_EDGE, SEAM_WARN_S, SEAM_TICK_S, SEAM_PULSE_HZ } from './config-2.js';
import { LIVE, PAID, inGrain } from './seam.js';
import { hallDim } from './hallmark.js';

const CAP = '#fff4e0';

/** In the world, after the knots (under the darkness): each seen live seam's grain line and its caps. */
export function drawSeams(r, ctx, left, top, vw, vh) {
  const g = r.game, n = { lines: 0, caps: 0, pulse: 0 };
  r.seamDrawn = n;
  if (!g.seams) return;
  const w = g.world, W = w.w, at = c => [((c % W) + 0.5) * CELL, (Math.floor(c / W) + 0.5) * CELL];
  const beat = 0.6 + 0.4 * Math.sin(g.stats.time * SEAM_PULSE_HZ * Math.PI * 2); // S-102b: the open front's caps
  for (const s of g.seams.sites) {
    if (!s.on || s.state !== LIVE || !s.cells.some(c => w.explored[c])) continue;
    const [bx, by] = at(s.cells[Math.floor(s.cells.length / 2)]), R = 6 * CELL;
    if (bx + R < left || by + R < top || bx - R > left + vw || by - R > top + vh) continue;
    const up = k => w.cells[s.cells[k]] === T.SEAM && w.explored[s.cells[k]];
    ctx.save(); ctx.lineCap = 'round';
    ctx.strokeStyle = SEAM_EDGE; ctx.globalAlpha = 0.85; ctx.lineWidth = 2;
    ctx.beginPath();
    for (let k = 0; k < s.cells.length; k++) {
      if (!up(k)) continue;
      const [x, y] = at(s.cells[k]);
      if (k > 0 && up(k - 1)) ctx.lineTo(x, y); else ctx.moveTo(x, y);
      if (!(k + 1 < s.cells.length && up(k + 1))) { const [px, py] = k > 0 ? at(s.cells[k - 1]) : at(s.cells[k + 1]); ctx.lineTo(x + (x - px) * 0.3, y + (y - py) * 0.3); }
      n.lines++;
    }
    ctx.stroke();
    ctx.strokeStyle = CAP; ctx.shadowColor = SEAM_EDGE; ctx.shadowBlur = 6; ctx.globalAlpha = 1; ctx.lineWidth = 2.5;
    for (let k = 0; k < s.cells.length; k++) {
      if (!up(k) || !inGrain(s, k)) continue;
      const [x, y] = at(s.cells[k]), [ox, oy] = at(s.cells[k === 0 || s.open[k - 1] ? (k + 1 < s.cells.length ? k + 1 : k - 1) : k - 1]);
      const dx = Math.sign(x - ox), dy = Math.sign(y - oy), h = CELL * 0.32; // the cap sits on the cell's outer side, across the grain
      const front = s.open[k - 1] || s.open[k + 1]; ctx.globalAlpha = front ? beat : 1; if (front) n.pulse++;
      ctx.beginPath(); ctx.moveTo(x + dx * h - dy * h, y + dy * h - dx * h); ctx.lineTo(x + dx * h + dy * h, y + dy * h + dx * h); ctx.stroke();
      n.caps++;
    }
    ctx.restore();
  }
}

/** The toast for `seams.last` (main.js, on 'seam-paid' / 'seam-snapped'). */
export const seamToast = last => last && last.state === PAID ? `Seam cut clean +${last.pay.shard} ◆ +${last.pay.prism} ▲` : 'The seam snapped';

/** S-102b: the beam hit a seam cell this frame (beam.js). Out of grain, held ≥ SEAM_WARN_S straight (a frame without such a
 *  hit resets it): a warn tick ≤ 1 / SEAM_TICK_S. A hit in grain never ticks (and does not count toward the hold). */
export function seamHit(g, x, y, dt) {
  const m = g.seams, hit = m && m.at.get(y * g.world.w + x);
  if (!hit) return;
  const s = m.sites[hit[0]];
  if (!s.on || s.state !== LIVE || s.open[hit[1]] || inGrain(s, hit[1])) return;
  const now = g.stats.time;
  if (m.hitAt !== now) { m.held = m.hitAt !== undefined && now - m.hitAt <= dt * 1.5 + 1e-9 ? (m.held || 0) + dt : dt; m.hitAt = now; }
  if (m.held < SEAM_WARN_S - 1e-9) return;
  if (m.tickAt === undefined || now - m.tickAt >= SEAM_TICK_S - 1e-9) { m.tickAt = now; m.ticks = (m.ticks || 0) + 1; if (g.audio) g.audio.seamTick(); }
}

/** S-102b: the map / legend glyph: a short bent copper line with a bright cap at one end, at the map's size. */
export function seamMapMark(m, x, y) {
  m.strokeStyle = SEAM_EDGE; m.lineWidth = 1.4; m.lineCap = m.lineJoin = 'round';
  m.beginPath(); m.moveTo(x - 3.5, y - 3); m.lineTo(x + 1.5, y - 3); m.lineTo(x + 1.5, y + 3.5); m.stroke();
  m.strokeStyle = CAP; m.beginPath(); m.moveTo(x - 3.5, y - 4.5); m.lineTo(x - 3.5, y - 1.5); m.stroke();
}

/** On the map: each seen live seam's path (its standing cells, end to end) in copper, noted at its bend (paid or snapped: none). */
export function drawSeamMarks(m, g, sc, note) {
  if (!g.seams) return;
  const w = g.world, W = w.w, dim = hallDim(g, 'seam'); // S-105b: a Grained world's unseen live seams too, dim
  for (const s of g.seams.sites) {
    if (!s.on || s.state !== LIVE) continue;
    const seen = s.cells.some(c => w.explored[c]);
    if (!seen && !dim) continue;
    m.strokeStyle = SEAM_EDGE; m.lineWidth = 1.6; m.lineCap = m.lineJoin = 'round'; m.beginPath();
    s.cells.forEach((c, k) => { const x = ((c % W) + 0.5) * CELL * sc, y = (Math.floor(c / W) + 0.5) * CELL * sc; m[k ? 'lineTo' : 'moveTo'](x, y); });
    if (!seen) m.globalAlpha = dim;
    m.stroke(); m.globalAlpha = 1;
    if (note) note('seam', (s.x + 0.5) * CELL, (s.y + 0.5) * CELL);
  }
}
