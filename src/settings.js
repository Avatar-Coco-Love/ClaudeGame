// Player settings (S-3, D-016). One object under its own key, never in the world save.
import { DEFAULT_VOLUME, DEFAULT_MUSIC } from './config.js';
import { defaultKeys, cleanKeys, mapOnM } from './keys.js';
import { GRAPHICS } from './quality.js';

const KEY = 'lumencore.settings.v1';
const LEGACY_MUTED = 'lumencore.muted'; // pre-S-3 mute pref, folded in on first run


function defaults() {
  let reduced = false;
  try { reduced = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { /* no matchMedia */ }
  return { volume: DEFAULT_VOLUME, music: DEFAULT_MUSIC, muted: false, shake: true, reducedMotion: reduced, largeText: false, hudAlways: false, facets: true, placeTaught: false, told: [], graphics: 'auto', keys: defaultKeys(), keysV: 2, seenVersion: '', tutorialAsked: false, linkCode: '', vibration: true };
}

// Keep only known keys with the right types, so a damaged or hand-edited entry can't break the game.
function clean(s) {
  const d = defaults();
  if (!s || typeof s !== 'object') return d;
  const vol = Number(s.volume), mus = Number(s.music);
  return {
    volume: Number.isFinite(vol) ? Math.max(0, Math.min(100, Math.round(vol))) : d.volume,
    music: Number.isFinite(mus) ? Math.max(0, Math.min(100, Math.round(mus))) : d.music, // S-44: old settings load 50
    muted: typeof s.muted === 'boolean' ? s.muted : d.muted,
    shake: typeof s.shake === 'boolean' ? s.shake : d.shake,
    reducedMotion: typeof s.reducedMotion === 'boolean' ? s.reducedMotion : d.reducedMotion,
    largeText: typeof s.largeText === 'boolean' ? s.largeText : d.largeText, // S-40: text ×1.2 (style.css --ts)
    hudAlways: typeof s.hudAlways === 'boolean' ? s.hudAlways : d.hudAlways, // S-83: the HUD card never fades
    vibration: typeof s.vibration === 'boolean' ? s.vibration : d.vibration, // S-113b: phone haptics (old settings: on)
    facets: typeof s.facets === 'boolean' ? s.facets : d.facets, // S-84: faceted rock on / off (old settings: on)
    graphics: GRAPHICS.includes(s.graphics) ? s.graphics : d.graphics, // S-41: Auto / High / Low
    seenVersion: typeof s.seenVersion === 'string' && /^\d+\.\d+\.\d+$/.test(s.seenVersion) ? s.seenVersion : d.seenVersion, // S-96a: Version History's "New"
    tutorialAsked: typeof s.tutorialAsked === 'boolean' ? s.tutorialAsked : d.tutorialAsked, // S-104c: the first-run offer, once
    placeTaught: typeof s.placeTaught === 'boolean' ? s.placeTaught : d.placeTaught, // S-114b: the place ring was opened (its hint is done)
    told: Array.isArray(s.told) ? [...new Set(s.told.filter(t => Number.isInteger(t) && t > 0))].slice(0, 99) : d.told, // D-483: cell types whose one note was said
    linkCode: typeof s.linkCode === 'string' && /^[0-9A-Z]{4}-[0-9A-Z]{4}$/.test(s.linkCode) ? s.linkCode : d.linkCode, // S-110a: a linked world that waits (never the save)
    keysV: 2, // D-473: 2 = M is the map; settings without it get the old pair swapped once
    keys: cleanKeys(s.keysV >= 2 ? s.keys : mapOnM(s.keys)), // S-39: action -> KeyboardEvent.code; a bad entry falls back to its default
  };
}

export function loadSettings() {
  let raw = null, legacy = null;
  try { raw = localStorage.getItem(KEY); legacy = localStorage.getItem(LEGACY_MUTED); } catch { /* storage unavailable */ }
  if (raw != null) { try { return clean(JSON.parse(raw)); } catch { return defaults(); } }
  const s = defaults();
  if (legacy === '1') s.muted = true;
  saveSettings(s);
  try { localStorage.removeItem(LEGACY_MUTED); } catch { /* ignore */ }
  return s;
}

export function saveSettings(s) {
  try { localStorage.setItem(KEY, JSON.stringify(clean(s))); } catch { /* storage unavailable */ }
}

/** B-215: another tab changed the settings (a `storage` event `e`): take them into the live object `s`, or this tab's next change would write
 *  its old ones back over them. `keys` and `told` are shared objects (input.js, beamnote.js), so they are filled, never replaced. A wipe
 *  (no new value) is not taken. True when something was. */
export function takeSettings(s, e) {
  if (e.key !== KEY || !e.newValue) return false;
  let o;
  try { o = clean(JSON.parse(e.newValue)); } catch { return false; }
  const { keys, told, ...rest } = o;
  Object.assign(s, rest); Object.assign(s.keys, keys);
  for (const t of told) if (!s.told.includes(t)) s.told.push(t);
  return true;
}
