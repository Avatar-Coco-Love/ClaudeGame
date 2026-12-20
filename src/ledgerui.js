// S-101c the Cycles sheet (M30, D-377): the title's cycle line (cycle ≥ 1) opens a back.js layer listing every finished
// cycle, newest first, one row each: "Cycle n", the leaning's map glyph and name (or Plain), the time, and both Spire
// counts ("Drift n · Surge n", neither ranked: pillar 2; S-105c: "· ✓ Hallmark" when hallmarked; S-108a: "World code …" when it has a seed; S-109a: "· run k of n · best" for a code played 2+ times). The list scrolls inside the sheet. No delete, no share.
// S-109b: the code is the Ending's copy button; on an ended save each coded row adds "Play again" (New Cycle, field filled).
// Text only via textContent; the ledger is read cleaned (cleanCycles, B-057).
import { LEANINGS } from './config-2.js';
import { validLean } from './lean.js';
import { cleanCycles } from './ledger.js';
import { fmtTime } from './ending.js';
import { glyph } from './maplegend.js';
import { back } from './back.js';
import { codeSeed, encode, worldRuns, copyCode } from './worldcode.js';

const count = n => (Number.isInteger(n) && n >= 0 ? n : 0);

/** The sheet's rows from a save's `records`: [{ cycle, lean, time, drift, surge, hall?, seed? }], newest cycle first. */
export function ledgerList(records) {
  const c = cleanCycles(records && records.cycles) || {};
  return Object.entries(c).filter(([k]) => /^\d+$/.test(k)).map(([k, e]) => ({ cycle: Number(k), lean: validLean(e.lean), time: e.time,
    drift: count(e.drift), surge: count(e.surge), ...(e.hall ? { hall: true } : {}), ...(Number(k) >= 1 && codeSeed(e.seed) ? { seed: e.seed } : {}) })).sort((a, b) => b.cycle - a.cycle);
}

/** `onPlay(code)` (S-109b): a row's "Play again" (only on an ended save, when the title offers New Cycle); the sheet closes first. */
export function setupLedger(read, onPlay) {
  const $ = id => document.getElementById(id);
  const panel = $('cycles'), body = $('cycles-body'), line = $('cycle-line');
  let open = false;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  function fill() {
    const save = read(), rows = ledgerList(save && save.records), all = cleanCycles(save && save.records && save.records.cycles) || {};
    body.textContent = '';
    if (!rows.length) { body.appendChild(el('li', 'cy-none', 'No cycle finished yet.')) /* B-157: a list's only children are <li> */; return; }
    for (const r of rows) {
      const li = el('li', 'cy-row'), L = r.lean ? LEANINGS[r.lean] : null, lean = el('span', 'cy-lean');
      li.dataset.cycle = r.cycle;
      if (L) lean.append(glyph(L.family));
      lean.append(el('span', null, L ? L.name : 'Plain'));
      li.append(el('span', 'cy-n', 'Cycle ' + r.cycle), lean, el('span', 'cy-time', fmtTime(r.time)), el('span', 'cy-spires', `Drift ${r.drift} · Surge ${r.surge}`));
      if (r.hall) li.lastChild.append(el('span', 'cy-hall', ' · ✓ Hallmark')); // S-105c: that world was hallmarked
      if (r.seed !== undefined) { // S-108a: that world again; S-109a: " · run k of n", and "· best" on that code's best run
        const w = worldRuns(all, r.seed, r.lean);
        const code = encode(r.seed, r.lean), c = el('span', 'cy-code'), copy = el('button', 'code-copy', code); // S-109b: the code copies, as on the Ending
        copy.type = 'button'; copy.setAttribute('aria-label', 'Copy world code ' + code);
        c.append(el('span', 'code-label', 'World code'), ' ', copy, w.runs >= 2 ? ` · run ${w.list.indexOf(r.cycle) + 1} of ${w.runs}` + (w.bestCycle === r.cycle ? ' · best' : '') : '');
        li.append(c);
        if (onPlay && save && save.ended && (w.bestCycle === null ? w.list[w.list.length - 1] : w.bestCycle) === r.cycle) { const p = el('button', 'secondary cy-again', 'Play again'); p.type = 'button'; p.dataset.code = code; li.append(p); } // S-109b: only when New Cycle is offered; S-110b: one per world, on its best run (no timed run: its latest)
      }
      body.appendChild(li);
    }
  }
  function show() {
    if (open) return;
    open = true; back.opened('cycles', hide);
    fill(); panel.classList.remove('hidden'); panel.querySelector('.sheet').scrollTop = 0; $('cycles-close').focus();
  }
  function hide() {
    if (!open) return;
    back.closed('cycles'); open = false; panel.classList.add('hidden');
    if (!line.classList.contains('hidden')) line.focus();
  }
  line.addEventListener('click', show);
  $('cycles-close').addEventListener('click', hide);
  panel.addEventListener('click', e => { if (e.target === panel) hide(); });
  body.addEventListener('click', e => { // S-109b
    const b = e.target.closest('.code-copy'); if (b) { copyCode(b, b.previousSibling.previousSibling); return; }
    const p = e.target.closest('.cy-again'); if (p && onPlay) { const code = p.dataset.code; hide(); onPlay(code); }
  });
  return { get open() { return open; }, hide };
}
