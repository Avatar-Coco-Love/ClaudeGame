// S-108a the World code (M37, D-446 / D-448): a New Cycle's world (seed + leaning) as 8 characters, Crockford base 32,
// shown "XXXX-XXXX". 40 bits: 31 seed bits, 3 lean bits (0 Plain, 1…5 LEAN_KEYS order), a 6-bit check. The check is a
// weighted sum mod 61 of the data's 5-bit groups (D-448: it catches every one-character change, a hash only 63 / 64).
// decode ignores case, spaces and dashes, reads I / L as 1 and O as 0; null on a bad length, character, check or lean.
// No DOM at import: codeRow / copyCode serve the Ending card (main.js); the Cycles sheet (ledgerui.js) shows encode().
// S-109a (M38, D-450): worldRuns finds every Ledger run of one world (seed + leaning), for "This world" on the Ending and
// "run k of n · best" on the Cycles sheet. No save change: the rows already keep seed and lean.
import { LEAN_KEYS, validLean } from './lean.js';
import { fmtTime } from './ending.js';

const ABC = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', P = 61;
const SEED_MAX = 2 ** 31;
/** A seed a code can hold: an integer 0 ≤ s < 2^31 (every seed main.js draws). */
export const codeSeed = s => Number.isInteger(s) && s >= 0 && s < SEED_MAX;

// data = seed · 8 + lean (34 bits). Groups: the top 30 bits as six 5-bit groups (chars 0–5), then the low 4 bits (char 6's top).
function check(data) {
  let sum = 7 * (data % 16), top = Math.floor(data / 16);
  for (let i = 5; i >= 0; i--) { sum += (i + 1) * (top % 32); top = Math.floor(top / 32); }
  return sum % P;
}

/** "XXXX-XXXX" for `seed` and `lean` (a LEANINGS key or null = Plain); null when the seed can't be coded. */
export function encode(seed, lean) {
  if (!codeSeed(seed)) return null;
  const L = validLean(lean), data = seed * 8 + (L ? LEAN_KEYS.indexOf(L) + 1 : 0);
  let v = data * 64 + check(data), out = '';
  for (let i = 0; i < 8; i++) { out = ABC[v % 32] + out; v = Math.floor(v / 32); }
  return out.slice(0, 4) + '-' + out.slice(4);
}

/** `{ seed, lean }` (lean null = Plain) from typed text, or null when it doesn't read. */
export function decode(text) {
  if (typeof text !== 'string') return null;
  const s = text.toUpperCase().replace(/[\s-]/g, '').replace(/[IL]/g, '1').replace(/O/g, '0');
  if (s.length !== 8) return null;
  let v = 0;
  for (const ch of s) { const d = ABC.indexOf(ch); if (d < 0) return null; v = v * 32 + d; }
  const data = Math.floor(v / 64), lean = data % 8;
  if (v % 64 !== check(data) || lean > LEAN_KEYS.length) return null;
  return { seed: Math.floor(data / 8), lean: lean ? LEAN_KEYS[lean - 1] : null };
}

/** S-110a (M39, D-453): the World code in a page address's `?w=` (`search` as location.search gives it): "XXXX-XXXX" when it
 *  reads (via decode, so case / spaces / no dash work), 'bad' when it doesn't, null without a `w`. Other params are ignored. Pure. */
export function linkCode(search) {
  const w = typeof search === 'string' ? new URLSearchParams(search).get('w') : null;
  if (w === null) return null;
  const d = decode(w);
  return d ? encode(d.seed, d.lean) : 'bad';
}

/** S-110a: `search` without its `w` params, every other part kept as written (`?dev` stays `?dev`); '' when nothing is left. */
export function dropLink(search) {
  const rest = String(search || '').replace(/^\?/, '').split('&').filter(p => p && !/^w(=|$)/.test(p));
  return rest.length ? '?' + rest.join('&') : '';
}

/** S-109a: the Ledger runs of one world: `{ runs, best, bestCycle, list }` from `cycles` (records.cycles) rows of cycle ≥ 1
 *  with this `seed` and leaning (a row without a seed never matches); `list` is their cycle numbers, oldest first; best is
 *  the shortest time (a tie keeps the earlier cycle); best / bestCycle null with no run. Pure. */
export function worldRuns(cycles, seed, lean) {
  const L = validLean(lean), list = [];
  let best = null, bestCycle = null;
  if (codeSeed(seed) && cycles && typeof cycles === 'object') {
    const ks = Object.keys(cycles).filter(k => /^\d+$/.test(k) && Number(k) >= 1).map(Number).sort((a, b) => a - b);
    for (const k of ks) {
      const e = cycles[k];
      if (!e || e.seed !== seed || validLean(e.lean) !== L) continue;
      list.push(k);
      if (Number.isFinite(e.time) && (best === null || e.time < best)) { best = e.time; bestCycle = k; }
    }
  }
  return { runs: list.length, best, bestCycle, list };
}

/** S-109a: "This world" for the finished cycle when its code has 2+ runs: "run k · best 13m 20s", or "run k · new best"
 *  when this run is the best; '' for a first run (the card is unchanged for a first play). */
export function worldRow(cycles, cycle) {
  const e = cycles && cycles[cycle];
  if (!e || !codeSeed(e.seed)) return '';
  const w = worldRuns(cycles, e.seed, e.lean), k = w.list.indexOf(cycle) + 1;
  if (w.runs < 2 || k < 1) return '';
  return `<dd class="end-code end-world"><span class="code-label">This world</span><span>run ${k} · ${w.bestCycle === cycle ? 'new best' : 'best ' + fmtTime(w.best)}</span></dd>`;
}

/** The Ending card's line for the finished cycle's Ledger entry (its `seed`, S-108a): one full-width <dd> (the value column
 *  stays as narrow as before), "World code" and the code itself as the Copy button (D-448: a separate "Copy" didn't fit
 *  320 px at Large text); '' without a seed. S-109a: given the Ledger (`cycles`, `cycle`), the "This world" row follows. */
export function codeRow(entry, cycles, cycle) {
  const code = entry && codeSeed(entry.seed) ? encode(entry.seed, entry.lean) : null;
  return code ? `<dd class="end-code"><span class="code-label">World code</span><button type="button" class="code-copy" aria-label="Copy world code ${code}">${code}</button></dd>` + worldRow(cycles, cycle) : '';
}

/** S-110b: the text a copied code carries: "Lumen Core world <code> <origin + path>?w=<code>" (the page's own address, so a
 *  local test copies its own; S-110a's `linkCode` opens it). `loc` is a Location-like { origin, pathname }. Pure. */
export function shareText(code, loc) {
  return `Lumen Core world ${code} ${loc.origin}${loc.pathname}?w=${code}`;
}

/** Copy the button's code, as S-110b's share text, to the clipboard (its label reads "Copied" a moment); without one, or on
 *  a refusal, select the code. B-172 (audit 374): a second tap restarts the moment (one timer), so an earlier tap's timer can't cut it short. */
const copiedT = new WeakMap(); // B-174 (audit 384): one timer per label, so a second row's tap can't strand the first "Copied"
export function copyCode(btn, label) {
  const done = () => { label.textContent = 'Copied'; clearTimeout(copiedT.get(label)); copiedT.set(label, setTimeout(() => { label.textContent = 'World code'; }, 1500)); };
  const pick = () => { const r = document.createRange(); r.selectNodeContents(btn); const s = getSelection(); s.removeAllRanges(); s.addRange(r); };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(shareText(btn.textContent, location)).then(done, pick);
  else pick();
}
