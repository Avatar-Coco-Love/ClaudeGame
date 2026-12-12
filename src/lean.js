// S-100a Leanings (M29, D-371): a New Cycle's world leans one way. The player picks one of two seeded leanings (or Plain)
// on the New Cycle card (leanui.js); the world then holds LEANINGS[key].x × one site family's count (knots, chords,
// seeps, bolides or seams). The lean is passed down to each site draw as an argument (never module state, D-369); null = plain,
// the same sites as before leanings existed. Cycle 0 and New World never lean (the Hearth teaches the base game).
import { LEANINGS } from './config-2.js';
import { seededStream } from './world.js';

export const LEAN_KEYS = Object.keys(LEANINGS);
/** A save's `lean`: a known key, else null (B-037). */
export const validLean = v => (typeof v === 'string' && Object.hasOwn(LEANINGS, v) ? v : null);
/** A ring's site count for `family` in a world leaning `lean`: base × x for the leaning's family, else base. */
export function siteCount(base, family, lean) {
  const L = lean ? LEANINGS[lean] : null;
  return L && L.family === family ? Math.round(base * L.x) : base;
}
/** A family's most sites a world can hold (its per-ring counts through siteCount): the skip filters' bound. */
export const familyMax = (counts, family, lean) => Object.values(counts).reduce((n, b) => n + siteCount(b, family, lean), 0);
/** The two distinct leanings a seed offers, from its own stream 'lean' (D-025). */
export function leanOffer(seed) {
  const rand = seededStream(seed, 'lean'), keys = [...LEAN_KEYS];
  const a = keys.splice(Math.floor(rand() * keys.length), 1)[0];
  return [a, keys[Math.floor(rand() * keys.length)]];
}
/** "Knotted", or '' when plain. */
export const leanName = lean => (validLean(lean) ? LEANINGS[lean].name : '');
