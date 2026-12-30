// S-24 (D-090) the ending as the player sees it, out of main.js (Build 440): the relight sequence's frame, any key or tap skipping it,
// and the summary card (#ending), a back.js layer. The sequence itself and the numbers: ending.js.
import { tickEnding, endingSummary, fmtTime } from './ending.js';
import { ledgerRows } from './ledger.js';
import { codeRow, copyCode } from './worldcode.js';

/** `game()` the live world; `playing()` false on the title; `before()` closes what lies open; `cycle(button, close)` starts a New Cycle. */
export function setupEnding({ $, back, input, game, playing, before, cycle }) {
  let open = false, skip = false;
  const row = (k, v) => `<dt>${k}</dt><dd>${v}</dd>`;
  function show() {
    const g = game(), e = endingSummary(g);
    $('ending-stats').innerHTML = row('Time to light them all', e.time) + ledgerRows(g, row) + codeRow(g.records.cycles && g.records.cycles[g.cycle], g.records.cycles, g.cycle) + row('Cells mined', e.mined) +
      row('Spires relit in Drift', e.drift) + row('Spires relit in Surge', e.surge) + (e.restored ? row('Spires restored', e.restored) : '') +
      row('Glitches cleared', e.glitches) + (e.bosses !== null ? row('Bosses', `${e.bosses} / ${e.bossN}`) : '') + row('Feats', `${e.feats} / ${e.featN}`) + (e.cycle >= 1 && Number.isFinite(e.best) ? row(`Best of ${e.cycle + 1} cycles`, fmtTime(e.best)) : '');
    before(); open = true; back.opened('ending', hide); $('hint').classList.add('hidden'); $('ending').classList.remove('hidden'); $('ending-continue').focus(); // B-054: no hint under the card (B-008)
  }
  function hide() { back.closed('ending'); open = false; $('ending').classList.add('hidden'); input.pressed.clear(); }
  $('ending-continue').addEventListener('click', hide);
  $('ending-cycle').addEventListener('click', () => cycle($('ending-cycle'), hide));
  $('ending-open').addEventListener('click', show);
  $('ending-stats').addEventListener('click', ev => { const b = ev.target.closest('.code-copy'); if (b) copyCode(b, b.previousSibling); }); // S-108a
  // Any key or tap skips the sequence (and does nothing else: the press is swallowed).
  for (const ev of ['keydown', 'pointerdown']) addEventListener(ev, e => {
    if (game() && game().endSeq && playing()) { skip = true; if (ev === 'keydown') e.preventDefault(); } // B-056: no focused button fires
    else if (ev === 'keydown' && open && e.repeat) e.preventDefault(); // B-055: a held skip key doesn't click Continue
  }, true);
  return {
    get open() { return open; },
    /** Once a frame while the sequence runs in play: keys and taps during it only skip it. */
    tick(dt) {
      if (tickEnding(game(), dt, skip)) show();
      if (game().endSeq || skip) input.pressed.clear();
      skip = false;
    },
  };
}
