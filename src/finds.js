// S-123 (F-8, D-531): what each kind of the Log is and what to do, for its first-find card (findcard.js; S-124: the Log's entries too),
// and where its picture lies on icons/finds.webp (drawn by tools/finds.cjs). The owner's approved words (words.js, D-528) stand word for
// word, split after their first sentence; the others follow his rule: what it is, then what to do, no word the player hasn't met.
import { RESOURCE, VAULT_LOOT, RIFT_S, WEATHER_S, CHORD_WINDOW_S, RIPPLE_PRISMS, SPIRE_WORD, LOCK_SOFT_S } from './config.js';
import { BOLIDE_PAY, SEAM_PAY, TEMPER_PAY } from './config-2.js';
import { WORDS, auroraLine } from './words.js';

const secs = s => `${s} second${s === 1 ? '' : 's'}`;
const G = k => RESOURCE[k].glyph;
const pay = P => `${P.veil.shard}–${P.deep.shard} ${G('shard')} and ${P.veil.prism}–${P.deep.prism} ${G('prism')}`;
const split = s => { const k = s.search(/[.!] /) + 1; return { is: s.slice(0, k), act: s.slice(k + 1) }; };

export const FINDS = {
  anomaly: { is: 'A star buried in the rock. It makes you stronger for a while.', act: 'Dig it free and fly through it. The boost lasts until you bank your cargo.' },
  vault: { is: 'A ring of hard cells with a white cache inside.', act: `Cut through the ring and break the cache: ${VAULT_LOOT.shard} ${G('shard')} and ${VAULT_LOOT.prism} ${G('prism')} burst out.` },
  rift: { is: 'A patch of rock near you has turned to ore.', act: riftAct(RIFT_S) },
  weather: { ...split(auroraLine()), surge: { is: 'A static storm.', act: stormAct(WEATHER_S) } },
  wander: split(WORDS.wander),
  chord: { is: 'Marked cells that belong together.', act: `Dig your way to all of them first. Once you break one, you have ${CHORD_WINDOW_S} seconds to break the rest. Too slow, and they turn to plain rock.` },
  seep: split(WORDS.seep),
  bolide: { is: 'A heavy crystal you can tow.', act: `Dig a way 2 cells wide and touch it: it follows you. Bring it to the Nexus for ${pay(BOLIDE_PAY)}.` },
  knot: { is: 'A crystal tied into the rock.', act: WORDS.knot },
  seam: { is: 'A vein with two bright ends.', act: `Start at a bright end and cut it cell by cell. Any other cut breaks it, and it pays nothing. It is worth ${pay(SEAM_PAY)}.` },
  work: split(WORDS.work),
  gel: { is: 'Thick slime. It slows you down.', act: `Touch the beads in it: each gives ${G('prism')}. The ring that swims in it is the Ripple. Catch it for ${RIPPLE_PRISMS} ${G('prism')}: touch it in Drift, beam it in Surge.` },
  spire: { is: `One of ${SPIRE_WORD.toLowerCase()} dark Spires. Lighting them all is your goal.`, act: WORDS.spire },
  temper: { is: "Rock that a cold beam can't cut.", act: `Keep your beam on it until it runs hot: then it cuts. Pays ${Object.keys(TEMPER_PAY).map(k => `${TEMPER_PAY[k]} ${G(k)}`).join(' and ')}.` },
  lock: { is: 'A vault with a rule of its own.', act: `Shoal: Cut its ring against the current. Kiln: Its ring cuts only for ${LOCK_SOFT_S} seconds after each flare.` },
  gyre: { is: 'A boss. It pulls you round.', act: 'Cut the bright plate each time it moves on (Surge: any plate). When the plates are gone, cut the core.' },
  crucible: { is: 'A boss. It throws flares.', act: 'Cut the lit plate, then each next one (Surge: any plate), then the core. Dodge its flares.' },
  triad: { is: 'A boss in three parts.', act: 'Linked Nodes are shielded. Get rock between two of them to cut the link. Break all 3, then the Heart.' },
  anti: { is: 'A boss. It always stands opposite you.', act: 'It opens only when rock stops it from reaching that spot. Move so that rock is in its way, then beam it.' },
};
function riftAct(s) { return `Mine all of it before it turns back. You have ${secs(s)}. An arrow points to it when it is off the screen.`; }
function stormAct(s) { return `For ${secs(s)} more Glitches come. Stay near the Nexus if you are hurt.`; }

/** { is, act } for a kind: the weather's by mode; `left`: the seconds a Rift or the weather still has (0 or none: its whole length). */
export function findText(id, mode = 'drift', left = 0) {
  const f = FINDS[id];
  if (id === 'rift') return { is: f.is, act: riftAct(left || RIFT_S) };
  if (id !== 'weather') return f;
  return mode === 'surge' ? { is: f.surge.is, act: stormAct(left || WEATHER_S) } : split(auroraLine(left || WEATHER_S));
}

/** The picture sheet: TILES left to right, top to bottom, SHEET_COLS a row, TILE_PX square each. The weather has none: its glyph stands. */
export const SHEET = 'icons/finds.webp', TILE_PX = 192, SHEET_COLS = 6, TILES = Object.keys(FINDS).filter(id => id !== 'weather');
export const SHEET_ROWS = Math.ceil(TILES.length / SHEET_COLS);
