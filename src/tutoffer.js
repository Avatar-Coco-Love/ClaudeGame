// S-104c the tutorial's first-run offer (D-407, D-412): the first New World tap with no save and `settings.tutorialAsked`
// unset shows a small card "New here? A 3-minute tutorial first?" Tutorial / Skip. Skip starts the world as before (back /
// Esc = Skip). Either answer, or any tutorial run from the title, sets `tutorialAsked` (Settings, never the save), so it
// is asked once; the title's Tutorial button stays for any later run.
export function setupTutOffer({ $, back, settings, setSetting }) {
  const el = $('tut-offer');
  let open = false;
  const asked = () => { if (!settings.tutorialAsked) setSetting('tutorialAsked', true); };
  const hide = () => { open = false; el.classList.add('hidden'); back.closed('tut-offer'); asked(); };
  const skip = () => { hide(); $('new-world').click(); }; // asked now: New World starts the chosen mode at once
  $('tut-offer-skip').addEventListener('click', skip);
  $('tut-offer-go').addEventListener('click', () => { hide(); $('tutorial-btn').click(); });
  $('tutorial-btn').addEventListener('click', asked); // a run from the title counts as asked
  return {
    get open() { return open; },
    /** On a New World tap with no stored save: true when the offer took the tap (shown instead of a world). */
    ask() {
      if (settings.tutorialAsked || open) return open;
      open = true; el.classList.remove('hidden'); back.opened('tut-offer', skip); $('tut-offer-go').focus();
      return true;
    },
  };
}
