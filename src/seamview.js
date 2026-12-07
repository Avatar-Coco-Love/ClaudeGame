// S-102a Seam reads (D-387): how a seam shows; the rule stays in seam.js. A seam cell's own fill / edge (SEAM_FILL /
// SEAM_EDGE, pale copper) come from the terrain chunks; over them each seen live seam draws its grain line through its
// still-standing cells' centres, and a bright cap across each cell that may be cut now (an end, or the open front: a cell
// next to an open one), so the way in reads before the first cut. Toasts on pay / snap (main.js). S-102b adds the front's
// pulse, the warn tick, sounds, the map mark, Guide and legend rows.
import { CELL, T } from './config.js';
import { SEAM_EDGE } from './config-2.js';
import { LIVE, PAID, inGrain } from './seam.js';

const CAP = '#fff4e0';

/** In the world, after the knots (under the darkness): each seen live seam's grain line and its caps. */
export function drawSeams(r, ctx, left, top, vw, vh) {
  const g = r.game, n = { lines: 0, caps: 0 };
  r.seamDrawn = n;
  if (!g.seams) return;
  const w = g.world, W = w.w, at = c => [((c % W) + 0.5) * CELL, (Math.floor(c / W) + 0.5) * CELL];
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
      ctx.beginPath(); ctx.moveTo(x + dx * h - dy * h, y + dy * h - dx * h); ctx.lineTo(x + dx * h + dy * h, y + dy * h + dx * h); ctx.stroke();
      n.caps++;
    }
    ctx.restore();
  }
}

/** The toast for `seams.last` (main.js, on 'seam-paid' / 'seam-snapped'). */
export const seamToast = last => last && last.state === PAID ? `Seam cut clean +${last.pay.shard} ◆ +${last.pay.prism} ▲` : 'The seam snapped';
