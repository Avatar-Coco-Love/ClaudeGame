// S-100a Leanings (M29, D-371): the New Cycle chooser. The old confirm's text, then the two leanings the next world's
// seed offers ("Knotted — twice the knots") and "Plain". A back.js layer: Esc, the phone's back, ✕ or a tap outside
// cancel (the old world untouched, as a dismissed confirm left it); a pick closes the layer, then calls `onPick(key|null)`.
import { LEANINGS, LEAN_BLURB } from './config-2.js';
import { leanOffer } from './lean.js';
import { back } from './back.js';
import { glyph } from './maplegend.js';

export function setupLean({ $ }) {
  const root = $('lean'), btns = $('lean-btns');
  let open = false, from = null;
  function hide() { if (!open) return; back.closed('lean'); open = false; root.classList.add('hidden'); }
  function cancel() { hide(); if (from) from.focus(); }
  $('lean-close').addEventListener('click', cancel);
  root.addEventListener('click', e => { if (e.target === root) cancel(); });
  /** Opens the chooser for the world `seed` will make; `opener` gets the focus back on a cancel. */
  return function chooseLean(seed, text, opener, onPick) {
    $('lean-lead').textContent = text; btns.textContent = '';
    for (const key of [...leanOffer(seed), null]) {
      const b = document.createElement('button'), L = key && LEANINGS[key], sub = document.createElement('small');
      b.className = key ? 'big' : 'big secondary'; b.dataset.lean = key || 'plain';
      if (L) { const gl = glyph(L.family); gl.classList.add('lean-glyph'); b.append(gl); } // S-100b: the family's map mark
      b.append(L ? `${L.name} — ${LEAN_BLURB[L.family]}` : 'Plain');
      sub.textContent = L ? 'This world only' : 'Every site kind as usual';
      b.append(sub);
      b.addEventListener('click', () => { hide(); onPick(key); });
      btns.append(b);
    }
    from = opener || null; open = true; back.opened('lean', cancel); root.classList.remove('hidden'); btns.firstChild.focus();
  };
}
