// S-91b Seeps read (D-297): how a seep looks, maps and sounds; the rules stay in seep.js. In play: each flooded cell a soft
// fill in SEEP_HUE, the newest (the front) brighter; steeped ore (an ore cell 4-adjacent to the flood) a thin inner line; a
// dormant spring one dim dot. No light source (Beacons own light). Map: a seen spring a dot, the flood's explored cells pale.
// Sound: a soft drip a flooded cell while the core is within SEEP_HEAR cells, one tone when the volume is used (seep.js calls).
import { CELL, T, SEEP_HUE, SEEP_ALPHA, SEEP_REACH } from './config.js';
import { hallDim } from './hallmark.js';

export const ORE = new Set([T.CRYSTAL, T.PRISM, T.LUMEN, T.TIDE, T.CALX]);
const N4 = [[0, -1], [1, 0], [0, 1], [-1, 0]];

/** The ore cells a site steeps (4-adjacent to its flood): the inner line's cells, read with seep.js's seepBonus rule. */
export function steepedCells(w, s) {
  const out = new Set(), W = w.w;
  for (const c of s.flood) {
    const x = c % W, y = (c - x) / W;
    for (const [i, j] of N4) { const k = (y + j) * W + x + i; if (w.inBounds(x + i, y + j) && ORE.has(w.cells[k])) out.add(k); }
  }
  return out;
}

/** In the world, after the floor (under pickups and creatures). Counts what it drew on `r.seepDrawn` for tests. */
export function drawSeeps(r, ctx, left, top, vw, vh) {
  const g = r.game, w = g.world, W = w.w, n = { fill: 0, front: 0, steeped: 0, dormant: 0 };
  r.seepDrawn = n;
  if (!g.seeps) return;
  const R = (SEEP_REACH + 2) * CELL;
  ctx.save(); ctx.fillStyle = ctx.strokeStyle = SEEP_HUE; ctx.lineWidth = 1;
  for (const s of g.seeps.sites) {
    const sx = (s.x + 0.5) * CELL, sy = (s.y + 0.5) * CELL;
    if (!s.on || sx + R < left || sy + R < top || sx - R > left + vw || sy - R > top + vh) continue;
    const vis = c => { const x = (c % W) * CELL, y = Math.floor(c / W) * CELL; return x + CELL > left && y + CELL > top && x < left + vw && y < top + vh ? [x, y] : null; };
    if (!s.flood.length) { // dormant: one dim dot in the sealed spring
      if (vis(s.spring)) { ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.arc(sx, sy, 2.5, 0, Math.PI * 2); ctx.fill(); n.dormant++; }
      continue;
    }
    s.flood.forEach((c, i) => {
      const p = vis(c); if (!p) return;
      const front = i === s.flood.length - 1 && s.flood.length < SEEP_REACH;
      ctx.globalAlpha = front ? SEEP_ALPHA * 2 : SEEP_ALPHA; ctx.fillRect(p[0], p[1], CELL, CELL);
      n.fill++; if (front) n.front++;
    });
    ctx.globalAlpha = 0.8;
    for (const c of steepedCells(w, s)) { const p = vis(c); if (p) { ctx.strokeRect(p[0] + 4.5, p[1] + 4.5, CELL - 9, CELL - 9); n.steeped++; } }
  }
  ctx.restore();
}

/** Minimap + map: a seen spring (any cell of its 3×3 explored; `s.seen` is kept) a dot; its explored flood cells pale. */
export function drawSeepMarks(m, g, sc, note) {
  if (!g.seeps) return;
  const w = g.world, W = w.w, cs = CELL * sc;
  m.save(); m.fillStyle = SEEP_HUE; const dim = hallDim(g, 'seep'); // S-105b: a Welling world's unseen unwoken springs too, dim
  for (const s of g.seeps.sites) {
    if (!s.on) continue;
    if (!(s.seen || (s.seen = seepSeen(w, s)))) {
      if (dim && !s.woke) { m.globalAlpha = dim; seepDot(m, (s.x + 0.5) * cs, (s.y + 0.5) * cs); m.globalAlpha = 1; if (note) note('seep', (s.x + 0.5) * CELL, (s.y + 0.5) * CELL); }
      continue;
    }
    m.globalAlpha = 0.5;
    for (const c of s.flood) if (w.explored[c]) m.fillRect((c % W) * cs, Math.floor(c / W) * cs, cs, cs);
    m.globalAlpha = 1; seepDot(m, (s.x + 0.5) * cs, (s.y + 0.5) * cs);
    if (note) note('seep', (s.x + 0.5) * CELL, (s.y + 0.5) * CELL);
  }
  m.restore();
}
export const seepSeen = (w, s) => { for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (w.explored[(s.y + j) * w.w + s.x + i]) return true; return false; };

/** The map mark and its legend glyph: a pale dot. */
export function seepDot(m, x, y) { m.beginPath(); m.arc(x, y, 2, 0, Math.PI * 2); m.fill(); }
