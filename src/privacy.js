// S-96c (D-338): Settings → About → "Privacy" (a link to privacy.html, new tab) and "Delete all game data": asked first (askbox.js),
// then every `lumencore.*` localStorage key and every `lumen-*` cache (sw.js) go, and the page reloads to a fresh title.
// `beforeWipe` stops main.js from writing the save back on pagehide during the reload.
export const KEY_PREFIX = 'lumencore.', CACHE_PREFIX = 'lumen-';
export const WIPE_ASK = 'This erases the worlds in all three slots, your settings, the Log and drafts on this device. This can\'t be undone.';

/** Removes the game's storage keys and offline caches; returns the removed key names. */
export async function wipeAll(storage = null, cacheApi = globalThis.caches) {
  const gone = [];
  try {
    storage ??= globalThis.localStorage; // here: a browser that blocks storage throws on the word
    for (let i = storage.length - 1; i >= 0; i--) { const k = storage.key(i); if (k && k.startsWith(KEY_PREFIX)) gone.push(k); }
    for (const k of gone) storage.removeItem(k);
  } catch { /* storage unavailable */ }
  try { if (cacheApi) for (const k of await cacheApi.keys()) if (k.startsWith(CACHE_PREFIX)) await cacheApi.delete(k); } catch { /* no caches */ }
  return gone;
}

export function setupPrivacy(beforeWipe, askBox) {
  document.getElementById('data-delete').addEventListener('click', () => askBox({ title: 'Delete all game data?', text: WIPE_ASK, buttons: [{ id: null, label: 'Cancel' }, { id: 'delete', label: 'Delete everything', danger: true }] }, async () => {
    beforeWipe();
    await wipeAll();
    location.reload();
  }));
}
