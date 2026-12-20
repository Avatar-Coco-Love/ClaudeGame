// S-111a (M40, D-459): the goal said. Nothing before the first Spire named the world's goal; after the first upgrade (the
// first minutes keep their mining lines) the hint slot says it until a Spire is seen. Not in the tutorial (no Spires there).
// Seen is read from the Spires themselves (`spiresSeen`), not `g.spireCount`, which is only set on a sighting this session.
import { spiresSeen, spireHere } from './spire.js';
import { SPIRE_PRISMS, PRISM_D, SPIRE_WORD, SPIRE_D, CELL, SPIRE_MARK_COLOR, SPIRE_BAND_ALPHA } from './config.js';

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

// S-112b (M41, D-464): the map view rings the Spire band. While any Spire is unseen (never in the tutorial), the big map
// draws two faint dashed circles about the Nexus at SPIRE_D, under the marks; gone once all are seen (the marks say where).
// It says how far, never which way. hud.js drawMinimap calls it for the map view only (the minimap stays as is).
export const BAND = 'band'; // the legend's colour token for the band rings, in the 'spire' kind's set
export const bandShown = g => !g.tutorial && g.spires.length > 0 && spiresSeen(g) < g.spires.length;
export const bandWord = () => 'Spires'; // D-467: the Spire row's word while the band is drawn (the legend has no room for more)
export function drawSpireBand(m, g, sc, kinds) {
  if (!bandShown(g)) return;
  if (kinds) { if (!kinds.has('spire')) kinds.set('spire', new Set()); kinds.get('spire').add(BAND); } // D-467: the Spire row, not a 26th
  m.save(); m.globalAlpha = SPIRE_BAND_ALPHA; m.strokeStyle = SPIRE_MARK_COLOR; m.lineWidth = 1.5; m.setLineDash([6, 5]);
  for (const d of SPIRE_D) { m.beginPath(); m.arc(g.nexus.x * sc, g.nexus.y * sc, d * CELL * sc, 0, Math.PI * 2); m.stroke(); }
  m.restore();
}
