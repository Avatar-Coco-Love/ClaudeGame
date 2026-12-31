// S-104b the tutorial's finish card (D-407): the ending card's look, small. Shown on the frame lesson 6 ends; New World
// runs the title's own New World (which asks when its slot is taken: a cancel keeps the card; main.js hides it as a world starts), Title leaves the arena. Back / Esc
// dismisses it in the arena (the hint then reads "Done · ≡ → Quit to title to leave"). main.js holds the world still while open.
export function setupTutCard({ $, back, toTitle }) {
  const el = $('tut-done');
  let open = false;
  const hide = () => { open = false; el.classList.add('hidden'); back.closed('tut-done'); };
  $('tut-done-new').addEventListener('click', () => { $('new-world').click(); });
  $('tut-done-title').addEventListener('click', () => { hide(); toTitle(); });
  return {
    get open() { return open; },
    show() { open = true; el.classList.remove('hidden'); back.opened('tut-done', hide); $('tut-done-new').focus(); },
    hide,
  };
}

/** S-104d1 (B-163, D-413): in lesson 6, while still in Drift, the open Matrix brings its mode row into the sheet's view
 *  (it sat below the fold at 320 × 568 / 360 × 640) and pulses the Surge button. Any other time (a normal world, Surge
 *  on, the tutorial over) the pulse is cleared. Called from renderPanel, which runs before the sheet is shown: the
 *  scroll waits a frame so it measures the open sheet. */
export function tutorialMatrix(g) {
  const surge = document.querySelector('#matrix .mode-toggle button[data-mode="surge"]');
  const on = !!(g.tutorial && g.tutorial.step === 6 && g.mode === 'drift');
  surge.classList.toggle('tut-pulse', on);
  if (on) requestAnimationFrame(() => surge.scrollIntoView({ block: 'nearest' }));
}
