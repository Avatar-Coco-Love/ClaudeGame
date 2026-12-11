// S-103c2 the Triad's own reads (D-393, `07-…-48`): its look over the darkness and its map mark. triad.js keeps the rules.
// Linked tether: a solid bright line with a slow travelling glint. Severed: two short dashed stubs from the Nodes toward the
// rock (where the line first enters a solid cell, from each end; 0.6–1.2 cells, never past halfway) with sparking tips (a dashed line never hurts,
// S-103b). A linked Node is filled with a pale shield ring; an open one hollow and flickering. The Heart: a hexagon, bare
// its edge breaks into 6 open strokes and a pulse ring spreads. Each fallen Node's spot: a thin knit arc (the time left).
// Map: a seen live Triad (stirred, its Heart's cell explored) a small filled hexagon with three satellite dots.
import { CELL } from './config.js';
import { TRIAD_RGB, TRIAD_HUE, TRIAD_RISE_S, TRIAD_NODE_R, TRIAD_KNIT_S, TRIAD_KNIT_LONG_S, TRIAD_TETHER_TELL_S } from './config-2.js';
import { solidOnLine } from './triad.js';

const TAU = Math.PI * 2, PAIRS = [[0, 1], [1, 2], [2, 0]], GLINT_HZ = 0.4, PULSE_S = 1.2, STUB_MIN = CELL * 0.6, STUB_MAX = CELL * 1.2;
const CULL_PAD = CELL * 1.6; // past the bare Heart's widest pulse ring (0.42 × 2.6 cells) plus its 10 px glow
const hexPath = (ctx, x, y, R, a = 0) => { ctx.beginPath(); for (let k = 0; k < 6; k++) { const b = a + k * TAU / 6; ctx[k ? 'lineTo' : 'moveTo'](x + Math.cos(b) * R, y + Math.sin(b) * R); } ctx.closePath(); };

/** Where the segment (x0, y0)–(x1, y1) first enters a solid cell, as a 0…1 fraction of it (1: never). */
export function rockAt(w, x0, y0, x1, y1) {
  const c = solidOnLine(w, x0, y0, x1, y1);
  if (!c) return 1;
  const dx = x1 - x0, dy = y1 - y0;
  let lo = 0, hi = 1; // slab clip of the segment against the cell's box: the entry fraction is `lo`
  for (const [p, d, a, b] of [[x0, dx, c.x * CELL, (c.x + 1) * CELL], [y0, dy, c.y * CELL, (c.y + 1) * CELL]]) {
    if (!d) continue;
    const t0 = (a - p) / d, t1 = (b - p) / d;
    lo = Math.max(lo, Math.min(t0, t1)); hi = Math.min(hi, Math.max(t0, t1));
  }
  return Math.max(0, Math.min(1, lo));
}

/** The world pass (over the darkness, beside the spitter tells). `r.triadDrawn` counts what was drawn (tests); off screen
 *  (the box round its Heart and Nodes, padded for the pulse ring and glow, misses the view) nothing is drawn and
 *  `r.triadCulled` is set (audits 330 / 334 debt, D-415). */
export function drawTriad(r, ctx, left = -Infinity, top = -Infinity, vw = Infinity, vh = Infinity) {
  const g = r.game, t = g.triad;
  r.triadDrawn = null; r.triadCulled = false;
  if (!t || t.down || t.state === 'rest' || g.endSeq) return;
  let x0 = t.heart.x, y0 = t.heart.y, x1 = x0, y1 = y0;
  for (const q of t.nodes) { x0 = Math.min(x0, q.x); y0 = Math.min(y0, q.y); x1 = Math.max(x1, q.x); y1 = Math.max(y1, q.y); }
  if (x0 - CULL_PAD > left + vw || y0 - CULL_PAD > top + vh || x1 + CULL_PAD < left || y1 + CULL_PAD < top) { r.triadCulled = true; return; }
  const still = g.settings && g.settings.reducedMotion, col = `rgb(${TRIAD_RGB})`, h = t.heart, n = { rise: 0, linked: 0, stubs: 0, shields: 0, open: 0, arcs: 0, bare: 0 };
  r.triadDrawn = n;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter'; ctx.lineJoin = ctx.lineCap = 'round';
  ctx.strokeStyle = ctx.fillStyle = ctx.shadowColor = col; ctx.shadowBlur = 10;
  if (t.state === 'rise') { // the rise tell: a pulsing floor hexagon growing over TRIAD_RISE_S
    const k = 1 - t.riseT / TRIAD_RISE_S, pulse = still ? 1 : 0.5 + 0.5 * Math.sin(r.time * 9);
    ctx.globalAlpha = 0.3 + 0.6 * pulse; ctx.lineWidth = 2.5; hexPath(ctx, h.x, h.y, CELL * (0.3 + 0.5 * k)); ctx.stroke();
    n.rise = 1; ctx.restore(); return;
  }
  const N = t.nodes, w = g.world, surge = g.mode === 'surge';
  PAIRS.forEach(([a, b], k) => {
    const A = N[a], B = N[b];
    if (!A.alive || !B.alive) return;
    if (t.links[k]) {
      const tell = surge && t.cd[k] > 0 && t.cd[k] <= TRIAD_TETHER_TELL_S; // S-103b: re-arming, it flashes
      ctx.lineWidth = tell ? 3.5 : 2.5; ctx.globalAlpha = tell ? (still ? 1 : 0.6 + 0.4 * Math.sin(r.time * 30)) : 0.9;
      ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.stroke();
      const f = still ? 0.5 : (r.time * GLINT_HZ + k / 3) % 1, gx = A.x + (B.x - A.x) * f, gy = A.y + (B.y - A.y) * f; // the glint
      ctx.globalAlpha = 1; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(gx, gy, 2.6, 0, TAU); ctx.fill(); ctx.fillStyle = col;
      n.linked++; return;
    }
    ctx.setLineDash([5, 5]); ctx.lineWidth = 1.5; // severed: a dashed stub from each Node to the rock, its tip sparking
    for (const [P, Q] of [[A, B], [B, A]]) {
      const L = Math.hypot(Q.x - P.x, Q.y - P.y) || 1, s = Math.min(L / 2, Math.max(STUB_MIN, Math.min(STUB_MAX, rockAt(w, P.x, P.y, Q.x, Q.y) * L))) / L;
      const ex = P.x + (Q.x - P.x) * s, ey = P.y + (Q.y - P.y) * s; // to the rock, but always visible and never past halfway
      ctx.globalAlpha = 0.55; ctx.beginPath(); ctx.moveTo(P.x, P.y); ctx.lineTo(ex, ey); ctx.stroke();
      const sp = still ? 0.8 : 0.4 + 0.6 * Math.abs(Math.sin(r.time * 23 + k * 2 + (P === A ? 0 : 1)));
      ctx.globalAlpha = sp; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(ex, ey, 1.6 + 1.4 * sp, 0, TAU); ctx.fill(); ctx.fillStyle = col;
      n.stubs++;
    }
    ctx.setLineDash([]);
  });
  const bare = !N.some(q => q.alive), next = bare ? N.find(q => !q.alive) : null;
  for (const q of N) {
    if (!q.alive) { // the knit arc round a fallen Node's spot: fills as it re-forms (bare: only the next one back)
      const p = bare ? (q === next ? 1 - t.ret / TRIAD_KNIT_LONG_S : 0) : 1 - q.knit / TRIAD_KNIT_S;
      ctx.lineWidth = 1; ctx.globalAlpha = 0.25; ctx.beginPath(); ctx.arc(q.x, q.y, TRIAD_NODE_R, 0, TAU); ctx.stroke();
      if (p > 0) { ctx.lineWidth = 2; ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.arc(q.x, q.y, TRIAD_NODE_R, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, p)); ctx.stroke(); }
      n.arcs++; continue;
    }
    const a = t.ang + q.k * TAU / 3, R = TRIAD_NODE_R, fl = q.open && !still ? 0.55 + 0.45 * Math.sin(r.time * 14 + q.k) : 1;
    ctx.beginPath(); for (let j = 0; j < 3; j++) { const b = a + j * TAU / 3; ctx[j ? 'lineTo' : 'moveTo'](q.x + Math.cos(b) * R, q.y + Math.sin(b) * R); } ctx.closePath();
    ctx.lineWidth = 2; ctx.globalAlpha = fl; ctx.stroke();
    if (q.open) { n.open++; continue; }
    ctx.globalAlpha = 0.6; ctx.fill(); // shielded: filled, with a pale ring
    ctx.globalAlpha = 0.5; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(q.x, q.y, R + 4, 0, TAU); ctx.stroke();
    n.shields++;
  }
  const a0 = t.ang * 0.5, HR = CELL * 0.42;
  if (bare) { // the Heart bare: 6 open strokes (gaps at the corners) and a pulse ring spreading from it
    const pulse = still ? 1 : 0.75 + 0.25 * Math.sin(r.time * 8);
    ctx.lineWidth = 3; ctx.globalAlpha = pulse; ctx.beginPath();
    for (let k = 0; k < 6; k++) {
      const b0 = a0 + k * TAU / 6, b1 = b0 + TAU / 6, x0 = h.x + Math.cos(b0) * HR, y0 = h.y + Math.sin(b0) * HR, x1 = h.x + Math.cos(b1) * HR, y1 = h.y + Math.sin(b1) * HR;
      ctx.moveTo(x0 + (x1 - x0) * 0.2, y0 + (y1 - y0) * 0.2); ctx.lineTo(x0 + (x1 - x0) * 0.8, y0 + (y1 - y0) * 0.8);
    }
    ctx.stroke();
    ctx.globalAlpha = 0.5 * pulse; hexPath(ctx, h.x, h.y, HR * 0.55, a0); ctx.fill();
    const s = still ? 0.5 : (r.time / PULSE_S) % 1;
    ctx.lineWidth = 1.5; ctx.globalAlpha = 0.7 * (1 - s); hexPath(ctx, h.x, h.y, HR * (1 + 1.6 * s), a0); ctx.stroke();
    n.bare = 1;
  } else {
    const pulse = still ? 1 : 0.75 + 0.25 * Math.sin(r.time * 2);
    ctx.lineWidth = 2; ctx.globalAlpha = pulse; hexPath(ctx, h.x, h.y, HR, a0); ctx.stroke();
    ctx.globalAlpha = 0.25 * pulse; ctx.fill();
  }
  ctx.restore();
}

/** A seen live Triad: stirred (both bosses down), not broken, its Heart's cell explored. */
export function triadSeen(g) {
  const t = g.triad;
  if (!t || t.down || !t.stirred) return false;
  const w = g.world, x = Math.floor(t.heart.x / CELL), y = Math.floor(t.heart.y / CELL);
  return !!w.explored[y * w.w + x];
}

/** The map mark and its legend glyph: a small filled hexagon (the Heart) with three satellite dots (its Nodes). */
export function triadMark(m, x, y) {
  m.fillStyle = TRIAD_HUE;
  hexPath(m, x, y, 2.4, Math.PI / 6); m.fill();
  for (let k = 0; k < 3; k++) { const b = -Math.PI / 2 + k * TAU / 3; m.beginPath(); m.arc(x + Math.cos(b) * 4.4, y + Math.sin(b) * 4.4, 0.95, 0, TAU); m.fill(); }
}

/** On the map: the Triad at its Heart while seen and live; once broken, none. */
export function drawTriadMark(m, g, sc, note) {
  if (!triadSeen(g)) return;
  const { x, y } = g.triad.heart;
  triadMark(m, x * sc, y * sc);
  if (note) note('triad', x, y);
}
