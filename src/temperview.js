// S-94b1 Temper reads in play (D-316): how a vein shows the heat key; the rules stay in temper.js. A T.TEMPER cell is a dark
// ember fill with a cross-hatch (terrain.js), so it never rests on colour against the Kiln edges. Lit: while the core's heat
// is at the key (≥ TEMPER_HEAT) and the core is within TEMPER_NEAR cells of a seen vein, each standing cell gets a bright
// TEMPER_LIT outline that pulses slowly (steady under reduced motion): the player sees the key turn. The heat arc (heat.js)
// shows two ticks at the key while near a seen vein. A beam on a cold cell sparks dull grey (beam.js, as a quenched lock).
import { CELL, T } from './config.js';
import { TEMPER_HEAT, TEMPER_NEAR, TEMPER_LIT, TEMPER_PULSE } from './config-2.js';

/** Sticky: a live vein is seen once any of its cells is explored. */
export function temperSeen(w, s) {
  if (!s.seen && s.cells.some(c => w.explored[c])) s.seen = true;
  return !!s.seen;
}

/** True when the core is within TEMPER_NEAR cells (centre to cell centre) of a standing cell of a live, seen vein. */
export function nearTemper(g, s) {
  const w = g.world, p = g.player, R = TEMPER_NEAR * CELL;
  if (!s.on || s.paid || !temperSeen(w, s)) return false;
  return s.cells.some(c => w.cells[c] === T.TEMPER && Math.hypot(((c % w.w) + 0.5) * CELL - p.x, (Math.floor(c / w.w) + 0.5) * CELL - p.y) <= R);
}

/** Any live, seen vein near the core (the heat arc's ticks). */
export const temperNear = g => !!(g.tempers && g.tempers.sites.some(s => nearTemper(g, s)));
export const temperHot = g => g.heat >= TEMPER_HEAT - 1e-9;

/** In the world, after the floor: a near vein's standing cells, outlined bright while the key is turned. Counts on `r.temperDrawn`. */
export function drawTempers(r, ctx, left, top, vw, vh) {
  const g = r.game, n = { lit: 0, near: 0 };
  r.temperDrawn = n;
  if (!g.tempers || !g.tempers.at.size) return;
  const w = g.world, hot = temperHot(g), still = !g.motionOn();
  ctx.save(); ctx.strokeStyle = TEMPER_LIT; ctx.shadowColor = TEMPER_LIT; ctx.lineWidth = 2;
  ctx.globalAlpha = still ? 0.9 : 0.65 + 0.35 * Math.sin(r.time * Math.PI * 2 / TEMPER_PULSE);
  for (const s of g.tempers.sites) {
    if (!nearTemper(g, s)) continue;
    n.near++;
    if (!hot) continue;
    for (const c of s.cells) {
      if (w.cells[c] !== T.TEMPER) continue;
      const x = (c % w.w) * CELL, y = Math.floor(c / w.w) * CELL;
      if (x + CELL < left || y + CELL < top || x > left + vw || y > top + vh) continue;
      ctx.shadowBlur = 8; ctx.strokeRect(x + 2, y + 2, CELL - 4, CELL - 4); n.lit++;
    }
  }
  ctx.restore();
}
