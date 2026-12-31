// S-129 Defend the Nexus on screen (the rules: defend.js), all over the darkness, no blur per frame (D-160): the pot as DEFEND_PIECES pips on the line a
// raider must reach, dark as they go; the raiders, small open triangles flying base first in the Rift's hue, a gold dot in one that has a piece; a mark
// at each way in for the seconds before a wave, on the screen's edge when it is out of view; and for good one thin segment of ring a rank held.
import { NEXUS_RADIUS, GLITCH_R, GLITCH_FADE_S, RIFT_RGB, CELL } from './config.js';
import { DEFEND_PIECES, DEFEND_RANKS, DEFEND_GRAB, DEFEND_CUT_S } from './config-2.js';
import { nexusPointerSpot } from './hud.js';

const HUE = `rgb(${RIFT_RGB})`, POT = '#ffd23d', TAU = Math.PI * 2;

/** A raider's sprite: its base leads (+x), its point trails. */
function raiderSprite(R, white) {
  const r = GLITCH_R;
  return R.glowSprite(`rd-${white ? 1 : 0}`, r * 1.4 + 2 + 18 / (R.zoom * R.dpr), g => {
    g.shadowBlur = 12; g.lineWidth = 2.5; g.lineJoin = 'round'; g.strokeStyle = g.shadowColor = white ? '#ffffff' : HUE;
    g.beginPath(); g.moveTo(r * 0.8, -r); g.lineTo(r * 0.8, r); g.lineTo(-r * 1.1, 0); g.closePath(); g.stroke();
  });
}

export function drawDefend(R, ctx, left, top, vw, vh) {
  const g = R.game, d = g.defend, n = g.nexus, run = d && d.run;
  if (!d || (!d.held && !run)) return;
  const m = NEXUS_RADIUS + 20;
  ctx.save(); ctx.lineCap = 'butt';
  if (n.x + m > left && n.x - m < left + vw && n.y + m > top && n.y - m < top + vh) {
    ctx.strokeStyle = HUE; ctx.lineWidth = 2; ctx.globalAlpha = 0.7;
    for (let k = 0; k < d.held; k++) { const a = -Math.PI / 2 + k / DEFEND_RANKS * TAU; ctx.beginPath(); ctx.arc(n.x, n.y, NEXUS_RADIUS - 8, a + 0.06, a + TAU / DEFEND_RANKS - 0.06); ctx.stroke(); }
    if (run) for (let k = 0; k < DEFEND_PIECES; k++) {
      const a = -Math.PI / 2 + (k + 0.5) / DEFEND_PIECES * TAU, x = n.x + Math.cos(a) * DEFEND_GRAB, y = n.y + Math.sin(a) * DEFEND_GRAB, on = k < run.pot;
      ctx.globalAlpha = on ? 1 : 0.35; ctx.beginPath(); ctx.arc(x, y, on ? 5.5 : 4, 0, TAU);
      if (on) { ctx.fillStyle = POT; ctx.fill(); ctx.strokeStyle = '#03040c'; ctx.lineWidth = 1.5; } else { ctx.strokeStyle = POT; ctx.lineWidth = 1; }
      ctx.stroke();
    }
  }
  if (run) for (const e of run.raiders) {
    const fade = e.fade !== undefined ? Math.max(0, e.fade / GLITCH_FADE_S) : Math.min(1, e.age / 0.3), sp = raiderSprite(R, e.flash > 0);
    ctx.save(); ctx.globalAlpha = fade; ctx.translate(e.x, e.y); ctx.save(); ctx.rotate(e.spin);
    ctx.drawImage(sp.canvas, -sp.half, -sp.half, sp.half * 2, sp.half * 2); ctx.restore();
    if (e.piece) { ctx.fillStyle = POT; ctx.beginPath(); ctx.arc(0, 0, 4.5, 0, TAU); ctx.fill(); }
    if (e.hp < e.maxHp && fade === 1) { ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(-12, -20, 24, 3); ctx.fillStyle = HUE; ctx.fillRect(-12, -20, 24 * Math.max(0, e.hp / e.maxHp), 3); }
    ctx.restore();
    if (e.cut) { // the wall it cuts, a corner more with each quarter of the time
      const x = e.cut.x * CELL, y = e.cut.y * CELL, k = e.cut.t / DEFEND_CUT_S;
      ctx.globalAlpha = 0.9; ctx.strokeStyle = HUE; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x + CELL / 2, y + CELL / 2, CELL * 0.36, -Math.PI / 2, -Math.PI / 2 + TAU * k); ctx.stroke();
    }
  }
  ctx.restore();
}

/** Screen pass: a chevron pointing in at each way the next wave will use, at the way itself or, out of view, on the screen's edge (the Nexus arrow's rule). */
export function drawWaysIn(R, ctx) {
  const g = R.game, run = g.defend && g.defend.run;
  R.waysIn = null;
  if (!run || (run.tell <= 0 && !run.plan.length)) return;
  R.waysIn = run.ways.map(w => {
    const s = R.worldToScreen(w.x, w.y), off = nexusPointerSpot(R.w, R.h, s.x, s.y, R.hudRects || []);
    return off ? { x: off.x, y: off.y, a: off.a, off: true } : { x: s.x, y: s.y, a: Math.atan2(g.nexus.y - w.y, g.nexus.x - w.x), off: false };
  });
  const k = g.motionOn() ? 0.75 + Math.sin(R.time * 9) * 0.25 : 1;
  ctx.save(); ctx.lineWidth = 3; ctx.lineJoin = 'round';
  for (const p of R.waysIn) {
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.globalAlpha = k;
    for (const [w, c] of [[7, '#03040c'], [3, HUE]]) { ctx.lineWidth = w; ctx.strokeStyle = c; for (const o of [-8, 3]) { ctx.beginPath(); ctx.moveTo(o - 5, -10); ctx.lineTo(o + 6, 0); ctx.lineTo(o - 5, 10); ctx.stroke(); } }
    ctx.restore();
  }
  ctx.restore();
}
