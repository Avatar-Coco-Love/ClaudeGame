// S-123 (F-8, D-531): what each kind of the Log is and what to do, for its first-find card (findcard.js; S-124: the Log's entries too),
// and where its picture lies on icons/finds.webp (drawn by tools/finds.cjs). The owner's approved words (words.js, D-528) stand word for
// word, split after their first sentence; the others follow his rule: what it is, then what to do, no word the player hasn't met.
import { RESOURCE, VAULT_LOOT, RIFT_S, WEATHER_S, CHORD_WINDOW_S, RIPPLE_PRISMS, SPIRE_WORD, LOCK_SOFT_S, BURROW_BITE, BURROW_DODGE, SWARM_N, MOTE_TAKE, HUNTER_LOOT_SHARDS } from './config.js';
import { BOLIDE_PAY, SEAM_PAY, TEMPER_PAY } from './config-2.js';
import { WORDS, auroraLine } from './words.js';

const secs = s => `${s} second${s === 1 ? '' : 's'}`;
const G = k => RESOURCE[k].glyph;
const pay = P => `${P.veil.shard}–${P.deep.shard} ${G('shard')} and ${P.veil.prism}–${P.deep.prism} ${G('prism')}`;
const split = s => { const k = s.search(/[.!] /) + 1; return { is: s.slice(0, k), act: s.slice(k + 1) }; };

// D-539: a locked vault by its own rule (lock.js): the Shoal's in the current, the Kiln's with its flares.
const LOCK_TIDE = { act: 'The current pushes you along the green arrows. Cut the ring from the side they point to.' };
const LOCK_FLARE = { act: `Flares are hot blasts. Cut the ring in the ${LOCK_SOFT_S} seconds after one.` };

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
  lock: { is: 'A vault with a rule of its own.', ...LOCK_TIDE },
  gyre: { is: 'A boss. It pulls you round.', act: 'Cut the bright plate each time it moves on (Surge: any plate). When the plates are gone, cut the core.' },
  crucible: { is: 'A boss. It throws flares.', act: 'Cut the lit plate, then each next one (Surge: any plate), then the core. Dodge its flares.' },
  triad: { is: 'A boss in three parts, called Nodes, with a Heart.', act: 'Linked Nodes are shielded. Get rock between two of them to cut the link. Break all 3, then the Heart.' },
  anti: { is: 'A boss. It always stands opposite you.', act: 'It opens only when rock stops it from reaching that spot. Move so that rock is in its way, then beam it.' },
};
function riftAct(s) { return `Mine all of it before it turns back. You have ${secs(s)}. An arrow points to it when it is off the screen.`; }
function stormAct(s) { return `For ${secs(s)} more Glitches come. Stay near the Nexus if you are hurt.`; }


// S-125: the creatures, by the same rule: what it does to you in this world's mode, then how to deal with it. No card shows these, only the Log.
const HURTS = 'hurts when it touches you', DROPS = `it drops ${G('shard')} and sometimes ${G('prism')}`, PAYS = `it drops ${HUNTER_LOOT_SHARDS} ${G('shard')}`, OPT = 'Only with Thieves on.'; // S-128: in Drift the five thieves come only then
const THIEF = 'it pays, and most of what it took falls out', piece = n => `${n} piece${n === 1 ? '' : 's'}`;
const WAY = `When a spot near you glows, it comes up there: move at least ${Math.ceil(BURROW_DODGE)} cells away. You can shoot it only while it is out.`;
const SWARM = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight'][SWARM_N] || String(SWARM_N);
export const CREATURES = {
  glitch: { drift: { is: 'It lives only in Surge.', act: `In Surge it hunts you and ${HURTS}.` },
    surge: { is: `It hunts you and ${HURTS}.`, act: `Shoot it before it reaches you: ${DROPS}. It can't pass through rock, and the Nexus pushes it away.` } },
  spitter: { drift: { is: 'It lives only in Surge.', act: 'In Surge it keeps its distance and shoots at you.' },
    surge: { is: 'It keeps its distance and shoots at you.', act: `It glows orange just before each shot. Go behind rock, or shoot its shot down. Shoot the Spitter itself and ${DROPS}.` } },
  burrower: { drift: { is: `${OPT} It digs up to you and eats ${piece(BURROW_BITE)} of cargo.`, act: `When a spot near you glows, move ${Math.ceil(BURROW_DODGE)} cells away: it comes up there. Shoot it while it is out: most of what it ate falls out.` },
    surge: { is: 'It digs up to you through the rock and hits you hard.', act: WAY } },
  motes: { drift: { is: `${OPT} ${SWARM} small ones. Each touch takes ${piece(MOTE_TAKE)} of cargo for good.`, act: `Shoot them: each drops ${G('shard')}. They also carry off loose ore: shoot the one that has it.` },
    surge: { is: `${SWARM} small thieves. Each touch hurts and takes ${piece(MOTE_TAKE)} of your cargo for good.`, act: `Shoot them before they reach you: each one drops ${G('shard')}. Rock stops them.` } },
  tracer: { drift: { is: `${OPT} It takes some of your cargo and runs.`, act: `It comes to you through your tunnels. Shoot it: ${THIEF}.` },
    surge: { is: `It follows your tunnels to you and ${HURTS}.`, act: `It finds the way round a wall. Shoot it as it comes: ${PAYS}.` } },
  feint: { drift: { is: `${OPT} It dodges your beam, takes cargo and runs.`, act: `In the open it jumps out of your beam. In a tunnel it can't. Shoot it there: ${THIEF}.` },
    surge: { is: `It dodges your beam and ${HURTS}.`, act: `In the open it jumps out of your beam. In a narrow tunnel it can't. Shoot it there: ${PAYS}.` } },
  pincer: { drift: { is: `${OPT} Two come from two sides. Each takes some cargo and runs.`, act: `Shoot one: ${THIEF}. The other runs away.` },
    surge: { is: 'Two hunters that come from two sides. Each hurts when it touches you.', act: `Shoot one: ${PAYS}, and the other one runs away.` } },
};

/** { is, act } for a kind or a creature (by mode): the weather's by mode; a locked vault's by its `lock`, 'tide' or 'flare'; `left`: the seconds a Rift or the weather still has (0 or none: its whole length). */
export function findText(id, mode = 'drift', left = 0, lock = 'tide') {
  if (CREATURES[id]) return CREATURES[id][mode === 'surge' ? 'surge' : 'drift'];
  const f = FINDS[id];
  if (id === 'rift') return { is: f.is, act: riftAct(left || RIFT_S) };
  if (id === 'lock' && lock === 'flare') return { is: f.is, ...LOCK_FLARE };
  if (id !== 'weather') return f;
  return mode === 'surge' ? { is: f.surge.is, act: stormAct(left || WEATHER_S) } : split(auroraLine(left || WEATHER_S));
}

/** The picture sheet: TILES left to right, top to bottom, SHEET_COLS a row, TILE_PX square each. The weather has none: its glyph stands. */
export const SHEET = 'icons/finds.webp', TILE_PX = 192, SHEET_COLS = 5, TILES = [...Object.keys(FINDS).filter(id => id !== 'weather'), ...Object.keys(CREATURES)];
export const SHEET_ROWS = Math.ceil(TILES.length / SHEET_COLS);
