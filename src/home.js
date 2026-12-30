// S-116a (D-486, supersedes D-009's fixed banking reach): from Radiance 1, ore broken inside the Nexus's light banks itself.
// It banks as the cell breaks; what flies to the Nexus is only a picture, so there is nothing in the air to save, lose or
// double. Whatever broke it counts (beam, Pulse, Arc, the Echo, a Wake's lane, a Geode's cell). Not a deposit: cargo, Anomaly
// buffs, Geode pick-ups and the Lure's Decoys stay as they are, and no 'deposited' fires. Kills, caches, Knots, Seams and scattered
// cargo call game.spawnPickup themselves: they drop first.
// F-23 (D-540): loose ore lying in that light banks too, one item a DEPOSIT_TICK_S, whatever dropped it.
import { CELL, RESOURCE, DEPOSIT_TICK_S, PICKUP_SETTLE_S } from './config.js';
import { HOME_RING_A, HOME_STREAK_S } from './config-2.js';

/** Does ore broken in cell (x, y) bank itself? Its centre inside the Nexus's light, Radiance bought. */
export const banksHome = (game, x, y) => game.nexusLevels.radiance > 0 &&
  Math.hypot((x + 0.5) * CELL - game.nexus.x, (y + 0.5) * CELL - game.nexus.y) <= game.nexusLight();

/** One item of a broken ore cell's yield: straight into the bank inside the Nexus's light, else a pickup at the cell. */
export function yieldOne(game, x, y, kind) {
  const px = (x + 0.5) * CELL, py = (y + 0.5) * CELL;
  if (banksHome(game, x, y)) bankOne(game, px, py, kind); else game.spawnPickup(px, py, kind);
}

/** Once a frame, before the pickups move: the next settled one inside the light banks itself. */
export function bankLoose(game, dt) {
  if (!(game.nexusLevels.radiance > 0) || !game.pickups.length || (game.looseT = Math.max(0, (game.looseT || 0) - dt)) > 0) return;
  const R = game.nexusLight(), k = game.pickups.findIndex(q => q.age > PICKUP_SETTLE_S && Math.hypot(q.x - game.nexus.x, q.y - game.nexus.y) <= R);
  if (k < 0) return;
  const [q] = game.pickups.splice(k, 1);
  game.looseT = DEPOSIT_TICK_S; bankOne(game, q.x, q.y, q.kind);
}

function bankOne(game, px, py, kind) {
  game.bank[kind]++;
  if (kind in game.stats) game.stats[kind]++; // lumen / tide / calx: ever held, as updatePickups counts
  game.audio.pickup(kind);
  // `fixed`: drawn from the cell (a deposit's streak starts at the core, wherever it is by then)
  game.particles.push({ type: 'streak', fixed: true, x: px, y: py, tx: game.nexus.x, ty: game.nexus.y, life: HOME_STREAK_S, max: HOME_STREAK_S, color: RESOURCE[kind].color, size: 3 });
}

/** The reach, drawn over the darkness (the light has faded out there): one thin still line in the Nexus's hue, no blur. */
export function drawHomeRing(r, ctx, left, top, vw, vh) {
  const g = r.game, n = g.nexus, R = g.nexusLight();
  if (!(g.nexusLevels.radiance > 0)) return;
  if (n.x + R < left || n.x - R > left + vw || n.y + R < top || n.y - R > top + vh) return;
  ctx.save();
  ctx.strokeStyle = `rgba(${g.nexusHue()}, ${HOME_RING_A})`; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(n.x, n.y, R, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}
