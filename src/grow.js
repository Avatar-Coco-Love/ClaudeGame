// S-93a Grow (D-302): a 160 world becomes a 256 world in place. The grown World keeps the old world as `world.inner`
// (frame 160, offset O = 48 cells); everything in Hearth / Veil / Deep is placed on the inner world with its own code and
// shifted (`framed`), so explored ground never moves; Shoal / Kiln content comes from the grown world unchanged.
// `growSave` re-packs a save into the grown coordinates (pure; the title's "Grow this world" button calls it).
import { CELL, WORLD_SIZE_NEW, WORLD_SIZE_OLD } from './config.js';
import { frameOffset, remapCell, shiftSite, packBits, unpackBits } from './world.js';
import { chooseSpires } from './spire.js';

/** Sites of the world's inner rings: fn(world, spires) on the frame world (spires shifted back), shifted out; else fn as is. */
export function framed(world, spires, fn) {
  if (!world.inner) return fn(world, spires);
  const O = world.frameO, F = world.frame, back = (spires || []).map(s => ({ x: s.x - O, y: s.y - O }));
  return fn(world.inner, back).map(s => shiftSite(s, O, F, world.w));
}

/** `framed` for an fn giving several lists ({ name: [site] }): each list shifted out; a non-list value is the frame
 *  world's own, so a grown world gets null for it (the caller draws its own). Audit 299 debt: one site pass in Game. */
export function framedEach(world, spires, fn) {
  if (!world.inner) return fn(world, spires);
  const O = world.frameO, F = world.frame, back = (spires || []).map(s => ({ x: s.x - O, y: s.y - O }));
  return Object.fromEntries(Object.entries(fn(world.inner, back)).map(([k, v]) => [k, Array.isArray(v) ? v.map(s => shiftSite(s, O, F, world.w)) : null]));
}

/** The save-less Spire choice of a world (what seed-only site draws keep clear of): a grown world's is its frame's, shifted. */
export const freeSpires = world => framed(world, null, w => chooseSpires(w.seed, null, null, w.w, w.h));

/** toSave() keys growSave moves (`SHIFTED`) or carries as they are (`FREE`): a check fails on a key in neither. */
export const SHIFTED = ['size', 'frame', 'player', 'pickups', 'explored', 'broken', 'beacons', 'relays', 'sinks', 'wards', 'decoys', 'geodes', 'geodeLoose', 'set', 'spires', 'seeps', 'bolides', 'bosses'];
export const FREE = ['v', 'seed', 'mode', 'bank', 'cargo', 'upgrades', 'nexus', 'research', 'beamMode', 'craft', 'stats', 'integrity', 'vaultSkip', 'gelSkip', 'gel',
  'chordSkip', 'chords', 'seepSkip', 'bolideSkip', 'temperSkip', 'tempers', 'knotSkip', 'knots', 'seamSkip', 'seams', 'workSkip', 'works', 'ask', 'lean', 'ended', 'endedAt', 'feintSeen', 'triad', 'anti', 'cycle', 'records', 'anomalies', 'buffs', 'echoOrder', 'echoLevels', 'arcLevels', 'mods', 'defend', 'weatherCancel'];

/** True when the title should offer Grow: a readable 160 save not grown yet. */
export const canGrow = s => !!s && s.size === WORLD_SIZE_OLD && !s.frame;

/** A new save: the 160 world `s` grown to WORLD_SIZE_NEW with every coordinate moved by the frame offset. Throws on a save
 *  that can't grow (the caller then leaves the old save alone). */
export function growSave(s) {
  if (!canGrow(s)) throw new Error('growSave: not an ungrown 160 save');
  const F = s.size, N = WORLD_SIZE_NEW, O = frameOffset(N, F), px = O * CELL;
  const cell = i => Number.isInteger(i) && i >= 0 && i < F * F ? remapCell(i, O, F, N) : -1; // -1: refused by every loader
  const cells = a => Array.isArray(a) ? a.map(cell) : [];
  const bits = b => { const src = unpackBits(b, F * F), out = new Uint8Array(N * N); src.forEach((v, i) => { if (v) out[cell(i)] = 1; }); return packBits(out); };
  const out = { ...s, size: N, frame: F, explored: bits(s.explored), broken: bits(s.broken), bosses: [] }; // a new lair stamps as for an old save
  if (s.player) out.player = { x: s.player.x + px, y: s.player.y + px };
  out.pickups = (Array.isArray(s.pickups) ? s.pickups : []).filter(Array.isArray).map(([k, x, y, kp]) => [k, x + px, y + px, kp]);
  for (const k of ['beacons', 'relays', 'sinks', 'wards', 'decoys', 'geodeLoose', 'set']) out[k] = cells(s[k]);
  out.geodes = (Array.isArray(s.geodes) ? s.geodes : []).map(e => e && typeof e === 'object' ? { ...e, i: cell(e.i), grown: cells(e.grown) } : e);
  out.spires = Array.isArray(s.spires) ? s.spires.map(q => q && typeof q === 'object' ? shiftSite(q, O, F, N) : q) : s.spires;
  out.seeps = Array.isArray(s.seeps) ? s.seeps.map(cells) : [];
  out.bolides = Array.isArray(s.bolides) ? s.bolides.map(e => Array.isArray(e) ? [e[0], Number(e[1]) + O, Number(e[2]) + O] : e) : []; // S-92a: cells, not px
  return out;
}
