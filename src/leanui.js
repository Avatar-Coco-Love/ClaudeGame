// S-100a Leanings (M29, D-371): the New Cycle chooser. The old confirm's text, then the two leanings the next world's
// seed offers ("Knotted — twice the knots") and "Plain". A back.js layer: Esc, the phone's back, ✕ or a tap outside
// cancel (the old world untouched, as a dismissed confirm left it); a pick closes the layer, then calls `onPick(key|null)`.
// S-108b (M37, D-446 / D-449): "Have a world code?" opens a field in place of the leaning buttons (its own back layer 'leancode': Esc or the
// phone's back closes the field, not the card); a code that reads shows "Cycle n from XXXX-XXXX: <leaning>" and Begin
// calls `onPick(lean, seed)` with the code's world; one that doesn't says so inline and never starts.
// S-109b: the Ledger's "Play again" opens the card with the field already filled (chooseLean's `code`).
import { LEANINGS, LEAN_BLURB } from './config-2.js';
import { leanOffer } from './lean.js';
import { back } from './back.js';
import { glyph } from './maplegend.js';
import { leanBest, leanHalled } from './ledger.js';
import { fmtTime } from './ending.js';
import { decode, encode } from './worldcode.js';

export function setupLean({ $ }) {
  const root = $('lean'), btns = $('lean-btns');
  let open = false, from = null;
  function hide() { if (!open) return; open = false; back.closed('lean'); root.classList.add('hidden'); }
  function cancel() { hide(); if (from) from.focus(); }
  $('lean-close').addEventListener('click', cancel);
  root.addEventListener('click', e => { if (e.target === root) cancel(); });
  const codeBox = $('lean-code'), field = $('lean-code-in'), msg = $('lean-code-msg'), go = $('lean-code-go'), ask = $('lean-code-open');
  let pick = null, cycleN = 1;
  function closeField() { if (codeBox.classList.contains('hidden')) return; back.closed('leancode'); codeBox.classList.add('hidden'); btns.classList.remove('hidden'); ask.classList.remove('hidden'); if (open) ask.focus(); }
  /** The code typed so far: `{ seed, lean }` when it reads; the line under the field says what it is, or that it doesn't read. */
  function read(final) {
    const c = decode(field.value), len = field.value.replace(/[\s-]/g, '').length;
    msg.classList.toggle('bad', !c && (final || len >= 8));
    msg.textContent = c ? `Cycle ${cycleN} from ${encode(c.seed, c.lean)}: ${c.lean ? LEANINGS[c.lean].name : 'Plain'}`
      : final || len >= 8 ? 'That code doesn\u2019t read' : 'Eight characters, as on an Ending or the Ledger';
    return c;
  }
  /** S-109b: `code` given (the Ledger's "Play again"), the field opens filled and Begin takes the focus (no phone keyboard). */
  function openField(code) { ask.classList.add('hidden'); btns.classList.add('hidden'); codeBox.classList.remove('hidden'); field.value = code || ''; read(false); back.opened('leancode', closeField); (code ? go : field).focus(); }
  ask.addEventListener('click', () => openField(''));
  field.addEventListener('input', () => read(false));
  const begin = () => { const c = read(true); if (!c || !pick) return; const f = pick; hide(); f(c.lean, c.seed); };
  go.addEventListener('click', begin);
  field.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); begin(); } });
  /** Opens the chooser for the world `seed` will make; `opener` gets the focus back on a cancel. S-101b (D-381): each
   *  button's small line is the Ledger's: "Best <time>" for that leaning (or Plain) from `records`, else "Not finished yet".
   *  `next`: the cycle the pick begins (the code line names it, S-108b). `code` (S-109b): open with the field filled. */
  return function chooseLean(seed, text, opener, onPick, records, next, code) {
    pick = onPick; cycleN = next || 1; codeBox.classList.add('hidden'); btns.classList.remove('hidden'); ask.classList.remove('hidden');
    $('lean-lead').textContent = text; btns.textContent = '';
    for (const key of [...leanOffer(seed), null]) {
      const b = document.createElement('button'), L = key && LEANINGS[key], sub = document.createElement('small');
      b.className = key ? 'big' : 'big secondary'; b.dataset.lean = key || 'plain';
      if (L) { const gl = glyph(L.family); gl.classList.add('lean-glyph'); b.append(gl); } // S-100b: the family's map mark
      b.append(L ? L.name : 'Plain');
      if (leanHalled(records, key)) { const m = document.createElement('span'); m.className = 'lean-hall'; m.textContent = ' ✓'; m.title = 'Hallmarked'; b.append(m); } // S-105c
      if (L) b.append(` — ${LEAN_BLURB[L.family]}`);
      const best = leanBest(records, key); sub.textContent = best !== null ? `Best ${fmtTime(best)}` : 'Not finished yet';
      b.append(sub);
      b.addEventListener('click', () => { hide(); onPick(key); });
      btns.append(b);
    }
    from = opener || null; open = true; back.opened('lean', cancel); root.classList.remove('hidden'); btns.firstChild.focus();
    if (code) openField(code);
  };
}
