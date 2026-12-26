// S-119a (M46, D-505 / D-510): the long way home, said. One Relay adds a third to a far miner's income and nothing in play said so.
// Once the hold has filled HAUL_FAR cells or more from the Nexus on HAUL_TRIPS trips, with no Relay ever carried or placed, the
// "Cargo full" line names the Relay, and at the Nexus the slot says where to craft it as soon as the bank covers one. Text only, the
// same in both modes. `game.haul` = { far, out, done } is made here (main.js calls haulTick each frame of play), never saved.
import { RELAY_MIN_D } from './config.js';
import { HAUL_FAR, HAUL_TRIPS } from './config-2.js';
import { canCraftRelay } from './craft.js';
import { coreCells } from './spirehint.js';

/** Counts far fills: one a trip (`out`: this trip's is counted; the Nexus ring ends a trip), so a hold robbed or woven from and filled again is one. */
export function haulTick(g) {
  if (g.demo || g.tutorial) return;
  const h = g.haul || (g.haul = { far: 0, out: false, done: false });
  if (g.craft.relay > 0 || g.relays.length) h.done = true; // for good in this world: a saved Relay says it again after a load
  if (g.inNexus()) h.out = false;
  else if (!h.out && g.cargoRoom() <= 0 && coreCells(g) >= HAUL_FAR) { h.out = true; h.far++; }
}
export const haulFar = g => !!g.haul && !g.haul.done && g.haul.far >= HAUL_TRIPS;

export const FULL_LINE = 'Cargo full — follow the arrow back to the Nexus';
export const HAUL_LINE = 'Cargo full. A Relay ⊕ (Craft) would bank it out here';
/** The hint slot's line for a full hold. Nearer than a Relay may stand it is the arrow's again: "out here" would be false. */
export const fullLine = g => haulFar(g) && coreCells(g) >= RELAY_MIN_D ? HAUL_LINE : FULL_LINE;
export const haulCraftLine = (touch, key) => `${touch ? 'Tap Core Matrix' : `Press ${key}`}, then Craft: a Relay ⊕ banks far ore`;
/** At the Nexus: the bank covers a Relay. */
export const haulCraft = g => haulFar(g) && g.inNexus() && canCraftRelay(g);
