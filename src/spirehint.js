// S-111a (M40, D-459): the goal said. Nothing before the first Spire named the world's goal; after the first upgrade (the
// first minutes keep their mining lines) the hint slot says it until a Spire is seen. Not in the tutorial (no Spires there).
// Seen is read from the Spires themselves (`spiresSeen`), not `g.spireCount`, which is only set on a sighting this session.
import { spiresSeen, spireHere } from './spire.js';
import { SPIRE_PRISMS, PRISM_D, SPIRE_WORD, SPIRE_D, CELL } from './config.js';

export const goalHint = g => !g.tutorial && g.spires.length > 0 && g.stats.upgrades > 0 && spiresSeen(g) === 0;
// S-112a (M41, D-464): the goal line says how far you are. "you" = the core's distance from the Nexus centre in whole cells
// (the measure the rings and SPIRE_D use); main.js puts it in the HUD key so the line updates live, a DOM write only on change.
export const coreCells = g => Math.floor(Math.hypot(g.player.x - g.nexus.x, g.player.y - g.nexus.y) / CELL);
export const goalText = g => `Relight ${SPIRE_WORD.toLowerCase()} dormant Spires, ${SPIRE_D[0]}–${SPIRE_D[1]} cells out (you: ${coreCells(g)})`;

// S-111b (M40, D-459): a found Spire says what it needs. In an unlit, unfed Spire's interior the slot reads what is fed and
// whether ▲ is on hand ('' elsewhere). Outside every Spire, after one is seen, with none primed and < 80 ▲ held in all,
// `spireTip` says where ▲ comes from. Text only, both modes; the "Spire primed" toast stays.
export function spireNeed(g) {
  const s = spireHere(g);
  if (g.tutorial || !s || s.lit || s.fed >= SPIRE_PRISMS) return '';
  return g.cargo.prism + g.bank.prism === 0 ? `This Spire needs ${SPIRE_PRISMS} ▲ (${s.fed} fed): bring Prisms` : `Feeding the Spire: ${s.fed} / ${SPIRE_PRISMS} ▲`;
}
export const spireTip = g => !g.tutorial && !spireHere(g) && spiresSeen(g) > 0 && g.spires.some(s => !s.lit) && !g.spires.some(s => !s.lit && s.mask !== null)
  && g.cargo.prism + g.bank.prism < SPIRE_PRISMS;
export const spireTipLine = () => `Spires take ${SPIRE_PRISMS} ▲ each: Prisms grow past ${PRISM_D} cells`;
