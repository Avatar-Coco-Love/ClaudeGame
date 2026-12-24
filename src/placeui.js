// S-16, S-22: what the HUD, the hints and the toasts say about placeables (moved out of main.js at S-114b, D-476), plus the
// Geode's "it works by itself" line (players thought a placed Geode was broken and kept picking it up).
import { BEACON_MAX, BEACON_STOCK, RELAY_MAX, RELAY_STOCK, HEATSINK_MAX, HEATSINK_STOCK, WARD_MAX, WARD_STOCK, DECOY_MAX, DECOY_STOCK, GEODE_MAX, GEODE_STOCK, RESOURCE, MATERIAL } from './config.js';
import { beaconAt, relayAt, PLACE_GLYPH } from './craft.js';
import { sinkAt } from './heatsink.js';
import { wardAt } from './ward.js';
import { decoyAt } from './decoy.js';
import { geodeAt, geodeWork, GEODE_TOAST } from './geode.js';

export const PLACE_NAME = { beacon: 'Beacon', relay: 'Relay', sink: 'Heat Sink', ward: 'Ward', decoy: 'Decoy', geode: 'Geode' };
export const PLACE_MAX = { beacon: BEACON_MAX, relay: RELAY_MAX, sink: HEATSINK_MAX, ward: WARD_MAX, decoy: DECOY_MAX, geode: GEODE_MAX };
const STOCK = { beacon: BEACON_STOCK, relay: RELAY_STOCK, sink: HEATSINK_STOCK, ward: WARD_STOCK, decoy: DECOY_STOCK, geode: GEODE_STOCK };

/** Placement outcomes, short so they read mid-run (D-060). */
export function placeToast(kind = 'beacon', why, g = null) {
  if (g && kind === 'geode' && why === 'placed' && geodeWork(g, g.geodes.at(-1)).state !== 'grow') return 'Geode placed, but no plain rock beside it to grow in';
  const n = PLACE_NAME[kind];
  return { placed: kind === 'geode' ? 'Geode placed. It works by itself: leave it here' : `${n} placed`, none: `No ${n}s — craft at the Nexus`, blocked: 'Blocked', nexus: 'Too near the Nexus',
    near: `Too near a ${n}`, vault: 'Too near a vault', spire: 'Too near a Spire', max: `${n} limit (${PLACE_MAX[kind]})`,
    kiln: 'Only on Kiln floor', ...GEODE_TOAST, // S-51, S-88a
    picked: kind === 'relay' ? 'Relay picked up — place it further out' : `${n} picked up`,
    carrying: kind === 'relay' ? 'Already carrying a Relay' : `Already carrying ${STOCK[kind]} ${n}s` }[why] || ''; // S-34
}

/** S-34, S-51: the kind B / ✦ would pick up here, or null (tryPlace's order). */
export const liftKind = g => beaconAt(g) ? 'beacon' : relayAt(g) ? 'relay' : sinkAt(g) ? 'sink' : wardAt(g) ? 'ward' : decoyAt(g) ? 'decoy' : geodeAt(g) ? 'geode' : null;

/** The hint while the core is on something B / ✦ picks up ('' when there is no room for it, or on a Relay with cargo). */
export function liftHint(g, touch, keys) {
  const kind = liftKind(g);
  if (kind === 'beacon' && Math.hypot(g.player.realizedVx, g.player.realizedVy) > 40) return ''; // S-117a: not at every post of a road flown past
  if (kind === 'geode') { // S-114b: first what it is doing; the pick-up comes second, and only with room for it
    const w = geodeWork(g, geodeAt(g)), o = RESOURCE[MATERIAL[geodeAt(g).kind].yield.kind].glyph;
    const says = w.state === 'grow' ? `Geode: next ${o} in ${Math.ceil(w.left)} s, by itself` : w.state === 'full' ? `Geode: full. Mine the ${o} round it and it grows more` : 'Geode: no plain rock beside it to grow in';
    return g.craft.geode < GEODE_STOCK ? `${says} (${touch ? `${PLACE_GLYPH.geode}↑` : keys.K('place')}: pick up)` : says;
  }
  if (!kind || g.craft[kind] >= STOCK[kind] || (kind === 'relay' && g.cargoTotal() > 0)) return '';
  return touch ? `Tap ${PLACE_GLYPH[kind]}↑ to pick up this ${PLACE_NAME[kind]}` : `${keys.K('place')}: pick up this ${PLACE_NAME[kind]}`;
}
