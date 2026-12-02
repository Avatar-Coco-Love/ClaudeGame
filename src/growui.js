// S-93a Grow (D-302): the title's "Grow this world" button. Shown for a 160 save not grown yet; confirm, then growSave ->
// start (new Game, persist). If either throws, the stored save is untouched and the world note says so.
import { canGrow, growSave } from './grow.js';
import { upgradeSave } from './save.js';

export const GROW_ASK = "Grow this world? The bedrock edge opens onto the Shoal and Kiln; your bank, upgrades, Research, map and Spires stay. This can't be undone.";
export const GROW_FAIL = "This world couldn't grow. It is kept as it was.";

/** Wires the button; returns show(save), called by the title each time it opens. */
export function setupGrow({ $, store, start }) {
  const btn = $('grow-world');
  btn.addEventListener('click', () => {
    const save = store.read();
    if (!canGrow(save) || !confirm(GROW_ASK)) return;
    try {
      const grown = upgradeSave(growSave(save));
      if (!grown) throw new Error('grown save refused');
      start(grown);
    } catch (e) {
      const note = $('world-note'); note.textContent = GROW_FAIL; note.classList.remove('hidden');
      console.warn('grow:', e);
    }
  });
  return save => btn.classList.toggle('hidden', !canGrow(save));
}
