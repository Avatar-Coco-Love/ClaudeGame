// S-128 (F-3, F-24, D-537, D-545): the switches a world keeps, set at the Nexus (modsui.js). `game.mods` is saved.
// Thieves: off in every Drift world until the player turns it on, and then no Tracer, Feint, Pincer, Burrower or Shoal swarm spawns
// there (a Gyre's own motes do). Surge is never asked: its creatures are Surge. With them on, beating one pays (`bounty`), so calm
// Drift, Drift with Thieves and Surge earn alike (tools/thiefrun.mjs).
// `news`: an old world in Drift is told once that it is calm now. `pay: false` is a measure hook (tools/surgebot.mjs), never saved.
import { THIEF_PAY, THIEF_PAY_SURGE_RING } from './config-2.js';

/** The switches from a save, trusted for nothing: only `true` is on. */
export function loadMods(m) {
  const on = k => !!m && typeof m === 'object' && m[k] === true;
  return { thieves: on('thieves'), ...(on('news') ? { news: true } : {}) };
}

/** Do creatures that take or hunt come on their own here? */
export const thievesOn = game => game.mode === 'surge' || game.mods.thieves;

/** A Wake or a defence (S-129) runs: every other spawn and event waits, as each says where it asks. */
export const held = game => !!(game.wake || (game.defend && game.defend.run));

/** What beating one pays on top of what it drops today, by the ring the core was in as it spawned. Surge: past the Deep only. */
export function bounty(game, ring, x, y) {
  if (game.mods.pay === false || (game.mode === 'surge' && ring < THIEF_PAY_SURGE_RING)) return;
  for (const [kind, n] of Object.entries(THIEF_PAY[ring] || {})) for (let i = 0; i < n; i++) game.spawnPickup(x, y, kind);
}
