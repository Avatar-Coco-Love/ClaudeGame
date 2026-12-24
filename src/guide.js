// S-81 (D-254): the Guide, a title-screen dialog built like Settings (`#guide`). One card per HUD button (glyph, name,
// one line, the bound key so a rebind shows), then Drift / Surge and the resources. A button the player has not unlocked
// is dim and says "Unlocks later" (never where). Touch hides keys (D-050). Text lives here, not in index.html.
import { SPIRE_WORD, SPIRE_D, SPIRE_PRISMS, PRISM_D, REFRACT_RATE, BEAM_MODES, MODES, RESOURCE, RIFT_CALL_COST, CHORD_EDGE, CHORD_WINDOW_S, SEEP_HUE, SEEP_BONUS,
  BEACON_COST, RELAY_COST, RELAY_MIN_D } from './config.js';
import { BOLIDE_HUE, BOLIDE_PAY, TEMPER_EDGE, TEMPER_PAY, KNOT_EDGE, KNOT_PAY, SEAM_EDGE, SEAM_PAY, TRIAD_HUE, ANTI_RGB } from './config-2.js';

export const GUIDE_CARDS = [
  { id: 'mute', glyph: '♪', name: 'Mute', line: 'Sound on or off.', key: 'mute' },
  { id: 'menu', glyph: '≡', name: 'Menu', line: 'Back to this title: Continue, Settings, Guide; an older world can Grow there.', key: null },
  { id: 'map', glyph: '▣', name: 'Map', line: 'Tap the minimap for the full map; tap again to close.', key: 'map' },
  { id: 'scan', glyph: '◎', name: 'Scanner', line: 'Ping: nearby ore and caches show for a few seconds.', key: 'scan', unlock: 'scanner' },
  { id: 'echo', glyph: '◇', name: 'Echo order', line: 'Your Echo switches between Mine, Defend and Auto.', key: 'echoOrder', unlock: 'echo' },
  { id: 'call', glyph: '❖', name: 'Call a rift', line: `Spend ${RIFT_CALL_COST} ▲ to open a rift where you stand.`, key: 'call', unlock: 'lens' },
  { id: 'beamMode', glyph: '⟂', name: 'Beam mode', line: 'Cycle the beam modes you have researched. Pulse: release when the cell is marked.', key: 'beamMode', unlock: 'modes' },
  { id: 'place', glyph: '✦', name: 'Place', line: 'Set down what you carry (hold to choose which); on a placed one, pick it up.', key: 'place', unlock: 'place' },
  { id: 'matrix', glyph: '⬡', name: 'Core Matrix', line: 'At the Nexus: upgrades, Nexus, Research, Craft.', key: 'matrix' },
];
// S-88b: crafted things that grow the game past the HUD buttons, dim until their price can first be met (● banked).
// S-95 (D-317): Beacon / Relay cards say where B's choice is made; `line(k)` gets the bound key (touch: ✦).
const PICK = k => `pick which one ${k} places in the Craft tab.`;
export const CRAFT_CARDS = [
  { id: 'beacon', glyph: '✦', name: 'Beacon', line: k => `Light you set down for good; ${PICK(k)}`, key: 'place', unlock: 'beacon' },
  { id: 'relay', glyph: '⊕', name: 'Relay', line: k => `Banks cargo where it stands, ≥ ${RELAY_MIN_D} cells from the Nexus; ${PICK(k)}`, key: 'place', unlock: 'relay' },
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
const ORE_LINE = { shard: 'Common crystal: most upgrades.', prism: `Rarer, past ${PRISM_D} cells: Core levels 3+ (or refract ◆ at ${REFRACT_RATE} : 1), Nexus, crafting.`, lumen: 'Buys Research.',
  tide: 'Shoal ore: the outer upgrades.', calx: 'Kiln ore: the outer upgrades.' };
const LATER = ['lumen', 'tide', 'calx']; // shown once ever held or banked (the HUD's own rule, S-10 / S-49)
const PLACED = ['beacons', 'relays', 'sinks', 'wards', 'decoys'];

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
  const gl = el('p', 'g-tut g-spires'); gl.append(el('b', null, 'Spires'), ` The world's goal. ${SPIRE_WORD} dormant Spires stand ${SPIRE_D[0]}–${SPIRE_D[1]} cells out. Inside one, ▲ feeds it (${SPIRE_PRISMS} each); then beam its 8 facets lit (in Surge, guard its Wake). Light all ${SPIRE_WORD.toLowerCase()} to end the world. The map${touch ? '' : ` (${keyFor('map')})`} rings the band until you've found all ${SPIRE_WORD.toLowerCase()}.`); // S-111a; S-112b
  modes.append(tu, gl);
  const ores = el('div', 'guide-ores');
  for (const k of Object.keys(RESOURCE)) {
    if (LATER.includes(k) && !state[k]) continue;
    const row = el('p', 'g-ore'); row.dataset.ore = k;
    const g = el('span', 'g-glyph', RESOURCE[k].glyph); g.style.color = RESOURCE[k].color;
    row.append(g, el('b', null, RESOURCE[k].name), ' ' + ORE_LINE[k]); ores.append(row);
  }
  const ch = el('p', 'g-chord'), cg = el('span', 'g-glyph', '∴'); cg.style.color = CHORD_EDGE; // S-89b: after the ores, always
  ch.append(cg, el('b', null, 'Chord'), ` Lime rock in the Veil and Deep. Break every cell within ${CHORD_WINDOW_S} s and it pays; too slow and it falls silent. Carve in first. Arc and Pulse help.`);
  const sp = el('p', 'g-seep'), sg = el('span', 'g-glyph', '∘'); sg.style.color = SEEP_HUE; // S-91b: after the Chord, always
  sp.append(sg, el('b', null, 'Seep'), ` A sealed spring in the Veil and Deep. Open it and light floods the tunnels you carve, so carve where you want it. Ore beside the flood yields +${SEEP_BONUS}.`);
  const bo = el('p', 'g-bolide'), bg = el('span', 'g-glyph', '⬡'); bg.style.color = BOLIDE_HUE; // S-92b: after the Seep, always
  const pay = k => `${BOLIDE_PAY.veil[k]}–${BOLIDE_PAY.deep[k]} ${RESOURCE[k].glyph}`;
  bo.append(bg, el('b', null, 'Bolide'), ` A heavy crystal sealed in the Veil and Deep. Carve to it and touch it to tow it home; it needs a road 2 wide. At the Nexus it banks ${pay('shard')} and ${pay('prism')}.`);
  const te = el('p', 'g-temper'), tg = el('span', 'g-glyph', '⊠'); tg.style.color = TEMPER_EDGE; // S-94b2: after the Bolide, always
  const tp = Object.keys(TEMPER_PAY).map(k => `${TEMPER_PAY[k]} ${RESOURCE[k].glyph}`).join(' and ');
  te.append(tg, el('b', null, 'Temper'), ` Ember rock in the Kiln. It cuts only while your beam runs hot: keep the beam on it until the heat arc passes the tick. The last cell pays ${tp}.`);
  const kn = el('p', 'g-knot'), kg = el('span', 'g-glyph', '✸'); kg.style.color = KNOT_EDGE; // S-99b3: after the Temper, always
  const kp = k => `${KNOT_PAY.veil[k]}–${KNOT_PAY.deep[k]} ${RESOURCE[k].glyph}`;
  kn.append(kg, el('b', null, 'Knot'), ` A pale loop sealed in the Veil and Deep. Never cut it: carve a ring round it; the marked cells still tie it. Freed, it pays ${kp('shard')} and ${kp('prism')}.`);
  const se = el('p', 'g-seam'), sgl = el('span', 'g-glyph', '⌐'); sgl.style.color = SEAM_EDGE; // S-102b: after the Knot, always
  const sq = k => `${SEAM_PAY.veil[k]}–${SEAM_PAY.deep[k]} ${RESOURCE[k].glyph}`;
  se.append(sgl, el('b', null, 'Seam'), ` A bent copper vein sealed in the Veil and Deep. Cut it along its grain, from a bright end, cell after cell; a cut anywhere else snaps it. Cut clean, it pays ${sq('shard')} and ${sq('prism')}.`);
  ores.append(ch, sp, bo, te, kn, se);
  const tr = el('p', 'g-triad'), tg2 = el('span', 'g-glyph', '△'); tg2.style.color = TRIAD_HUE; // S-103c2: the Bosses card
  tr.append(tg2, el('b', null, 'The Triad'), ' — rises under the Crucible once both bosses are down. Its Nodes are shielded while linked; rock between two Nodes cuts their link. Break all three to bare the Heart.');
  const an = el('p', 'g-anti'), ag = el('span', 'g-glyph', '◇'); ag.style.color = `rgb(${ANTI_RGB})`; // S-107c2: after the Triad
  an.append(ag, el('b', null, 'The Antipode'), ' — rises where the Gyre fell. It stands opposite you; it opens only when rock stops it reaching that spot.');
  const bosses = el('div', 'guide-ores guide-bosses'); bosses.append(tr, an);
  const ln = el('div', 'guide-list'); ln.append(card(LEAN_CARD, state, keyFor, touch), card(HALL_CARD, state, keyFor, touch), card(CODE_CARD, state, keyFor, touch)); // S-100b / S-105d1 / S-108b: dim until cycle 1
  const fb = el('div', 'guide-card guide-fb'), fm = el('div', 'g-main'), fbtn = el('button', null, 'Feedback'); // S-96b: the second door
  fb.dataset.card = 'feedback'; fbtn.dataset.open = 'feedback'; fbtn.type = 'button';
  fm.append(el('b', null, 'Feedback'), el('small', null, 'A bug, an idea, too hard or too easy: tell the next design session.'));
  fb.append(el('span', 'g-glyph', '✉'), fm, fbtn);
  body.append(cards(GUIDE_CARDS), el('h3', null, 'Craft'), cards(CRAFT_CARDS), el('h3', null, 'Modes'), modes, el('h3', null, 'Resources'), ores, el('h3', null, 'Bosses'), bosses, el('h3', null, 'Leanings'), ln, el('h3', null, 'Feedback'), fb);
}

function card(c, state, keyFor, touch) {
  const locked = !!c.unlock && !state[c.unlock];
  const card = el('div', 'guide-card' + (locked ? ' locked' : '')); card.dataset.card = c.id;
  const main = el('div', 'g-main');
  const line = typeof c.line === 'function' ? c.line(touch ? '✦' : keyFor(c.key)) : c.line;
  main.append(el('b', null, c.name), el('small', null, locked ? 'Unlocks later' : line));
  card.append(el('span', 'g-glyph', c.glyph), main);
  if (c.key && !touch) { const k = el('kbd', null, keyFor(c.key)); k.dataset.guideKey = c.key; card.append(k); }
  return card;
}
