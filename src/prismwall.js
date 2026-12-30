// S-110c (D-454, B-173): the ▲ wall. True when no shown Core Matrix row can be bought, some row is not maxed, every unbought row
// is short of Prisms ▲, and the bank covers everything else of the cheapest one: ▲ is the only thing in the way. main.js then ends
// the Core tab with WORDS.prisms and puts it in the hint slot (outside the Nexus) until a ▲ is carried or banked.
import { UPGRADES, KINDS, matrixCost, REFRACT_RATE } from './config.js';

/** The Core tab's rows: Hull only in Surge or once bought. */
export const shownRows = g => UPGRADES.filter(u => !(u.id === 'hull' && g.mode !== 'surge' && g.upgrades.hull === 0));
export function prismWall(g) {
  const rows = shownRows(g).filter(u => g.upgrades[u.id] < g.topLevel(u));
  if (!rows.length || rows.some(u => g.canAfford(u.id))) return false;
  const costs = rows.map(u => matrixCost(u, g.upgrades[u.id]));
  if (costs.some(c => (c.prism || 0) <= g.bank.prism)) return false; // a row short of something else, not ▲
  const cheap = costs.reduce((a, c) => (c.shard || 0) < (a.shard || 0) ? c : a);
  return KINDS.every(k => k === 'prism' || g.bank[k] >= (cheap[k] || 0));
}

/** The hint slot's line: the wall, while no ▲ is carried or banked. */
export const prismWallHint = g => prismWall(g) && !g.bank.prism && !g.cargo.prism;

// S-113a (D-469, D-470): refract. A Core Matrix row (a normal level, never Overdrive) short of Prisms ▲ alone can take ◆ for the ▲
// it lacks, REFRACT_RATE ◆ each; the bank's own ▲ go first. Only the Matrix row's price: Spires, crafting, Nexus never take it.
/** The ◆ a refracted buy of row `id` costs now, or 0 when it can't refract (affordable, maxed, Overdrive, not ▲-short, too few ◆). */
export function refractCost(g, id) {
  const u = UPGRADES.find(u => u.id === id), lvl = g.upgrades[id];
  if (!u || lvl >= u.max || lvl >= g.topLevel(u) || g.canAfford(id)) return 0;
  const c = matrixCost(u, lvl), lack = (c.prism || 0) - g.bank.prism;
  if (lack <= 0 || KINDS.some(k => k !== 'shard' && k !== 'prism' && g.bank[k] < (c[k] || 0))) return 0;
  const n = (c.shard || 0) + REFRACT_RATE * lack;
  return g.bank.shard >= n ? n : 0;
}
export const canRefract = (g, id) => refractCost(g, id) > 0;
