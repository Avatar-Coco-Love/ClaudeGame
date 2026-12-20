// S-110a the world link (M39, D-453): a page address `?w=XXXX-XXXX` opens that world. On load the address drops `w`
// (history.replaceState: a reload never repeats it; `?dev` kept). An ended save: the New Cycle card opens with the field
// filled (as S-109b's "Play again"). Otherwise (mid-cycle, cycle 0, no save) the code waits in settings (`linkCode`, never
// the save; Q-081: no New World from a link) and the title says so under the cycle line, with Forget; the next New Cycle
// fills its field from it and Begin clears it. A bad code: one title line until the next load, nothing kept.
import { linkCode, dropLink } from './worldcode.js';

/** `openCycle(save, code)` opens the New Cycle card with `code` in its field. Returns { show(save), start(save), code(), clear() }. */
export function setupWorldLink({ $, settings, setSetting, openCycle }) {
  const got = linkCode(location.search);
  let bad = got === 'bad';
  if (got !== null) {
    try { history.replaceState(history.state, '', location.pathname + dropLink(location.search) + location.hash); } catch { /* no history API */ }
  }
  if (got && !bad) setSetting('linkCode', got);
  const line = $('link-line'), text = line.querySelector('span'), forget = $('link-forget');
  let last = null;
  forget.addEventListener('click', () => { setSetting('linkCode', ''); show(last); });
  /** The title's line: the waiting world (with Forget), the bad-link note, or hidden. */
  function show(save) {
    last = save;
    const code = settings.linkCode, played = save && Number.isInteger(save.cycle) && save.cycle >= 1;
    const t = bad ? "That link's world code isn't valid" : !code ? ''
      : save && save.ended ? `World ${code} waits: New Cycle begins it`
      : `World ${code} waits: finish ${played ? 'this world' : 'your first world'} to begin it`;
    line.classList.toggle('hidden', !t); text.textContent = t;
    forget.classList.toggle('hidden', bad || !code);
  }
  return {
    show,
    /** After the first title: an ended save opens New Cycle with the linked code at once. */
    start(save) { if (got && !bad && save && save.ended) openCycle(save, got); },
    code: () => settings.linkCode || undefined,
    clear() { if (settings.linkCode) setSetting('linkCode', ''); },
  };
}
