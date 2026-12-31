// D-528: the plain words the owner approved (round 2 of the players' feedback), each once, for whoever shows it: the Log (log.js),
// the Craft tab, the hint slot and the weather toast (main.js), the Guide. Rule: what it does for you first, no word the player
// hasn't met, one idea a sentence. Numbers come from the config. tests/words.cjs holds each claim against the game's own rules.
import { AURORA_BONUS, WEATHER_S, SEEP_BONUS, SPIRE_PRISMS, SPIRE_WAKE_S, RELAY_MIN_D, MODES } from './config.js';
import { ROAD_LINK, ROAD_SPEED, WANDER_KEEP_S } from './config-2.js';

const PANELS = 'Light all 8 panels. Each one you hit also flips the panels on both sides of it.';
export const WORDS = {
  ward: 'A turret. Place it and it shoots enemies that come close. Shoots faster next to a line of Beacons connected to the Nexus.', // only a lit road speeds it (power.js)
  beacon: `A lamp that stays where you put it. Place several in a line back to the Nexus and they connect into a road. You fly ${Math.round((ROAD_SPEED - 1) * 100)} % faster on it.`,
  relay: "A drop-off point for far away. Fly onto it to bank your cargo. You can't lose it: pick it up any time and move it.",
  knot: "Don't shoot the Knot itself. Dig away all the rock touching it, and it comes free and pays you.",
  work: 'A broken machine. One or two of its lamps are missing. Place a Beacon in each gap to switch it on for a reward.', // Veil: one, Deep: two (WORK)
  panels: PANELS,
  spire: `Feed it ${SPIRE_PRISMS} ▲ from inside. ${PANELS} In Surge, guard it for ${SPIRE_WAKE_S} s instead.`,
  seep: `Glowing liquid. Break it open and it flows down your tunnels. Ore next to it gives ${SEEP_BONUS} extra.`,
  wander: `A friendly visitor. Fly beside it for ${WANDER_KEEP_S} seconds and it leaves you a gift. Don't shoot it, or it runs away.`,
  thievesOff: 'Off. Nothing takes your cargo.',
  thievesOn: 'On. Thieves come for your cargo. Shoot them: each one pays, and most give back what they took.', // a swarm pays once; a bite is gone
  calm: 'Nothing comes in calm Drift. Turn on Thieves at the Nexus.', // the Lure: raiders don't follow a Decoy
  calmGuard: 'Nothing comes in calm Drift. Defend the Nexus, or turn on Thieves there.', // Ward, the Echo's Volley: raiders come in Drift too (S-129)
  defend: 'Raiders come up your tunnels for this pot of ore. Shoot them. What is left after three waves is yours.',
  defendSafe: 'Your own ore is never at risk.',
  defendDig: 'Dig a longer tunnel first.', defendBusy: 'Not while something else is awake.', defendRun: 'They are coming!',
  defendNow: 'Shoot the raiders before they reach the Nexus',
  calmNews: 'Drift is calm now. Thieves are a switch at the Nexus.', // once, to a world older than the switch
  prisms: 'You need Prisms ▲. Find them farther out, or trade Shards ◆ for them at the Nexus.',
};
/** The Craft rows' own rules, after the approved words: `where` ends its "out in the caves" line, `more` follows it. */
export const CRAFT_RULES = {
  beacon: { where: `, up to ${ROAD_LINK} cells apart with no rock between` },
  relay: { where: `, ≥ ${RELAY_MIN_D} cells from the Nexus`, more: ' Beside a lit road it banks from twice as far. A miner far out earns a third more with one.' },
};
/** As it starts (or, after a reload, with what is left of it). */
export const auroraLine = (s = WEATHER_S) => `Green sky: lucky time! For ${s} second${s === 1 ? '' : 's'}, ore you mine may give ${AURORA_BONUS} extra.`;
export const AURORA_TOAST_MS = 5200; // three short sentences take longer to read than a toast's usual 3.2 s

/** F-2 (B-199): a mode switch says what changed; the mode's full text stands under the switch in the panel. */
export const switchLine = mode => (mode === 'drift' ? 'Now in Drift: the Glitches are gone, nothing can hurt you' : 'Now in Surge: Glitches hunt you in the dark');
/** F-1 (B-198): the title's buttons each name the mode they start in: Continue and New Cycle the saved world's, New World the card's. */
export const modeName = mode => (MODES[mode] || MODES.drift).name;
