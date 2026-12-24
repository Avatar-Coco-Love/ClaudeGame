// S-114a (D-473): the pause menu. Esc in play (nothing else open) opens it, Esc / back / Resume closes it; the world holds
// still while it is open (main.js, as under the map). Settings and Guide open over it and close back to it; "Quit to
// title" is ≡ (saved, then the title). It is one layer of back.js, so the phone's back order stays as it was.
export function setupPause({ $, back, toTitle, isTut }) {
  const el = $('pause');
  let open = false;
  const hide = () => { if (!open) return; open = false; el.classList.add('hidden'); back.closed('pause'); };
  $('pause-resume').addEventListener('click', hide);
  $('pause-settings').addEventListener('click', () => $('settings-btn').click());
  $('pause-guide').addEventListener('click', () => $('guide-btn').click());
  $('pause-title').addEventListener('click', () => { hide(); toTitle(); });
  el.addEventListener('click', e => { if (e.target === el) hide(); });
  return {
    get open() { return open; },
    show() { open = true; $('pause-saved').classList.toggle('hidden', isTut()); el.classList.remove('hidden'); back.opened('pause', hide); $('pause-resume').focus(); },
    hide,
  };
}
