// S-104b the tutorial's finish card (D-407): the ending card's look, small. Shown on the frame lesson 6 ends; New World
// runs the title's own New World (its confirm when a save exists: a cancel keeps the card), Title is ≡. Back / Esc
// dismisses it in the arena (the hint then reads "Done · ≡ → Title to leave"). main.js holds the world still while open.
export function setupTutCard({ $, back, toTitle, isTut }) {
  const el = $('tut-done');
  let open = false;
  const hide = () => { open = false; el.classList.add('hidden'); back.closed('tut-done'); };
  $('tut-done-new').addEventListener('click', () => { $('new-world').click(); if (!isTut()) hide(); });
  $('tut-done-title').addEventListener('click', () => { hide(); toTitle(); });
  return {
    get open() { return open; },
    show() { open = true; el.classList.remove('hidden'); back.opened('tut-done', hide); $('tut-done-new').focus(); },
    hide,
  };
}
