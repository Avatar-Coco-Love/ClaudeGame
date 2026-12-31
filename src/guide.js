// S-81 (D-254): the Guide, a title-screen dialog built like Settings (`#guide`). One card per HUD button (glyph, name,
// one line, the bound key so a rebind shows), then Drift / Surge and the resources. A button the player has not unlocked
// is dim and says where it comes from ("Unlocks later: Research", D-520). Touch hides keys (D-050). Text lives here, not in index.html. The site kinds and
// bosses are the Log's (S-115a, log.js): one text, one place; its card heads the Guide.
import { SPIRE_WORD, SPIRE_D, SPIRE_PRISMS, PRISM_D, REFRACT_RATE, BEAM_MODES, MODES, RESOURCE, RIFT_CALL_COST,
  BEACON_COST, RELAY_COST, RELAY_MIN_D, SPIRE_WAKE_S, SCAN_SHOW_S } from './config.js';
import { ROAD_LINK } from './config-2.js'; import { WORDS } from './words.js';

export const GUIDE_CARDS = [
  { id: 'mute', glyph: '♪', name: 'Mute', line: 'Sound on or off.', key: 'mute' },
  { id: 'menu', glyph: '≡', name: 'Menu', line: 'Pauses the game: Resume, Settings, Guide, Log, or Quit to the title. Your world is saved. An older world can Grow on the title.', key: null },
  { id: 'map', glyph: '▣', name: 'Map', line: 'Tap the minimap for the full map; tap again to close.', key: 'map' },
  { id: 'scan', glyph: '◎', name: 'Scanner', line: `Ping: all ore and caches near you show for ${SCAN_SHOW_S} seconds, also deep in the rock, where ore is dim.`, key: 'scan', unlock: 'scanner' },
  { id: 'echo', glyph: '◇', name: 'Echo order', line: 'Your Echo switches between Mine, Defend and Auto.', key: 'echoOrder', unlock: 'echo' },
  { id: 'call', glyph: '❖', name: 'Call a rift', line: `Spend ${RIFT_CALL_COST} ▲ to open a rift where you stand.`, key: 'call', unlock: 'lens' },
  { id: 'beamMode', glyph: '⟂', name: 'Beam mode', line: 'Cycle the beam modes you have researched. Pulse: release when the cell is marked. Arc: jumps to more ore of the same kind.', key: 'beamMode', unlock: 'modes' },
  { id: 'place', glyph: '✦', name: 'Place', line: 'Set down what you carry (hold to choose which); on a placed one, pick it up.', key: 'place', unlock: 'place' },
  { id: 'matrix', glyph: '⬡', name: 'Core Matrix', line: 'At the Nexus: upgrades, Nexus, Research, Craft.', key: 'matrix' },
];
// S-88b: crafted things that grow the game past the HUD buttons, dim until their price can first be met (● banked).
// S-95 (D-317): Beacon / Relay cards say where B's choice is made; `line(k)` gets the bound key (touch: ✦).
const PICK = k => `pick which one ${k} places in the Craft tab.`;
export const CRAFT_CARDS = [
  { id: 'beacon', glyph: '✦', name: 'Beacon', line: k => `A lamp that stays where you put it. Up to ${ROAD_LINK} cells apart with no rock between, they connect; a line back to the Nexus is a fast road; ${PICK(k)}`, key: 'place', unlock: 'beacon' },
  { id: 'relay', glyph: '⊕', name: 'Relay', line: k => `Fly onto it to bank your cargo. It can't be lost; pick it up to move it. Stands ≥ ${RELAY_MIN_D} cells from the Nexus; ${PICK(k)}`, key: 'place', unlock: 'relay' },
  { id: 'geode', glyph: '⬢', name: 'Geode', line: 'Craft at the Nexus; set it in a rock alcove and ore grows beside it.', key: 'place', unlock: 'lumen' },
];
// S-100b (D-372): what a New Cycle's pick does; dim ("Unlocks later") until a world has reached cycle 1.
export const LEAN_CARD = { id: 'lean', glyph: '⇋', name: 'Leanings', unlock: 'cycle', key: null,
  line: 'Each New Cycle offers two leanings or Plain: a leaning doubles one site kind (Knots, Chords, Seeps, Bolides or Seams) in that world only.' };
// S-105d1 (D-424): the Hallmark's row under Leanings, dim until cycle 1 as the Leanings card.
export const HALL_CARD = { id: 'hall', glyph: '✓', name: 'Hallmark', unlock: 'cycle', key: null,
  line: "Every one of the leaning's sites, spent well. One spent badly loses it for that world; the Ledger keeps it." };
// S-108b (D-446): the World code's row, third under Leanings, dim until cycle 1 as the others.
export const CODE_CARD = { id: 'wcode', glyph: '#', name: 'World code', unlock: 'cycle', key: null,
  line: 'A world code on the Ending or the Ledger starts that world again, for you or a friend: New Cycle, "Have a world code?". The Cycles sheet keeps each world\'s best run. Share it as a link: the game opens it.' };
const ORE_LINE = { shard: 'Common crystal: most upgrades.', prism: `Rarer, past ${PRISM_D} cells: Core levels 3+ (or refract ◆ at ${REFRACT_RATE} : 1), Nexus, crafting. In Surge, Glitches drop some.`, lumen: 'Buys Research.',
  tide: 'Shoal ore: the outer upgrades.', calx: 'Kiln ore: the outer upgrades.' };
const LATER = ['lumen', 'tide', 'calx']; // shown once ever held or banked (the HUD's own rule, S-10 / S-49)
const PLACED = ['beacons', 'relays', 'sinks', 'wards', 'decoys'];

/** D-520: where each unlock comes from: a Core Matrix tab, or the New Cycle after the ending. */
export const WHERE = { scanner: 'Research', echo: 'Research', modes: 'Research', lens: 'Nexus tab', place: 'Craft', beacon: 'Craft', relay: 'Craft', lumen: 'Craft', cycle: 'a New Cycle' };

/** What the player has unlocked, from a live Game or a stored save (null: a fresh player, nothing yet). Pure. */
export function guideState(src) {
  const s = { scanner: false, echo: false, lens: false, modes: false, place: false, lumen: false, tide: false, calx: false, beacon: false, relay: false, cycle: false };
  if (!src || typeof src !== 'object') return s;
  s.cycle = src.cycle >= 1; // S-100b: Leanings are offered from cycle 1 (New Cycle)
  const r = src.research || {}, nx = src.nexusLevels || src.nexus || {}, c = src.craft || {}, st = src.stats || {}, b = src.bank || {};
  s.scanner = !!r.scanner; s.echo = !!r.echo; s.lens = !!nx.lens;
  s.modes = Object.values(BEAM_MODES).some(m => m.research && r[m.research]);
  s.place = ['beacon', 'relay', 'sink', 'ward', 'decoy'].some(k => c[k] > 0) || PLACED.some(l => Array.isArray(src[l]) && src[l].length > 0) || !!nx.lure;
  for (const k of LATER) s[k] = st[k] > 0 || b[k] > 0;
  const has = cost => Object.entries(cost).every(([k, n]) => (b[k] || 0) >= n); // S-95: lit once affordable (or once anything was placed)
  s.beacon = s.place || has({ prism: BEACON_COST }); s.relay = s.place || has(RELAY_COST);
  return s;
}

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

/** Fill `body` with the cards. `keyFor(action)` names the bound key; `touch` hides keys. */
export function renderGuide(body, state, keyFor, touch) {
  body.replaceChildren();
  const cards = list => { const box = el('div', 'guide-list'); for (const c of list) box.append(card(c, state, keyFor, touch)); return box; };
  const modes = el('div', 'guide-modes');
  for (const m of ['drift', 'surge']) { const p = el('p', 'g-mode'); p.append(el('b', null, MODES[m].name), ' ' + MODES[m].blurb); modes.append(p); }
  const tu = el('p', 'g-tut'); tu.append(el('b', null, 'Tutorial'), ' From the title, any time: six short lessons in a fenced arena. Nothing in it is saved.'); // S-104d2
  const gl = el('p', 'g-tut g-spires'); gl.append(el('b', null, 'Spires'), ` The world's goal. ${SPIRE_WORD} dormant Spires stand ${SPIRE_D[0]}–${SPIRE_D[1]} cells out. Inside one, ▲ feeds it (${SPIRE_PRISMS} each); then: ${WORDS.panels} In Surge, guard it for ${SPIRE_WAKE_S} s instead. Light all ${SPIRE_WORD.toLowerCase()} to end the world. The map${touch ? '' : ` (${keyFor('map')})`} rings the band until you've found all ${SPIRE_WORD.toLowerCase()}.`); // S-111a; S-112b
  modes.append(tu, gl);
  const ores = el('div', 'guide-ores');
  for (const k of Object.keys(RESOURCE)) {
    if (LATER.includes(k) && !state[k]) continue;
    const row = el('p', 'g-ore'); row.dataset.ore = k;
    const g = el('span', 'g-glyph', RESOURCE[k].glyph); g.style.color = RESOURCE[k].color;
    row.append(g, el('b', null, RESOURCE[k].name), ' ' + ORE_LINE[k]); ores.append(row);
  }
  const ln = el('div', 'guide-list'); ln.append(card(LEAN_CARD, state, keyFor, touch), card(HALL_CARD, state, keyFor, touch), card(CODE_CARD, state, keyFor, touch)); // S-100b / S-105d1 / S-108b: dim until cycle 1
  const lg = el('div', 'guide-card guide-fb'), lm = el('div', 'g-main'), lb = el('button', null, 'Open'); // S-115a
  lg.dataset.card = 'log'; lb.dataset.open = 'log'; lb.type = 'button'; lb.setAttribute('aria-label', 'Open the Log');
  lm.append(el('b', null, 'The Log'), el('small', null, 'Every site, event, boss and creature you have met: what it is and what to do. In play: ▤' + (touch ? '.' : ` or ${keyFor('log')}.`)));
  lg.append(el('span', 'g-glyph', '▤'), lm, lb);
  const fb = el('div', 'guide-card guide-fb'), fm = el('div', 'g-main'), fbtn = el('button', null, 'Feedback'); // S-96b: the second door
  fb.dataset.card = 'feedback'; fbtn.dataset.open = 'feedback'; fbtn.type = 'button';
  fm.append(el('b', null, 'Feedback'), el('small', null, 'A bug, an idea, too hard or too easy: tell the next design session.'));
  fb.append(el('span', 'g-glyph', '✉'), fm, fbtn);
  body.append(lg, cards(GUIDE_CARDS), el('h3', null, 'Craft'), cards(CRAFT_CARDS), el('h3', null, 'Modes'), modes, el('h3', null, 'Resources'), ores, el('h3', null, 'Leanings'), ln, el('h3', null, 'Feedback'), fb);
}

function card(c, state, keyFor, touch) {
  const locked = !!c.unlock && !state[c.unlock];
  const card = el('div', 'guide-card' + (locked ? ' locked' : '')); card.dataset.card = c.id;
  const main = el('div', 'g-main');
  const line = typeof c.line === 'function' ? c.line(touch ? '✦' : keyFor(c.key)) : c.line;
  main.append(el('b', null, c.name), el('small', null, locked ? `Unlocks later: ${WHERE[c.unlock]}` : line));
  card.append(el('span', 'g-glyph', c.glyph), main);
  if (c.key && !touch) { const k = el('kbd', null, keyFor(c.key)); k.dataset.guideKey = c.key; card.append(k); }
  return card;
}
