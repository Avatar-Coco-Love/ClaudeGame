// S-127 dim ore (D-543): an ore cell is as bright as it is near open floor. One rule in both modes and for every light: terrain.js and
// facets.js paint by it, hud.js colours the map by it. Only the five ores: caches, chords, temper, knots, seams and the rest never dim.
import { T, ORE_KIND } from './config.js';
import { ORE_DEEP } from './config-2.js';

// Floor, for this rule: an open cell, or one woven over it (its lattice is see-through, and laying it must not put ore out).
const floor = t => t === T.EMPTY || t === T.WOVEN || t === T.SET;

/** Rock between an ore cell and the nearest floor (Chebyshev): 0 it touches the floor, 1 one cell, ORE_DEEP two or more.
 *  0 too for the cells in `w.bright`: an open Rift's pocket (rift.js) and the tutorial's vein, which sit in whole rock and must be found. */
export function oreDepth(w, x, y) {
  if (w.bright && w.bright.has(w.idx(x, y))) return 0;
  for (let r = 1; r <= ORE_DEEP; r++) for (let v = -r; v <= r; v++) for (let u = -r; u <= r; u += Math.abs(v) === r ? 1 : 2 * r)
    if (floor(w.get(x + u, y + v))) return r - 1;
  return ORE_DEEP;
}

/** The type whose fill, facets and edge the cell of type `t` wears: plain rock for ore deep in it, else its own. */
export const skin = (w, x, y, t) => t in ORE_KIND && oreDepth(w, x, y) === ORE_DEEP ? T.ROCK : t;
