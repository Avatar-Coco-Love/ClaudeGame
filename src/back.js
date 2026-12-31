// S-96c2 (D-339): Android back and Esc share one stack of open layers. A layer that opens calls opened(id, close);
// one that closes (✕, a tap outside, Esc, the game) calls closed(id). Each open layer owns one history entry, so the
// phone's back (popstate) closes the top layer; 'play' is the bottom entry in a world, and back there saves and goes to the title.
// On the title with nothing open there is no entry of ours, so back leaves the page (the Android app closes).
// History moves are batched per task: the net count is pushed, or gone back over in one history.go(), and nothing
// moves again until that go's popstate lands, so 50 open / close cycles never grow history.length.
// B-147 (D-340, D-343): each entry carries its depth d; a page that loads on one of ours (a reload, or Android
// restoring a killed app) goes back d in one history.go(-d), so no stale entry costs an extra back press.
const stack = []; // { id, close }
let delta = 0, depth = 0, waiting = false, queued = false, busy = () => false;
const hasHistory = typeof history !== 'undefined' && typeof addEventListener === 'function';

function flush() {
  queued = false;
  if (waiting || !delta || !hasHistory) { if (!hasHistory) delta = 0; return; }
  if (delta > 0) { for (; delta > 0; delta--) history.pushState({ lumen: true, d: ++depth }, ''); return; }
  waiting = true; const n = delta; delta = 0; depth = Math.max(0, depth + n); history.go(n);
}
function schedule() { if (!queued) { queued = true; queueMicrotask(flush); } }

export const back = {
  /** Input that must see Esc first (Settings' "press a key" capture; a first-find card not yet to be closed). */
  setBusy(fn) { busy = fn; },
  opened(id, close) {
    if (stack.some(e => e.id === id)) return;
    stack.push({ id, close }); delta++; schedule();
  },
  /** Closing `id` also closes every layer above it (their own closed() calls are then no-ops). */
  closed(id) {
    const i = stack.findIndex(e => e.id === id);
    if (i < 0) return;
    const gone = stack.splice(i); delta -= gone.length; schedule();
    for (const e of gone.slice(1).reverse()) e.close();
  },
  top: () => (stack.length ? stack[stack.length - 1].id : null),
  ids: () => stack.map(e => e.id),
};

if (hasHistory) {
  const s = history.state;
  if (s && s.lumen) { waiting = true; history.go(-(s.d > 0 ? s.d : 1)); } // B-147: drop the old page's entries
  addEventListener('popstate', ev => {
    depth = ev.state && ev.state.lumen ? ev.state.d || 0 : 0; // where history really is (a phone back moved it too)
    if (waiting) { waiting = false; flush(); return; } // our own go(): history caught up
    const e = stack.pop(); // the phone's back: the top layer closes (its closed() finds nothing left to pop)
    if (e) e.close();
  });
  // Capture, before input.js: Esc closes the top layer, never 'play' (the game keeps Esc there).
  addEventListener('keydown', e => {
    if (e.key !== 'Escape' || e.repeat || busy(e)) return; // B-210: one press, one layer; a held Esc closed them all
    const top = stack[stack.length - 1];
    if (!top || top.id === 'play') return;
    e.preventDefault(); e.stopImmediatePropagation();
    back.closed(top.id); top.close();
  }, true);
}
