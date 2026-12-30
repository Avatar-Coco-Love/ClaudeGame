// S-123 (F-8, D-531) the first-find card (#find): the first time a kind is met, its picture, what it is and what to do. hail.js says when;
// main.js holds the world still while `open` is true, in both modes, as under the pause menu. A back.js layer.
// It can't be closed by accident: nothing counts for the first CARD_ARM_S, a press begun before that doesn't, a held key never does,
// and a tap outside does nothing. Then: Got it, Enter, Space, Esc or the phone's back.
import { CARD_ARM_S } from './config-2.js';
import { LOG } from './log.js';
import { findText, SHEET, SHEET_COLS, SHEET_ROWS, TILES } from './finds.js';

let img = null, loaded = false; const waiting = [];
/** The picture sheet, asked for once (as a world starts, or as the Log opens), so it is there offline (sw.js keeps it). `then` runs once it is there. */
export function loadSheet(then) {
  if (loaded) { then(); return; }
  waiting.push(then); if (img) return;
  img = new Image(); img.onload = () => { loaded = true; waiting.splice(0).forEach(f => f()); }; img.onerror = () => { img = null; waiting.length = 0; }; img.src = SHEET;
}

/** Puts a kind's picture into `el`: its tile once the sheet is loaded, else (and for the weather) its glyph. */
export function paintFind(el, id) {
  const k = loaded ? TILES.indexOf(id) : -1, r = LOG.find(q => q.id === id);
  el.textContent = k < 0 ? r.glyph : ''; el.style.color = r.hue;
  el.style.backgroundImage = k < 0 ? '' : `url("${SHEET}")`;
  el.style.backgroundSize = `${SHEET_COLS * 100}% ${SHEET_ROWS * 100}%`;
  el.style.backgroundPosition = k < 0 ? '' : `${k % SHEET_COLS / (SHEET_COLS - 1) * 100}% ${Math.floor(k / SHEET_COLS) / Math.max(1, SHEET_ROWS - 1) * 100}%`;
}

export function setupFindCard({ $, back }) {
  const root = $('find'), ok = $('find-ok');
  let open = false, since = 0, early = false, then = null, id = '';
  const armed = () => performance.now() - since >= CARD_ARM_S * 1000;
  function hide() { if (!open) return; open = false; root.classList.add('hidden'); back.closed('find'); const f = then; then = null; if (f) f(); }
  /** From back.js: the phone's back (its history entry is gone already, so an early one is put back) or a layer under it closing. */
  function backed() { if (open && !armed() && back.ids().includes('play')) back.opened('find', backed); else hide(); }
  root.addEventListener('pointerdown', () => { early = !armed(); });
  ok.addEventListener('click', () => { if (!early && armed()) hide(); early = false; });
  document.addEventListener('keydown', e => { // before input.js: nothing under the card hears a key (one let go is still heard)
    if (!open) return;
    e.stopPropagation(); if (e.ctrlKey || e.metaKey || /^F\d/.test(e.key)) return; // reload, zoom and the like stay the browser's
    e.preventDefault();
    if (!e.repeat && armed() && (e.code === 'Enter' || e.code === 'NumpadEnter' || e.code === 'Space')) hide();
  }, true);
  document.addEventListener('keyup', e => { if (open) e.preventDefault(); }, true); // Space let go on the focused button is no click
  return {
    get open() { return open; },
    /** back.js asks before it lets Esc close the top layer: not yet, or a key still held. */
    deaf: e => open && (e.repeat || !armed()),
    load() { loadSheet(() => { if (open) paintFind($('find-pic'), id); }); },
    show(kind, mode, left, done) {
      const r = LOG.find(q => q.id === kind), t = findText(kind, mode, left);
      id = kind; then = done; early = false; since = performance.now(); open = true;
      paintFind($('find-pic'), id); root.style.setProperty('--find', r.hue);
      $('find-name').textContent = r.name; $('find-is').textContent = t.is; $('find-act').textContent = t.act;
      root.dataset.find = id; root.classList.remove('hidden'); root.querySelector('.sheet').scrollTop = 0; back.opened('find', backed); ok.focus({ preventScroll: true });
    },
  };
}
