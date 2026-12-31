// S-128: the Nexus tab's Thieves row (Drift only; the rule: mods.js), and the line that a row about fighting carries in calm Drift.
import { thievesOn } from './mods.js';
import { WORDS } from './words.js';

const el = (tag, cls, text = '') => { const e = document.createElement(tag); if (cls) e.className = cls; e.textContent = text; return e; };

/** The row, or null in Surge. `changed`: the sheet is to be drawn again and the world saved. */
export function thievesRow(g, changed) {
  if (g.mode !== 'drift' || g.tutorial) return null;
  const on = g.mods.thieves, row = el('div', 'mod-row'), text = el('span'), b = el('button', '', on ? 'On' : 'Off');
  row.id = 'thieves'; text.append(el('b', '', 'Thieves'), el('small', '', on ? WORDS.thievesOn : WORDS.thievesOff));
  b.type = 'button'; b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', on); b.setAttribute('aria-label', 'Thieves');
  b.addEventListener('click', () => { g.setThieves(!on); changed(); document.querySelector('#thieves button')?.focus(); });
  row.append(text, b);
  return row;
}

/** `row` (Ward, Lure, the Echo's Volley) as it is; in calm Drift it says that nothing comes (`text`: and what brings something for it to do). */
export function calmNote(g, row, text = WORDS.calm) {
  if (!thievesOn(g) && !g.tutorial) row.querySelector('.u-desc').after(el('div', 'u-desc calm-note', text));
  return row;
}
