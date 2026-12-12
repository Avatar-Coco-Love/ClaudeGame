// S-92b Bolides read (D-310): how a bolide looks, maps and sounds; the rules stay in bolide.js. In play: a hexagon BOLIDE_R
// with a double outline and three inner facet lines in BOLIDE_HUE, turning slowly while towed (still under reduced motion);
// the line a thin stroke core → bolide, brighter when taut. Resting in its sealed pocket it is unseen: a site shows once a
// cell of its ring of 16 is open and explored (found by carving, like a vault), and stays shown. Map: an outlined hexagon
// with a centre dot (no other mark has it). Sound (bolide.js calls): a low hum while towing, a soft knock going taut, the
// deposit chime at banking. Toast: "Bolide banked +n ◆ +n ▲".
import { CELL, RESOURCE } from './config.js';
import { BOLIDE_R, BOLIDE_HUE, BOLIDE_TURN, BOLIDE_LINE_A, BOLIDE_TAUT_A } from './config-2.js';
import { hallDim } from './hallmark.js';

const RPX = BOLIDE_R * CELL;

/** Sticky: the site's pocket was opened to the world and seen (a ring-of-16 cell open and explored), or it is towed / moved. */
export function bolideSeen(w, s, towing = false) {
  if (s.seen || towing) return (s.seen = true);
  const W = w.w;
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
    if (Math.max(Math.abs(i), Math.abs(j)) !== 2) continue;
    const k = (s.y + j) * W + s.x + i;
    if (w.explored[k] && !w.solid(s.x + i, s.y + j)) return (s.seen = true);
  }
  return false;
}

/** A hexagon path of radius r, turned by a. */
function hex(c, x, y, r, a) {
  c.beginPath();
  for (let k = 0; k < 6; k++) { const t = a + k * Math.PI / 3; c[k ? 'lineTo' : 'moveTo'](x + Math.cos(t) * r, y + Math.sin(t) * r); }
  c.closePath();
}

/** In the world, after the floor (under pickups, creatures and the core). Counts what it drew on `r.bolideDrawn` (tests). */
export function drawBolides(r, ctx, left, top, vw, vh) {
  const g = r.game, B = g.bolides, n = { hex: 0, line: 0, taut: 0 };
  r.bolideDrawn = n;
  const dt = r.bolideT === undefined ? 0 : Math.max(0, Math.min(0.1, r.time - r.bolideT));
  r.bolideT = r.time;
  if (!B) return;
  const still = !!(g.settings && g.settings.reducedMotion);
  ctx.save(); ctx.strokeStyle = BOLIDE_HUE; ctx.lineCap = ctx.lineJoin = 'round';
  B.sites.forEach((s, id) => {
    const towing = B.latched === id, b = s.b;
    if (!s.on || !bolideSeen(g.world, s, towing)) return;
    if (towing) {
      if (!still) s.ang = ((s.ang || 0) + BOLIDE_TURN * dt) % (Math.PI * 2);
      const p = g.player, d = Math.hypot(b.x - p.x, b.y - p.y) || 1, ux = (b.x - p.x) / d, uy = (b.y - p.y) / d;
      ctx.globalAlpha = B.taut ? BOLIDE_TAUT_A : BOLIDE_LINE_A; ctx.lineWidth = B.taut ? 1.5 : 1;
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(b.x - ux * RPX, b.y - uy * RPX); ctx.stroke();
      n.line++; if (B.taut) n.taut++;
    }
    if (b.x + RPX < left || b.y + RPX < top || b.x - RPX > left + vw || b.y - RPX > top + vh) return;
    const a = s.ang || 0;
    ctx.globalAlpha = 0.95; ctx.lineWidth = 1.5; hex(ctx, b.x, b.y, RPX, a); ctx.stroke();
    ctx.globalAlpha = 0.55; ctx.lineWidth = 1; hex(ctx, b.x, b.y, RPX - 4, a); ctx.stroke();
    ctx.beginPath(); // three facet lines: centre to every other inner vertex
    for (let k = 0; k < 6; k += 2) { const t = a + k * Math.PI / 3; ctx.moveTo(b.x, b.y); ctx.lineTo(b.x + Math.cos(t) * (RPX - 4), b.y + Math.sin(t) * (RPX - 4)); }
    ctx.stroke();
    n.hex++;
  });
  ctx.restore();
}

/** Minimap + map: a seen live bolide, an outlined hexagon with a centre dot, noted "bolide" for the legend. */
export function drawBolideMarks(m, g, sc, note) {
  const B = g.bolides;
  if (!B) return;
  m.save(); const dim = hallDim(g, 'bolide'); // S-105b: a Heavy world's unseen live bolides too, dim
  B.sites.forEach((s, id) => {
    if (!s.on) return;
    const seen = bolideSeen(g.world, s, B.latched === id);
    if (!seen && !dim) return;
    m.globalAlpha = seen ? 1 : dim;
    bolideMark(m, s.b.x * sc, s.b.y * sc);
    if (note) note('bolide', s.b.x, s.b.y);
  });
  m.restore();
}

/** The map mark and its legend glyph. */
export function bolideMark(m, x, y) {
  m.strokeStyle = m.fillStyle = BOLIDE_HUE; m.lineWidth = 1.25;
  hex(m, x, y, 3.5, 0); m.stroke();
  m.beginPath(); m.arc(x, y, 1.1, 0, Math.PI * 2); m.fill();
}

/** "Bolide banked +30 ◆ +6 ▲" from bolide.js's `banked`. */
export const bankToast = pay => 'Bolide banked ' + Object.keys(pay).filter(k => pay[k]).map(k => `+${pay[k]} ${RESOURCE[k].glyph}`).join(' ');
