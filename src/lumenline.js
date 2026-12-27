// S-119b (M46, D-505 / D-512 / D-513): where new tools come from. Once every shown Core Matrix row is at LUMEN_ROWS and no Lumen ● was
// ever held, the hint slot says what ● buys and how far out it lies, before the goal line; the first ● held ends it. When the bank first
// covers a Research row and none is owned, the slot says so, and the sheet opens on Research that once. Text only, the same in both modes.
import { LUMEN_D, RESEARCH } from './config.js';
import { LUMEN_ROWS } from './config-2.js';
import { canResearch } from './research.js';
import { shownRows } from './prismwall.js';
import { coreCells } from './spirehint.js';

const none = g => !g.tutorial && !RESEARCH.some(r => g.research[r.id]);
export const lumenHint = g => none(g) && !g.stats.lumen && !g.bank.lumen && !g.cargo.lumen && shownRows(g).every(u => g.upgrades[u.id] >= LUMEN_ROWS);
export const lumenText = g => `Gold Lumen ● buys new tools, ${LUMEN_D}+ cells out (you:\u00a0${coreCells(g)})`; // no line break inside

/** The bank covers a Research row, none is owned, and the Research tab wasn't opened since. `game.researchSaid` is never saved: a load says it once more. */
export const researchReady = g => none(g) && !g.researchSaid && RESEARCH.some(r => canResearch(g, r.id));
export function researchSaid(g) { if (researchReady(g)) g.researchSaid = true; } // main.js: the Research tab is drawn
export const researchLine = (touch, key) => touch ? 'Research ready — back to the Nexus' : `Research ready — press ${key} at the Nexus`;
export const researchHomeLine = (touch, key) => `Research ready: ${touch ? 'tap Core Matrix' : `press ${key}`}`;
