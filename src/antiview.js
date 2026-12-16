// S-107c1 the Antipode's look (D-434 / D-439, `07-…-52`); anti.js keeps the rules. A rhombus in a thin ring, pale gold.
// Shut: filled, its two plates closed. Open (pinned): the plates part (left and right halves ANTI_PART px apart, a bright
// seam between them) and go hollow. Its intent: a faint dashed ghost at I whenever I is not where it stands; pinned, the
// ghost pulses (it is reaching for that spot and can't). The rise: the rhombus faint inside a ring that closes in.
// The cells it bored: a pale-gold rim each, fading over ANTI_MARK_S. The mirrored beam (S-107b): a faint dashed tell from
// the first frame, bright once live. `r.antiDrawn` counts what was drawn (tests); off screen, nothing.
import { CELL } from './config.js';
import { ANTI_RGB, ANTI_RISE_S, ANTI_MARK_S, ANTI_PART } from './config-2.js';

const TAU = Math.PI * 2;
/** A rhombus (tall: half-width 0.7 × R), whole, or one half: side -1 the left, +1 the right. */
export function rhombus(ctx, x, y, R, side = 0) {
  ctx.beginPath();
  if (side) { ctx.moveTo(x, y - R); ctx.lineTo(x + side * R * 0.7, y); ctx.lineTo(x, y + R); ctx.closePath(); return; }
  ctx.moveTo(x, y - R); ctx.lineTo(x + R * 0.7, y); ctx.lineTo(x, y + R); ctx.lineTo(x - R * 0.7, y); ctx.closePath();
}

export function drawAnti(r, ctx, left = -Infinity, top = -Infinity, vw = Infinity, vh = Infinity) {
  const g = r.game, a = g.anti;
  r.antiDrawn = null;
  if (!a || a.down || a.state === 'rest' || g.endSeq) return;
  const L = a.ret || { x1: a.ix, y1: a.iy }, pad = CELL * 1.5; // the return line's far end too (S-107b)
  let x0 = Math.min(a.x, a.ix, L.x1), x1 = Math.max(a.x, a.ix, L.x1), y0 = Math.min(a.y, a.iy, L.y1), y1 = Math.max(a.y, a.iy, L.y1);
  for (const m of a.marks) { x0 = Math.min(x0, m.x * CELL); x1 = Math.max(x1, (m.x + 1) * CELL); y0 = Math.min(y0, m.y * CELL); y1 = Math.max(y1, (m.y + 1) * CELL); }
  if (x0 - pad > left + vw || y0 - pad > top + vh || x1 + pad < left || y1 + pad < top) return;
  const still = g.settings && g.settings.reducedMotion, col = `rgb(${ANTI_RGB})`, R = a.r * 1.5;
  const n = { body: 0, ghost: 0, open: 0, plates: 0, pulse: 0, ret: 0, rims: 0, rise: 0 };
  r.antiDrawn = n;
  ctx.save(); ctx.strokeStyle = ctx.fillStyle = ctx.shadowColor = col; ctx.shadowBlur = 10; ctx.lineWidth = 2; ctx.lineJoin = 'round';
  for (const m of a.marks) { // the bored cells: a pale-gold rim, fading
    ctx.globalAlpha = 0.8 * Math.min(1, m.t / ANTI_MARK_S); ctx.lineWidth = 1.5;
    ctx.strokeRect(m.x * CELL + 1.5, m.y * CELL + 1.5, CELL - 3, CELL - 3); n.rims++;
  }
  ctx.lineWidth = 2;
  if (a.state === 'rise') { // the tell: faint, inside a ring that closes in over ANTI_RISE_S
    const k = 1 - Math.max(0, a.riseT) / ANTI_RISE_S, pulse = still ? 1 : 0.6 + 0.4 * Math.sin(r.time * 9);
    ctx.globalAlpha = 0.4; rhombus(ctx, a.x, a.y, R); ctx.fill();
    ctx.globalAlpha = 0.3 + 0.5 * pulse; ctx.beginPath(); ctx.arc(a.x, a.y, R + 5 + (1 - k) * CELL, 0, TAU); ctx.stroke();
    n.rise = 1; n.body++; ctx.restore(); return;
  }
  if (a.open) { // the plates part: two hollow halves and a bright seam between them
    const s = ANTI_PART * (still ? 1 : 0.85 + 0.15 * Math.sin(r.time * 10));
    for (const side of [-1, 1]) { rhombus(ctx, a.x + side * s, a.y, R, side); ctx.stroke(); n.plates++; }
    ctx.globalAlpha = 0.9; ctx.fillStyle = '#ffffff'; ctx.fillRect(a.x - 1, a.y - R * 0.7, 2, R * 1.4); ctx.fillStyle = col;
    n.open++;
  } else { ctx.globalAlpha = 0.85; rhombus(ctx, a.x, a.y, R); ctx.fill(); ctx.globalAlpha = 1; ctx.beginPath(); ctx.moveTo(a.x, a.y - R); ctx.lineTo(a.x, a.y + R); ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = 2; }
  ctx.globalAlpha = 0.7; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(a.x, a.y, R + 5, 0, TAU); ctx.stroke(); n.body++;
  if (a.ret) { // S-107b the mirrored beam: faint dashed tell, bright once live (Drift: drawn, harmless)
    ctx.globalAlpha = L.live ? 0.9 : 0.35; ctx.lineWidth = L.live ? 3 : 1.5; ctx.setLineDash(L.live ? [] : [6, 5]);
    ctx.beginPath(); ctx.moveTo(L.x0, L.y0); ctx.lineTo(L.x1, L.y1); ctx.stroke(); ctx.setLineDash([]); n.ret = L.live ? 2 : 1;
  }
  if (Math.hypot(a.ix - a.x, a.iy - a.y) > 2) { // the ghost at I; pinned it pulses (reaching, and stopped)
    const p = a.pinned ? (still ? 0.6 : 0.4 + 0.35 * (0.5 + 0.5 * Math.sin(r.time * 7))) : 0.25;
    ctx.globalAlpha = p; ctx.shadowBlur = a.pinned ? 8 : 0; ctx.setLineDash([4, 4]);
    rhombus(ctx, a.ix, a.iy, a.pinned && !still ? R * (1 + 0.08 * Math.sin(r.time * 7)) : R); ctx.stroke(); n.ghost++;
    if (a.pinned) n.pulse = 1;
  }
  ctx.restore();
}

/** S-107c2 the map glyph: a small gold rhombus in a thin ring (legend and map). */
export function antiMark(m, x, y) {
  m.fillStyle = m.strokeStyle = `rgb(${ANTI_RGB})`; m.lineWidth = 1;
  rhombus(m, x, y, 3); m.fill();
  m.beginPath(); m.arc(x, y, 4.6, 0, TAU); m.stroke();
}

/** On the minimap and the map: the Antipode at its body while risen (rise or live) and not down; noted 'anti' for the legend. */
export function drawAntiMark(m, g, sc, note) {
  const a = g.anti;
  if (!a || a.down || a.state === 'rest') return;
  antiMark(m, a.x * sc, a.y * sc);
  if (note) note('anti', a.x, a.y);
}
