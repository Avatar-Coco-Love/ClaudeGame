// D-228 (owner ask, session 185): a calm title-screen note under Continue when the saved world was generated without content a
// New World has. Derived from the saved world's size profile (WORLD_PROFILES), never from VERSION: format upgrades already
// bring every other update to an old save, so a version badge would cry wolf each release. An up-to-date world gets ''.
import { WORLD_PROFILES, WORLD_SIZE_NEW, RINGS } from './config.js';

const list = a => a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`;

/** What a New World (WORLD_SIZE_NEW) has that a saved world of `size` lacks, as short phrases (empty when nothing). */
export function missingContent(size) {
  const old = WORLD_PROFILES[size], now = WORLD_PROFILES[WORLD_SIZE_NEW], out = [];
  if (!old || old === now) return out;
  if (old.rings < now.rings) out.push(`the ${RINGS.slice(old.rings, now.rings).map(r => r.name).join(' & ')} ring${now.rings - old.rings > 1 ? 's' : ''}`);
  if (old.outerVaults < now.outerVaults) out.push(`${now.outerVaults - old.outerVaults} outer vaults`);
  if (!old.overdrive && now.overdrive) out.push('Overdrive');
  return out;
}

/** The note's text for a save (or '' when the saved world has everything a New World would). */
export function worldNote(save) {
  const miss = save ? missingContent(save.size) : [];
  return miss.length ? `Older world · a New World adds ${list(miss)}` : '';
}
