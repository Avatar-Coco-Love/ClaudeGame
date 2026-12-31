// S-126 (D-538): Arc's own upgrades, Jumps and Power, bought in the Research tab with Lumen once Arc is researched.
// `game.arcLevels` { jumps, power } 0…2 is saved; `arcStat` is the one place Arc's numbers are read (config-2.js ARC_LEVELS).
import { ARC_LEVELS, ARC_LEVEL_COST } from './config-2.js';

export const ARC_ROWS = Object.keys(ARC_LEVELS);
export const ARC_MAX = ARC_LEVEL_COST.length;
const ROW_OF = Object.fromEntries(ARC_ROWS.flatMap(r => Object.keys(ARC_LEVELS[r].stats).map(k => [k, r])));

const lvl = n => (Number.isFinite(n) ? Math.max(0, Math.min(ARC_MAX, Math.floor(n))) : 0);
/** A saved `arcLevels` made whole: each row a level 0…ARC_MAX; anything else 0 (B-037). */
export const validArcLevels = o => Object.fromEntries(ARC_ROWS.map(r => [r, lvl(o && typeof o === 'object' ? o[r] : 0)]));

/** Arc's number for `key` (n = jumps at once, cells = how far, share = of the ray's damage) at its row's level. */
export function arcStat(game, key) {
  const row = ROW_OF[key];
  return ARC_LEVELS[row].stats[key][lvl(game.arcLevels?.[row])];
}

export const arcLevelCost = (game, row) => (game.arcLevels[row] >= ARC_MAX ? null : ARC_LEVEL_COST[game.arcLevels[row]]);
export function canBuyArcLevel(game, row) {
  const c = ARC_ROWS.includes(row) && game.research.arc ? arcLevelCost(game, row) : null;
  return c !== null && game.bank.lumen >= c;
}
export function buyArcLevel(game, row) {
  if (!canBuyArcLevel(game, row)) return false;
  game.bank.lumen -= arcLevelCost(game, row);
  game.arcLevels[row] += 1;
  game.stats.upgrades++;
  game.audio.upgrade();
  if (game.motionOn()) game.coreRing = 1;
  return true;
}

const FMT = { jumps: l => `${ARC_LEVELS.jumps.stats.n[l]} jumps, ${ARC_LEVELS.jumps.stats.cells[l]} cells`, power: l => `${Math.round(ARC_LEVELS.power.stats.share[l] * 100)} %` };
/** A row for main.js's upgradeRow: level pips 0…ARC_MAX and "now → next" (MAX at the top). */
export const arcRowDef = row => ({ id: `arc-${row}`, name: ARC_LEVELS[row].name, desc: ARC_LEVELS[row].desc, max: ARC_MAX, value: l => l, fmt: FMT[row] });
