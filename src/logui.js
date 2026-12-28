// S-115a the Log sheet (#log, rows from log.js): a back.js layer opened by any `[data-open="log"]` button: the pause menu, the
// Guide's Log card and the Nexus tab's Feats heading. It closes back to where it was opened. Text via textContent only.
import { LOG, LogBook, logState, logCounts } from './log.js';
import { Game } from './game.js';
import { RINGS } from './config.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

/** D-520: the words the rows use, said once above them. */
export const LOG_WORDS = `Rings, from the Nexus out: ${RINGS.map(r => r.name).join(', ')}. Arc and Pulse are beam modes from Research.`;

export function renderLog(head, list, log) {
  const n = logCounts(log);
  head.textContent = `Met ${n.met} · Done ${n.done} of ${n.of}`;
  list.replaceChildren(...LOG.map(r => {
    const st = logState(log, r.id), li = el('li', 'log-row ' + (st === '?' ? 'unmet' : st)), g = el('span', 'g-glyph', r.glyph), main = el('div', 'g-main');
    li.dataset.log = r.id; g.setAttribute('aria-hidden', 'true'); if (st !== '?') g.style.color = r.hue;
    const top = el('div', 'log-top'); top.append(el('b', null, st === '?' ? '?' : r.name));
    if (st !== '?') top.append(el('span', 'log-ring', r.ring));
    if (st === 'done') { const m = el('span', 'log-mark', `✓ ${log.done[r.id]}`); m.setAttribute('aria-label', `Done ${log.done[r.id]} times`); top.append(m); }
    main.append(top, el('small', null, st === '?' ? `Not met yet · ${r.ring}` : r.line)); li.append(g, main);
    return li;
  }));
}

/** Returns the LogBook (main.js ticks it). `readSave`: the stored world; `blocked`: true once all data is being deleted. */
export function setupLog({ $, back, readSave, blocked, news }) {
  const silent = new Proxy({}, { get: () => () => {} });
  const book = new LogBook({ readSave, blocked, news, load: save => new Game({ seed: save.seed, mode: save.mode, save, audio: silent }) });
  const panel = $('log'); let open = false, opener = null;
  const hide = () => { if (!open) return; back.closed('log'); open = false; panel.classList.add('hidden'); if (opener && opener.isConnected) opener.focus(); };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-open="log"]'); if (!b || open) return;
    book.fill(); open = true; opener = b; back.opened('log', hide);
    $('log-rings').textContent = LOG_WORDS; renderLog($('log-head'), $('log-body'), book.log);
    panel.classList.remove('hidden'); panel.querySelector('.sheet').scrollTop = 0; $('log-close').focus();
  });
  $('log-close').addEventListener('click', hide);
  panel.addEventListener('click', e => { if (e.target === panel) hide(); });
  return book;
}
