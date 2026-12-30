// F-5 The game's own question (D-530), in place of the browser's confirm(): one card (#askbox) for every "are you sure".
// `askBox({ title, text, buttons: [{ id, label, danger? }] }, onPick)`: the first button is the safe one and takes the focus;
// a button with id null, Esc, the phone's back and a tap outside all cancel (onPick is not called). Tab stays inside, a held
// key never answers, and a cancel gives the focus back. A back.js layer, so it closes before whatever it was opened over.
export function setupAskBox({ $, back }) {
  const root = $('askbox'), btns = $('askbox-btns');
  let open = false, from = null;
  function hide() { if (!open) return; open = false; back.closed('askbox'); root.classList.add('hidden'); }
  function cancel() { if (!open) return; hide(); if (from && from.isConnected) from.focus(); }
  root.addEventListener('click', e => { if (e.target === root) cancel(); });
  document.addEventListener('keydown', e => {
    if (!open) return;
    if (e.key !== 'Escape' && (e.repeat || e.key === 'Tab')) e.preventDefault(); // the key that opened it, still held
    if (e.key === 'Tab') {
      const all = [...btns.children], i = all.indexOf(document.activeElement);
      all[(i + (e.shiftKey ? (i < 0 ? 0 : -1) : 1) + all.length) % all.length].focus();
    }
    if (e.key !== 'Escape') e.stopPropagation(); // nothing under the card hears a key
  }, true);
  return function askBox({ title, text, buttons }, onPick) {
    $('askbox-title').textContent = title; $('askbox-text').textContent = text;
    btns.replaceChildren(...buttons.map(({ id, label, danger }) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'big' + (danger ? ' danger' : ' secondary'); b.textContent = label; b.dataset.pick = id || 'cancel';
      b.addEventListener('click', () => { if (id === null) cancel(); else { hide(); onPick(id); } }); return b;
    }));
    if (!open && !root.contains(document.activeElement)) from = document.activeElement; // a question asked again keeps the first one's
    open = true; back.opened('askbox', cancel); root.classList.remove('hidden'); root.querySelector('.sheet').scrollTop = 0; btns.firstChild.focus();
  };
}
