// S-118b the Wanderer on screen (sim: wander.js): the body over the darkness, its light, its mark on both maps, its words and how near its
// bed sounds. A slow pinwheel of eight points; the arc round it fills with the time you kept it company, full once it has given.
import { CELL, KINDS, RESOURCE } from './config.js';
import { WANDER_R, WANDER_LIGHT, WANDER_HUE, WANDER_HEAR, WANDER_NEAR, WANDER_KEEP_S, WANDER_FADE_S } from './config-2.js';

const RGB = [1, 3, 5].map(k => parseInt(WANDER_HUE.slice(k, k + 2), 16)).join(', ');

export const wanderToast = pay => `The Wanderer leaves ${KINDS.filter(k => pay[k]).map(k => `${pay[k]} ${RESOURCE[k].glyph}`).join(' + ')}`;
export const WANDER_DIVE = 'The Wanderer dives: your beam scared it';

/** 0…1: how there it is (in at its coming, out as it leaves or dives). */
const shown = v => (v.gone === null ? Math.min(1, v.age / WANDER_FADE_S) : Math.max(0, 1 - v.gone / WANDER_FADE_S));

/** 0…1 for the music's bed: from WANDER_HEAR cells in, full where its company starts. */
export function wanderHum(game) {
  const v = game.wander.visit; if (!v || v.gone !== null) return 0;
  const d = Math.hypot(game.player.x - v.x, game.player.y - v.y) / CELL;
  return Math.max(0, Math.min(1, (WANDER_HEAR - d) / (WANDER_HEAR - WANDER_NEAR)));
}

/** Eight points, each leaning the same way: a pinwheel of radius r. */
function star(ctx, x, y, r, rot) {
  ctx.beginPath();
  for (let k = 0; k < 8; k++) {
    const a = rot + k * Math.PI / 4, R = k % 2 ? r * 0.72 : r;
    ctx[k ? 'lineTo' : 'moveTo'](x + Math.cos(a) * R, y + Math.sin(a) * R);
    ctx.lineTo(x + Math.cos(a + 0.2) * r * 0.34, y + Math.sin(a + 0.2) * r * 0.34);
  }
  ctx.closePath();
}

/** Over the darkness, so it is seen coming. Also keeps `wander.lights` (render.js lightSets). */
export function drawWander(r, ctx, left, top, vw, vh) {
  const g = r.game, W = g.wander, v = W.visit;
  W.lights.length = 0;
  if (!v) return;
  if (v.gone === null) W.lights.push({ x: v.x, y: v.y, r: WANDER_LIGHT * CELL, glow: RGB });
  const m = (WANDER_R + 1) * CELL;
  if (v.x + m < left || v.x - m > left + vw || v.y + m < top || v.y - m > top + vh) return;
  const a = shown(v), still = !g.motionOn(), lit = v.close || v.paid ? 1 : 0.6, R = WANDER_R * CELL * (v.why === 'beam' && !still ? a : 1), rot = still ? 0 : r.time * 0.35;
  ctx.save(); ctx.lineJoin = 'round'; ctx.strokeStyle = ctx.fillStyle = WANDER_HUE;
  const at = r.glowPad(14) + R; ctx.beginPath(); ctx.rect(v.x - at, v.y - at, at * 2, at * 2); ctx.clip(); // B-091: a blur costs its clip
  star(ctx, v.x, v.y, R, rot);
  ctx.globalAlpha = a * (v.close ? 0.2 : 0.1); ctx.fill();
  ctx.globalAlpha = a * lit; ctx.lineWidth = 2.5; ctx.shadowColor = WANDER_HUE; ctx.shadowBlur = v.close ? 14 : 6; ctx.stroke(); ctx.shadowBlur = 0;
  star(ctx, v.x, v.y, R * 0.42, -rot * 1.6); ctx.lineWidth = 1.5; ctx.stroke();
  ctx.beginPath(); ctx.arc(v.x, v.y, R * 1.12, 0, Math.PI * 2); ctx.globalAlpha = a * 0.2; ctx.lineWidth = 2; ctx.stroke();
  const k = v.paid ? 1 : Math.min(1, v.near / WANDER_KEEP_S);
  if (k > 0) { ctx.beginPath(); ctx.arc(v.x, v.y, R * 1.12, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2); ctx.globalAlpha = a * lit; ctx.lineWidth = 3; ctx.stroke(); }
  ctx.restore();
}

/** Both maps, while it is here: a small star, so it can be found. No legend row (D-367): the Log has the glyph. */
export function drawWanderMark(m, g, sc) {
  const v = g.wander.visit;
  if (!v || v.gone !== null) return;
  m.fillStyle = WANDER_HUE; star(m, v.x * sc, v.y * sc, 5, 0); m.fill();
}
