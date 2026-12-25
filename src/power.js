// S-117b (D-492) a road carries power: a Geode, Relay, Ward or Heat Sink within POWER_R cells of a lit road node (a Beacon, or a post
// or the machine of a lit old work; road.js) works better. Distance only, rock between or not: a Geode is meant to sit in rock. Read
// afresh from the road each time and never saved, so a cut road drops it the same frame. The thin tie line is all that says so (D-483).
import { CELL, WARD_S, HEATSINK_R, RELAY_R, BEACON_RGB } from './config.js';
import { roadGraph } from './road.js';
import { POWER_R, GEODE_POWER, RELAY_POWER_R, WARD_POWER_S, SINK_POWER_R } from './config-2.js';

/** The lit node nearest `s` within POWER_R cells, or null. */
export function powerOf(game, s) {
  let best = null, bd = POWER_R * CELL + 1e-6;
  for (const n of roadGraph(game).lit) { const d = Math.hypot(n.x - s.x, n.y - s.y); if (d <= bd) { best = n; bd = d; } }
  return best;
}
/** Geode: how fast its clock runs. Relay, Heat Sink: reach (px). Ward: seconds between bolts. */
export const geodeRate = (game, s) => powerOf(game, s) ? GEODE_POWER : 1;
export const relayReach = (game, s) => powerOf(game, s) ? RELAY_POWER_R * CELL : RELAY_R;
export const wardEvery = (game, s) => powerOf(game, s) ? WARD_POWER_S : WARD_S;
export const sinkReach = (game, s) => (powerOf(game, s) ? SINK_POWER_R : HEATSINK_R) * CELL;

/** Every tie line now: [{ s, n }], none to an old work's post not seen yet. */
export function ties(game) {
  const out = [];
  if (!roadGraph(game).lit.length) return out;
  for (const l of [game.geodes, game.relays, game.wards, game.sinks]) for (const s of l) {
    const n = powerOf(game, s);
    if (n && (!n.work || game.world.explored[n.i])) out.push({ s, n });
  }
  return out;
}

/** World pass, over the roads and under the things: a thin still line from the node's edge to the thing's, a bead where it goes in. */
export function drawTies(r, ctx, left, top, vw, vh) {
  const list = ties(r.game);
  if (!list.length) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = ctx.fillStyle = `rgb(${BEACON_RGB})`; ctx.lineWidth = 1.25;
  for (const { s, n } of list) {
    if (Math.max(s.x, n.x) < left || Math.min(s.x, n.x) > left + vw || Math.max(s.y, n.y) < top || Math.min(s.y, n.y) > top + vh) continue;
    const d = Math.hypot(s.x - n.x, s.y - n.y) || 1, ux = (s.x - n.x) / d, uy = (s.y - n.y) / d, a = Math.min(13, d / 3), b = d - Math.min(18, d / 3);
    ctx.globalAlpha = 0.75; ctx.beginPath(); ctx.moveTo(n.x + ux * a, n.y + uy * a); ctx.lineTo(n.x + ux * b, n.y + uy * b); ctx.stroke();
    ctx.globalAlpha = 0.95; ctx.beginPath(); ctx.arc(n.x + ux * b, n.y + uy * b, 2.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
