// S-93a Grow (D-302): the title's "Grow this world" button. Shown for a 160 save not grown yet; asked first (askbox.js), then growSave ->
// start (new Game, persist), then the S-93b toast. If either throws, the stored save is untouched and the world note says so.
import { canGrow, growSave } from './grow.js';
import { upgradeSave } from './save.js';

export const GROW_ASK = "The bedrock edge opens onto the Shoal and Kiln; your bank, upgrades, Research, map and Spires stay. This can't be undone.";
export const GROW_TOAST = 'The edge has opened: the Shoal lies beyond'; // S-93b (D-305): on the grow only, not saved
export const GROW_FAIL = "This world couldn't grow. It is kept as it was.";

/** Wires the button; returns show(save), called by the title each time it opens. */
export function setupGrow({ $, slots, start, toast, askBox }) {
  const btn = $('grow-world');
  btn.addEventListener('click', () => {
    if (canGrow(slots.read())) askBox({ title: 'Grow this world?', text: GROW_ASK, buttons: [{ id: null, label: 'Cancel' }, { id: 'grow', label: 'Grow' }] }, grow);
  });
  function grow() {
    try {
      const save = slots.read(); // as stored now, not as it was when asked
      const grown = upgradeSave(growSave(save));
      if (!grown) throw new Error('grown save refused');
      start(grown);
      toast(GROW_TOAST, 5000, 'keep'); // after start(), which clears a world's toasts
    } catch (e) {
      const note = $('world-note'); note.textContent = GROW_FAIL; note.classList.remove('hidden');
      console.warn('grow:', e);
    }
  }
  return save => btn.classList.toggle('hidden', !canGrow(save));
}
