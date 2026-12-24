// S-114a (D-473): sound on the title and in the menus. A browser plays nothing before the first press, so the first one
// (B-181: a finger counts as one only when it lifts, so its way up and the click unlock too)
// anywhere unlocks audio; then the title plays the Hearth's calm bed (main.js hands TITLE_MUSIC to music.js) and every
// menu button gives a soft tick. Buy buttons keep their own sound; HUD buttons in play stay silent.
export const TITLE_MUSIC = { ring: 0, mode: 'drift', wake: false, ending: false, rumble: 0, boss: null, heart: false };

export function setupMenuSound(audio) {
  for (const ev of ['pointerdown', 'keydown', 'pointerup', 'click']) addEventListener(ev, () => audio.unlock(), true);
  addEventListener('click', e => { if (e.target.closest?.('#title button, #title .mode-card, .sheet button:not(.buy)')) audio.ui(); }, true);
}
