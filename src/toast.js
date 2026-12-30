// The HUD toast slot (moved out of `main.js` word for word at Audit 294, D-359, to keep it under 600 lines).
// C3 (audit 49): one toast slot, but nothing is lost. A toast shows for at least TOAST_MIN unless the new one answers a key
// or tap (`now`); a milestone (`keep`) holds its whole time. Anything arriving meanwhile waits in a short queue.
// T2 (audit 54): a `now` answer shows at once even over a milestone, which goes back to the queue's front for its rest (≥ 1.5 s).
export const KEEP = 'keep', NOW = 'now';
const TOAST_MIN = 0.8, toastQ = [];
let toastTimer = 0, toastShown = 0, toastKeep = false;
const el = () => document.getElementById('toast');
/** The words, in the HUD and in the Nexus sheet's own line (D-540: a sheet over play hides the HUD's); null: gone. */
function put(msg) { for (const e of [el(), document.getElementById('sheet-toast')]) { if (msg !== null) e.textContent = msg; e.classList.toggle('show', msg !== null); } }
export function toast(msg, ms = 2600, tier = '') {
  const keep = tier === KEEP;
  if (!msg) return;
  const t = el();
  if (toastTimer > 0 && t.textContent === msg) { toastTimer = Math.max(toastTimer, ms / 1000); return; }
  if (toastTimer > 0 && toastKeep && tier === NOW) {
    toastQ.unshift({ msg: t.textContent, ms: Math.max(1500, toastTimer * 1000), tier: KEEP });
    if (toastQ.length > 3) toastQ.pop();
  } else if (toastTimer > 0 && (toastKeep || (toastShown < TOAST_MIN && tier !== NOW))) {
    if (!toastQ.some(q => q.msg === msg) && toastQ.length < 3) toastQ.push({ msg, ms, tier });
    return;
  }
  put(msg);
  toastTimer = ms / 1000; toastShown = 0; toastKeep = keep;
}
export function tickToast(dt) {
  if (toastTimer <= 0) return;
  toastTimer -= dt; toastShown += dt;
  if (toastTimer > 0) return;
  const next = toastQ.shift();
  if (next) toast(next.msg, next.ms, next.tier); else put(null);
}
/** A toast is on the screen now. */
export const toastUp = () => toastTimer > 0;
/** A world's toasts never carry into the next. */
export function clearToasts() { toastQ.length = 0; toastTimer = 0; put(null); }
