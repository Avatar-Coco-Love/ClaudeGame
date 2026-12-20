// S-110c (D-454, B-173): the ▲ wall. True when no shown Core Matrix row can be bought, some row is not maxed, every unbought row
// is short of Prisms ▲, and the bank covers everything else of the cheapest one: ▲ is the only thing in the way. main.js then ends
// the Core tab with prismHint and puts it in the hint slot (outside the Nexus) until a ▲ is carried or banked.
import { UPGRADES, KINDS, matrixCost } from './config.js';

export function prismWall(g) {
  const rows = UPGRADES.filter(u => !(u.id === 'hull' && g.mode !== 'surge' && g.upgrades.hull === 0) && g.upgrades[u.id] < g.topLevel(u));
  if (!rows.length || rows.some(u => g.canAfford(u.id))) return false;
  const costs = rows.map(u => matrixCost(u, g.upgrades[u.id]));
  if (costs.some(c => (c.prism || 0) <= g.bank.prism)) return false; // a row short of something else, not ▲
  const cheap = costs.reduce((a, c) => (c.shard || 0) < (a.shard || 0) ? c : a);
  return KINDS.every(k => k === 'prism' || g.bank[k] >= (cheap[k] || 0));
}

/** The hint slot's line: the wall, while no ▲ is carried or banked. */
export const prismWallHint = g => prismWall(g) && !g.bank.prism && !g.cargo.prism;
