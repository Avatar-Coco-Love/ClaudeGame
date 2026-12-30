// S-115a the Log sheet (#log, rows from log.js): a back.js layer opened by any `[data-open="log"]` button (the pause menu, the
// Guide's Log card, the Nexus tab's Feats heading), closing back to where it was opened; S-124: and in play by ▤ or L (main.js),
// closing back to play. A met row is its first-find card kept: picture, what it is, what to do (finds.js). S-125: the creatures under their own heading. Text via textContent only.
import { LOG, FOES, LogBook, logState, logCounts } from './log.js';
import { findText } from './finds.js';
import { loadSheet, paintFind } from './findcard.js';
import { Game } from './game.js';
import { RINGS } from './config.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

/** D-520: the words the rows use, said once above them. */
export const LOG_WORDS = `Rings, from the Nexus out: ${RINGS.map(r => r.name).join(', ')}.`;

/** One row, `st` = '?', 'met' or 'done'; the words are `mode`'s. */
function row(r, st, mode, fresh, done = 0, locks = {}) {
  const li = el('li', 'log-row ' + (st === '?' ? 'unmet' : st)); li.dataset.log = r.id;
  if (st === '?') { const g = el('span', 'g-glyph', r.glyph); g.setAttribute('aria-hidden', 'true'); li.append(g, el('b', null, '?'), el('small', null, `Not met yet · ${r.ring}`)); return li; }
  const t = findText(r.id, mode), pic = el('div', 'log-pic'), top = el('div', 'log-top'), main = el('div', 'g-main'), name = el('b', null, r.name);
  pic.setAttribute('aria-hidden', 'true'); paintFind(pic, r.id); name.style.color = r.hue; top.append(name);
  if (fresh.includes(r.id)) top.append(el('span', 'log-new', 'New'));
  if (st === 'done') { const m = el('span', 'log-mark', `✓ ${done}`); m.setAttribute('aria-label', `Done ${done} times`); top.append(m); }
  main.append(top, el('small', 'log-ring', r.ring), el('p', 'log-is', t.is)); li.append(pic, main, el('p', 'log-act', t.act));
  if (r.id === 'lock' && locks.flare) { // D-539: each lock met says its own rule; both, by their rings
    const p = li.lastChild, act = findText('lock', mode, 0, 'flare').act;
    if (locks.tide) p.textContent = `Shoal: ${t.act} Kiln: ${act}`; else p.textContent = act;
  }
  return li;
}

/** `foes`: the creatures' list (S-125); `mode`: whose words are said; `fresh`: the ids marked "New". */
export function renderLog(head, list, foes, log, mode = 'drift', fresh = []) {
  const n = logCounts(log);
  head.textContent = `Met ${n.met} · Done ${n.done} of ${n.of}`;
  list.replaceChildren(...LOG.map(r => row(r, logState(log, r.id), mode, fresh, log.done[r.id], log.locks)));
  foes.replaceChildren(...FOES.map(r => row(r, log.foes[r.id] ? 'met' : '?', mode, fresh)));
}

/** Returns the LogBook (main.js ticks it) + open, show(), hide(), dot(button). `readSave`: the stored world; `blocked`: true once all data is being deleted; `mode()`: the world's. */
export function setupLog({ $, back, readSave, blocked, news, mode }) {
  const silent = new Proxy({}, { get: () => () => {} });
  const book = new LogBook({ readSave, blocked, news, load: save => new Game({ seed: save.seed, mode: save.mode, save, audio: silent }) });
  const panel = $('log'), sheet = panel.querySelector('.sheet'); let opener = null, dotted = false;
  book.open = false;
  book.hide = () => { if (!book.open) return; back.closed('log'); book.open = false; panel.classList.add('hidden'); if (opener && opener.isConnected) opener.focus(); else document.activeElement?.blur(); }; // in play no button keeps the focus: Enter is the Core Matrix there
  book.show = (by = null) => {
    if (book.open) return;
    book.fill(); book.open = true; opener = by; back.opened('log', book.hide);
    const fresh = book.tellAll();
    $('log-rings').textContent = LOG_WORDS; renderLog($('log-head'), $('log-body'), $('log-foes'), book.log, mode(), fresh);
    if (sheet.querySelector('.log-pic')) loadSheet(() => { for (const p of sheet.querySelectorAll('.log-pic')) paintFind(p, p.parentNode.dataset.log); });
    panel.classList.remove('hidden'); sheet.scrollTop = 0; $('log-close').focus();
    const first = fresh.length && sheet.querySelector(`[data-log="${fresh[0]}"]`), bar = sheet.querySelector('header');
    if (first) for (let k = 0; k < 2; k++) sheet.scrollTop += first.getBoundingClientRect().top - bar.getBoundingClientRect().bottom - 4; // right under the header; twice, as it moves up a little before it sticks
  };
  /** Once a played frame: a dot on ▤ while a kind or a creature is met but its words were never shown (its card had to wait; a creature has none). */
  book.dot = b => { if (book.untold === dotted) return; dotted = !dotted; b.classList.toggle('new', dotted); b.setAttribute('aria-label', dotted ? 'Log, something new' : 'Log'); };
  document.addEventListener('click', e => { const b = e.target.closest('[data-open="log"]'); if (b) book.show(b); });
  $('log-close').addEventListener('click', book.hide);
  panel.addEventListener('click', e => { if (e.target === panel) book.hide(); });
  return book;
}
