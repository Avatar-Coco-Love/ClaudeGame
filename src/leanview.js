// S-100b Leanings read (M29, D-372): the world says which way it leans wherever a player looks for what is left: the
// start toast (once, never saved), the map legend's header line, the Nexus tab's top line; the Guide card is guide.js's.
// Text only from LEANINGS / LEAN_BLURB (config-2.js); a plain world (lean null) shows none of it.
import { LEANINGS, LEAN_BLURB } from './config-2.js';
import { validLean } from './lean.js';

const of = lean => { const k = validLean(lean); return k ? LEANINGS[k] : null; };
/** "Knotted: twice the knots", or '' when plain. */
export const leanText = lean => { const L = of(lean); return L ? `${L.name}: ${LEAN_BLURB[L.family]}` : ''; };
/** The New Cycle's start toast: "Cycle 2 · Knotted: twice the knots" ("Cycle 2" when plain). */
export const cycleToast = g => `Cycle ${g.cycle}${of(g.lean) ? ' · ' + leanText(g.lean) : ''}`;
/** The map legend's header line ("Leaning: Knotted · Hallmark 3 / 12"), or null when plain. */
export function legendHead(lean, hall = '') { // S-105a: + " · Hallmark 3 / 12" (hallmark.js hallText)
  const L = of(lean); if (!L) return null;
  const e = document.createElement('span'); e.className = 'lg-head'; e.textContent = `Leaning: ${L.name}${hall ? ' · ' + hall : ''}`;
  return e;
}
/** The Nexus tab's top line ("This world leans Knotted: twice the knots"), or null when plain. */
export function nexusLeanLine(g) {
  const L = of(g.lean); if (!L) return null;
  const e = document.createElement('div'); e.className = 'lean-line'; e.textContent = `This world leans ${leanText(g.lean)}`;
  return e;
}
