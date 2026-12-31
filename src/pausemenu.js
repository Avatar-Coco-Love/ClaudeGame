// S-114a (D-473): the pause menu. ≡ (S-132, D-548) or Esc in play, nothing else open, opens it; Esc / back / Resume closes it; the world holds
// still while it is open (main.js, as under the map). Settings and Guide open over it and close back to it; "Quit to
// title" saves, then shows the title. It is one layer of back.js. Opening it saves too, before "Your world is saved" is read: many
// close the app from here. Back in play still goes to the title, so back, back leaves the app.
const DOUBLE_TAP_MS = 400; // the second tap of a double tap on ≡ lands on the menu, where ≡ was (Resume, at 568 × 320): it does nothing
export function setupPause({ $, back, toTitle, save, saved }) {
  const el = $('pause');
  let open = false, since = 0;
  const hide = () => { if (!open) return; open = false; el.classList.add('hidden'); back.closed('pause'); };
  $('pause-resume').addEventListener('click', hide);
  $('pause-settings').addEventListener('click', () => $('settings-btn').click());
  $('pause-guide').addEventListener('click', () => $('guide-btn').click());
  $('pause-title').addEventListener('click', () => { hide(); toTitle(); });
  el.addEventListener('click', e => {
    const b = $('menu-btn').getBoundingClientRect(), there = e.clientX >= b.left && e.clientX <= b.right && e.clientY >= b.top && e.clientY <= b.bottom;
    if (there && performance.now() - since < DOUBLE_TAP_MS) e.stopPropagation();
  }, true);
  el.addEventListener('click', e => { if (e.target === el) hide(); });
  return {
    get open() { return open; },
    show() {
      save(); if (back.top() !== 'play') return; // B-209: the slot was taken by another tab, so the save led to the title
      open = true; since = performance.now(); $('pause-saved').classList.toggle('hidden', !saved()); el.classList.remove('hidden'); back.opened('pause', hide); $('pause-resume').focus();
    },
    hide,
  };
}
