// S-113b (D-472): the core in your hand. A short buzz on a phone for a broken cell, a deposit, an upgrade, a hit taken
// and a relit Spire. Only with touch input, navigator.vibrate present and Settings "Vibration" on (its own toggle: Reduced
// motion leaves it alone). The game never calls this: it rides the matching Audio cues, so sound and touch can't drift apart.
import { HAPTICS, HAPTIC_BREAK_GAP_MS } from './config-2.js';

const CUES = { break: 'break', depositDone: 'deposit', upgrade: 'upgrade', hurt: 'hurt', spireRelit: 'relit' };

export const canVibrate = () => typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';

/** Wire buzzes onto `audio`'s cue methods; returns buzz(kind) for anything else. */
export function setupHaptics({ audio, settings, input, row }) {
  let lastBreak = -Infinity;
  const buzz = kind => {
    if (!settings.vibration || !input.usingTouch || !canVibrate() || !(kind in HAPTICS)) return;
    if (kind === 'break') { const now = performance.now(); if (now - lastBreak < HAPTIC_BREAK_GAP_MS) return; lastBreak = now; }
    try { navigator.vibrate(HAPTICS[kind]); } catch { /* blocked before a first tap */ }
  };
  for (const [m, kind] of Object.entries(CUES)) {
    const f = audio[m].bind(audio);
    audio[m] = (...a) => { buzz(kind); return f(...a); };
  }
  // The row shows on touch devices that can vibrate (checked each time Settings opens: a first touch flips usingTouch).
  const show = () => row?.classList.toggle('hidden', !(canVibrate() && input.usingTouch));
  show();
  return { buzz, show };
}
