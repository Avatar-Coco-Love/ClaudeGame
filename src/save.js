// Save format versioning. Every change to the save shape gets:
//   1. SAVE_FORMAT += 1
//   2. one new function appended to STEPS that turns format N into N+1 (never edit a step once merged)
//   3. a smoke check that a save in the old format still loads, comparing with SAVE_FORMAT, never a number (D-075:
//      `tests/saveformat.cjs` fails on a pinned format and on a missing step).
// Saves written before formats were tracked have no `v`; they are format 1.
import { World, vaultSites, unpackBits } from './world.js';
import { chooseSpires, loadSpires } from './spire.js';
import { gelSites, seenGel } from './gel.js';
import { chordSites, seenChords } from './chord.js';
import { seepTaken, seepSites, seenSeeps } from './seep.js';
import { bolideTaken, bolideSites, seenBolides } from './bolide.js';
import { temperSites, seenTempers } from './temper.js';
import { knotSitesOf, seenKnots, siteChain } from './knot.js';
import { seenSeams } from './seam.js';
import { seenWorks } from './work.js';
import { framed } from './grow.js';
import { validLean } from './lean.js';
import { WORLD_SIZE_OLD, WORLD_SIZE_NEW, WORLD_PROFILES, KINDS, GEL_COUNT, GEL_BEADS, MODES } from './config.js';

export const SAVE_FORMAT = 53;

// STEPS[i] upgrades a format (i + 1) save to format (i + 2).
export const STEPS = [
  s => ({ ...s, nexus: { radiance: 0 } }), // 1 -> 2: Nexus Development (S-1)
  s => ({ ...s, pickups: [] }),            // 2 -> 3: floor pickups are saved (B-011)
  s => ({ ...s, vaultSkip: seenVaults(s) }), // 3 -> 4: vaults (S-9) never appear where this save has already looked (D-023)
  s => ({ ...s, bank: { ...s.bank, lumen: 0 }, cargo: { ...s.cargo, lumen: 0 } }), // 4 -> 5: Lumen (S-10)
  s => ({ ...s, research: {} }),           // 5 -> 6: Research (S-11)
  s => ({ ...s, beamMode: 'focus' }),      // 6 -> 7: beam modes (S-13)
  s => ({ ...s, pickups: (s.pickups || []).map(q => [q[0], q[1], q[2], 1]) }), // 7 -> 8: `kept` tags (B-022); an old floor may hold scattered cargo, so all of it is kept
  s => ({ ...s, craft: { beacon: 0 }, beacons: [] }), // 8 -> 9: Beacons (S-16): none crafted, none placed
  s => ({ ...s, spires: chooseSpires(s.seed, s.explored, s.broken, WORLD_SIZE_OLD) }), // 9 -> 10: Spires (S-19) only where this save hasn't looked (D-024)
  s => ({ ...s, craft: { ...s.craft, relay: 0, last: 'beacon' }, relays: [] }), // 10 -> 11: Relays (S-22): none crafted, none placed
  s => ({ ...s, spires: Array.isArray(s.spires) ? s.spires.map(q => q && q.lit && !q.mode ? { ...q, mode: 'broken' } : q) : s.spires }), // 11 -> 12: S-28 `mode` (D-081): only broken Spires could relight before
  s => ({ ...s, ended: false, endedAt: null }), // 12 -> 13: S-24 ending; a save with every Spire already lit gets its ending on load (game.js)
  s => ({ ...s, cycle: 0, records: {} }), // 13 -> 14: S-29 New Cycle: every world so far is cycle 0
  s => ({ ...s, anomalies: {}, buffs: [] }), // 14 -> 15: S-35 Anomalies: none taken, no buff active
  s => ({ ...s, echoOrder: 'gather' }), // 15 -> 16: S-43 Echo orders; Gather was the only one
  s => ({ ...s, weatherCancel: -1 }), // 16 -> 17: B-081 a Wake-cancelled weather event stays cancelled; none recorded before
  s => ({ ...s, size: WORLD_SIZE_OLD }), // 17 -> 18: S-45 (D-120) world size is saved; every world so far was 160×160
  s => ({ ...s, bank: { ...s.bank, tide: 0, calx: 0 }, cargo: { ...s.cargo, tide: 0, calx: 0 } }), // 18 -> 19: S-49 biome ores Tide / Calx
  s => ({ ...s, craft: { ...s.craft, sink: 0 }, sinks: [] }), // 19 -> 20: S-51 Heat Sinks: none crafted, none placed
  s => ({ ...s, nexus: { ...s.nexus, chart: 0 } }), // 20 -> 21: S-52 Nexus Chart: not bought
  s => ({ ...s, craft: { ...s.craft, ward: 0 }, wards: [] }), // 21 -> 22: S-56 Wards: none crafted, none placed
  s => ({ ...s, bosses: [] }), // 22 -> 23: S-60a boss lairs: none recorded, so each is stamped fresh (refunds what was placed in it)
  s => ({ ...s, nexus: { ...s.nexus, lens: 0 } }), // 23 -> 24: S-63 Nexus Lens: not built
  s => ({ ...s, echoLevels: { focus: 0, volley: 0, tether: 0 } }), // 24 -> 25: S-70 Echo upgrades: none bought
  s => ({ ...s, craft: { ...s.craft, decoy: 0 }, decoys: [] }), // 25 -> 26: S-77a Decoys: none crafted, none placed
  s => ({ ...s, stats: { ...s.stats, kinds: 0, rifts: 0 } }), // 26 -> 27: S-66a feats' counters: no kind taken, no pocket emptied
  s => ({ ...s, nexus: { ...s.nexus, lure: (s.craft && s.craft.decoy > 0) || (Array.isArray(s.decoys) && s.decoys.length) ? 1 : 0 } }), // 27 -> 28: S-77b2 Lure: built if the save holds a Decoy (D-218)
  s => ({ ...s, feintSeen: false }), // 28 -> 29: S-78c first Feint seen: unseen (its toast plays once on the next sight)
  s => ({ ...s, gelSkip: seenGelSites(s) }), // 29 -> 30: S-87a gel pockets never carve where this save has already looked (D-023)
  s => ({ ...s, gel: Array.from({ length: GEL_COUNT }, () => [GEL_BEADS, 0]) }), // 30 -> 31: S-87b gel beads: every pocket full
  s => ({ ...s, gel: (Array.isArray(s.gel) ? s.gel : []).map(e => Array.isArray(e) ? [e[0], e[1], 0] : e) }), // 31 -> 32: S-87c every pocket's Ripple home
  s => ({ ...s, craft: { ...s.craft, geode: 0 }, geodes: [], geodeLoose: [] }), // 32 -> 33: S-88a Geodes: none crafted, none placed
  s => ({ ...s, chordSkip: seenChordSites(s), chords: [] }), // 33 -> 34: S-89a chords never stamp where this save has looked (D-023); the rest live
  s => ({ ...s, seepSkip: seenSeepSites(s), seeps: [] }), // 34 -> 35: S-91a springs never stamp where this save has looked (D-296); the rest unwoken
  s => ({ ...s, frame: 0 }), // 35 -> 36: S-93a Grow (D-302): no world so far was grown
  s => ({ ...s, bolideSkip: seenBolideSites(s), bolides: [] }), // 36 -> 37: S-92a bolides never stamp where this save has looked (D-023); the rest rest at their centres
  s => ({ ...s, temperSkip: seenTemperSites(s), tempers: [] }), // 37 -> 38: S-94a temper veins never stamp where this save has looked (D-023); the rest whole
  s => ({ ...s, knotSkip: seenKnotSites(s), knots: [] }), // 38 -> 39: S-99a knots never stamp where this save has looked (D-023); the rest live
  s => ({ ...s, lean: null }), // 39 -> 40: S-100a leanings: every world so far is plain (the same sites as before)
  s => ledgerLeans(s), // 40 -> 41: S-101a the Ledger: every finish so far Plain, but this save's own ended leaning cycle
  s => ({ ...s, seamSkip: seenSeamSites(s), seams: [] }), // 41 -> 42: S-102a seams never stamp where this save has looked (D-023); the rest live
  s => ({ ...s, triad: 0 }), // 42 -> 43: S-103a the Triad: not yet broken in any save
  s => s, // 43 -> 44: S-105c the Ledger's `records.cycles[n].hall` (absent = not hallmarked): every finish so far keeps its record
  s => ({ ...s, anti: 0 }), // 44 -> 45: S-107a the Antipode: not yet undone in any save
  s => s, // 45 -> 46: S-108a the Ledger's `records.cycles[n].seed` (absent = no World code): every finish so far keeps its record
  s => ({ ...s, workSkip: seenWorkSites(s), works: [] }), // 46 -> 47: S-118a1 old works never open where this save has looked (D-023); the rest asleep
  s => ({ ...s, ask: null }), // 47 -> 48: S-116b the Nexus's ask: none yet
  s => ({ ...s, set: [] }), // 48 -> 49: S-117c set rock: none laid
  s => ({ ...s, playedAt: null }), // 49 -> 50: F-4 when it was last played (ms; slots.js dates each write): not known
  s => ({ ...s, arcLevels: { jumps: 0, power: 0 } }), // 50 -> 51: S-126 Arc's upgrades: none bought
  s => ({ ...s, mods: { thieves: false, ...(s.mode === 'surge' ? {} : { news: true }) } }), // 51 -> 52: S-128 the Nexus's switches: Thieves off; a world in Drift is told once
  s => ({ ...s, defend: { held: 0, at: null } }), // 52 -> 53: S-129 no rank held yet
];

// S-101a (40 -> 41): each recorded finish gets `lean: null` (Plain), except the save's own cycle when it has ended and
// the save leans (that one was played leaning). Junk records are left for cleanRecords (B-057).
function ledgerLeans(s) {
  const r = s.records, c = r && typeof r === 'object' && r.cycles;
  if (!c || typeof c !== 'object' || Array.isArray(c)) return s;
  const own = s.ended === true ? validLean(s.lean) : null, cycles = {};
  for (const [k, e] of Object.entries(c)) cycles[k] = e && typeof e === 'object' && !Array.isArray(e) ? { ...e, lean: own && String(k) === String(s.cycle) ? own : null } : e;
  return { ...s, records: { ...r, cycles } };
}

// Vaults whose footprint touches a cell the save has explored or broken; computed once here, then stored.
function seenVaults(s) {
  const sites = vaultSites(s.seed, WORLD_SIZE_OLD), n = WORLD_SIZE_OLD * WORLD_SIZE_OLD; // format 3 predates size
  const ex = unpackBits(s.explored, n), br = unpackBits(s.broken, n);
  return sites.map((v, i) => v.cells.some(c => ex[c] || br[c]) ? i : -1).filter(i => i >= 0);
}

// S-87a: gel sites (Game's own: the save's Spires, else the choice Game makes) whose cells touch an explored / broken
// cell. A save Game will refuse (bad size or map) gets [] and is refused by saneSave anyway.
function seenGelSites(s) {
  try {
    const W = s.size, n = W * W;
    if (!Object.hasOwn(WORLD_PROFILES, W) || !Number.isInteger(s.seed)) return [];
    const spires = loadSpires(s.spires, W) || chooseSpires(s.seed, s.explored, s.broken, W);
    return seenGel(gelSites(s.seed, W, spires), unpackBits(s.explored, n), unpackBits(s.broken, n));
  } catch { return []; }
}

// S-89a: chord sites (the world as generated, the save's Spires) whose 5×5 footprint has an explored / broken cell.
function seenChordSites(s) {
  try {
    const W = s.size, n = W * W;
    if (!Object.hasOwn(WORLD_PROFILES, W) || !Number.isInteger(s.seed)) return [];
    const spires = loadSpires(s.spires, W) || chooseSpires(s.seed, s.explored, s.broken, W);
    const world = new World(s.seed, Array.isArray(s.vaultSkip) ? s.vaultSkip : [], W);
    return seenChords(chordSites(world, spires), W, unpackBits(s.explored, n), unpackBits(s.broken, n));
  } catch { return []; }
}

// S-91a: seep sites (the world as generated, the save's Spires) whose 5×5 footprint has an explored / broken cell.
function seenSeepSites(s) {
  try {
    const W = s.size, n = W * W;
    if (!Object.hasOwn(WORLD_PROFILES, W) || !Number.isInteger(s.seed)) return [];
    const spires = loadSpires(s.spires, W) || chooseSpires(s.seed, s.explored, s.broken, W);
    const world = new World(s.seed, Array.isArray(s.vaultSkip) ? s.vaultSkip : [], W), t = seepTaken(world, spires);
    return seenSeeps(seepSites(world, t.taken, t.gel), W, unpackBits(s.explored, n), unpackBits(s.broken, n));
  } catch { return []; }
}

// S-92a: bolide sites (the world as generated, a grown world's framed, the save's Spires) whose 5×5 has an explored / broken cell.
function seenBolideSites(s) {
  try {
    const W = s.size, n = W * W;
    if (!Object.hasOwn(WORLD_PROFILES, W) || !Number.isInteger(s.seed)) return [];
    const spires = loadSpires(s.spires, W) || chooseSpires(s.seed, s.explored, s.broken, W);
    const world = new World(s.seed, Array.isArray(s.vaultSkip) ? s.vaultSkip : [], W, s.frame || 0);
    const sites = framed(world, spires, (w, sp) => { const t = bolideTaken(w, sp); return bolideSites(w, t.taken, t.gel); });
    return seenBolides(sites, W, unpackBits(s.explored, n), unpackBits(s.broken, n));
  } catch { return []; }
}

// S-94a: temper sites (a 256 / grown world's Kiln, the save's Spires) with a cell explored or broken.
function seenTemperSites(s) {
  try {
    const W = s.size, n = W * W;
    if (!Object.hasOwn(WORLD_PROFILES, W) || !Number.isInteger(s.seed)) return [];
    const spires = loadSpires(s.spires, W) || chooseSpires(s.seed, s.explored, s.broken, W);
    const world = new World(s.seed, Array.isArray(s.vaultSkip) ? s.vaultSkip : [], W, s.frame || 0);
    return seenTempers(temperSites(world, spires), unpackBits(s.explored, n), unpackBits(s.broken, n));
  } catch { return []; }
}

// S-99a: knot sites (the world as generated, a grown world's framed, the save's Spires) whose 5×5 has an explored / broken cell.
function seenKnotSites(s) {
  try {
    const W = s.size, n = W * W;
    if (!Object.hasOwn(WORLD_PROFILES, W) || !Number.isInteger(s.seed)) return [];
    const spires = loadSpires(s.spires, W) || chooseSpires(s.seed, s.explored, s.broken, W);
    const world = new World(s.seed, Array.isArray(s.vaultSkip) ? s.vaultSkip : [], W, s.frame || 0);
    return seenKnots(framed(world, spires, knotSitesOf), W, unpackBits(s.explored, n), unpackBits(s.broken, n));
  } catch { return []; }
}

// S-102a: seam sites (as knots, with the save's own leaning: it sets the other families' sites) whose path or its
// 8-neighbours has an explored / broken cell.
function seenSeamSites(s) {
  try {
    const W = s.size, n = W * W;
    if (!Object.hasOwn(WORLD_PROFILES, W) || !Number.isInteger(s.seed)) return [];
    const spires = loadSpires(s.spires, W) || chooseSpires(s.seed, s.explored, s.broken, W);
    const world = new World(s.seed, Array.isArray(s.vaultSkip) ? s.vaultSkip : [], W, s.frame || 0), lean = validLean(s.lean);
    return seenSeams(framed(world, spires, (w, sp) => siteChain(w, sp, undefined, lean).seams), W, unpackBits(s.explored, n), unpackBits(s.broken, n));
  } catch { return []; }
}

// S-118a1: old works' sites (as seams') whose hall or its 8-neighbours has an explored / broken cell.
function seenWorkSites(s) {
  try {
    const W = s.size, n = W * W;
    if (!Object.hasOwn(WORLD_PROFILES, W) || !Number.isInteger(s.seed)) return [];
    const spires = loadSpires(s.spires, W) || chooseSpires(s.seed, s.explored, s.broken, W);
    const world = new World(s.seed, Array.isArray(s.vaultSkip) ? s.vaultSkip : [], W, s.frame || 0), lean = validLean(s.lean);
    return seenWorks(framed(world, spires, (w, sp) => siteChain(w, sp, undefined, lean).works), W, unpackBits(s.explored, n), unpackBits(s.broken, n));
  } catch { return []; }
}

export function upgradeSave(save) {
  if (!save || typeof save !== 'object') return null;
  let v = save.v ?? 1;
  if (v > SAVE_FORMAT) return null; // written by a newer build; leave it untouched in storage, don't guess
  while (v < SAVE_FORMAT) { save = STEPS[v - 1](save); v += 1; save.v = v; }
  return saneSave(save);
}

const B64_RE = /^[A-Za-z0-9+/]*={0,2}$/;
const count = x => (Number.isFinite(x) && x >= 0 ? Math.floor(x) : 0);
/** Audit 79 (B-066, B-067; B-037: never trust a save): a save without a seed or a readable map is no save (title shows
 *  no Continue rather than throwing); bank and cargo become whole non-negative counts of the known resources.
 *  S-45: `size` must be a known world size and each bitset must hold exactly size² bits (packBits' byte count). */
function saneSave(s) {
  if (!Number.isInteger(s.seed)) return null;
  if (!Number.isInteger(s.size) || !Object.hasOwn(WORLD_PROFILES, s.size)) return null;
  if (!Object.hasOwn(MODES, s.mode)) s.mode = 'drift'; // B-203: an unknown mode threw as the Core Matrix opened
  if (!(Number.isFinite(s.playedAt) && s.playedAt > 0)) s.playedAt = null;
  s.frame ??= 0; // S-93a: 0, or 160 grown to 256; anything else is no save (its map can't be placed)
  if (s.frame !== 0 && !(s.frame === WORLD_SIZE_OLD && s.size === WORLD_SIZE_NEW)) return null;
  const bytes = Math.ceil(s.size * s.size / 8);
  for (const k of ['explored', 'broken']) {
    if (typeof s[k] !== 'string' || !B64_RE.test(s[k])) return null;
    try { if (atob(s[k]).length !== bytes) return null; } catch { return null; }
  }
  for (const k of ['bank', 'cargo']) {
    const o = s[k] && typeof s[k] === 'object' ? s[k] : {};
    s[k] = Object.fromEntries(KINDS.map(r => [r, count(o[r])]));
  }
  return s;
}
