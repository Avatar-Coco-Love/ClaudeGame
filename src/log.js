// S-115a the Log (M43, D-475 / D-478): what this player has met and done, one row per kind, in the order the world offers
// them. States: "?" (not met: only the ring is said), met, done ×n. Kept in its own key beside the settings (LOG_KEY), so a
// New World and a New Cycle keep it; the save's shape is untouched. Rules text for the site kinds and bosses lives here
// alone (it left the Guide), ≤ 90 characters each: two lines at 390 px (D-480). The sheet: logui.js. The tutorial and the title's demo world write nothing.
//   met(g, near)  the kind is in front of you: `near(x, y)` = that cell is explored and within the core's light
//   count(g)      how many this world shows spent well (chords resolved, knots freed …); a rise adds to `done`
//   on            instead of count: the event that adds one (a kind whose world state forgets, or is never kept)
//   hail          what to do, said at the first meeting (S-115b, hail.js); none where another toast says it already
//   had(g)        for `on` / unsaved kinds: what an existing save still shows, for the one fill below
// A world is counted from what it holds when first looked at, so a reload never counts twice. An existing save with no Log
// yet fills it once (`fill`): done from its counts, met from every cell it ever explored.
import { CELL, T, LIGHT_RADIUS, RESOURCE, VAULT_LOOT, BEACON_RGB, RIFT_S, WEATHER_S, AURORA_BONUS, CHORD_EDGE, CHORD_WINDOW_S, SEEP_HUE, SEEP_BONUS, GEL_BEAD_RGB,
  RIPPLE_PRISMS, SPIRE_MARK_COLOR, SPIRE_PRISMS, LOCK_RGB, LOCK_SOFT_S, GYRE_RING, KILN_RING, GYRE_RGB, BOSS_KEY_RGB, ANOMALY_KINDS, RIFT_RGB } from './config.js';
import { BOLIDE_HUE, BOLIDE_PAY, TEMPER_EDGE, TEMPER_PAY, KNOT_EDGE, KNOT_PAY, SEAM_EDGE, SEAM_PAY, WORK_PAY, TRIAD_HUE, ANTI_RGB, LOG_SCAN_S, WANDER_HUE, WANDER_NEAR, WANDER_KEEP_S } from './config-2.js';

export const LOG_KEY = 'lumencore.log.v1';
const rgb = c => `rgb(${c})`, G = k => RESOURCE[k].glyph;
const range = P => `${P.veil.shard}–${P.deep.shard} ${G('shard')} and ${P.veil.prism}–${P.deep.prism} ${G('prism')}`;
const live = set => (set ? set.sites.filter(s => s.on) : []);
const at = near => s => near(s.x, s.y);
const cellsNear = (g, near) => s => s.cells.some(c => near(c % g.world.w, Math.floor(c / g.world.w)));
const spent = (set, state) => (set ? set.sites.filter(s => s.state === state).length : 0);
const boss = (g, ring) => (g.bosses ? g.bosses.list.find(B => B.ring === ring) : null);
const locks = g => (g.locks ? [...g.locks.sites, ...g.locks.tides] : []);
const cracked = g => s => g.world.get(s.x, s.y) !== T.CACHE;
const plain = g => { const L = locks(g); return g.world.vaults.filter(v => !L.some(l => l.x === v.x && l.y === v.y)); }; // a locked vault is the Locks row's
const lair = ring => ({ met: (g, near) => { const B = boss(g, ring); return !!B && near(B.x, B.y); }, count: g => (boss(g, ring)?.down ? 1 : 0) });
const risen = key => ({ met: g => !!g[key] && (g[key].down || g[key].state !== 'rest'), count: g => (g[key]?.down ? 1 : 0) });
const VD = 'Veil and Deep';

export const LOG = [
  { id: 'anomaly', glyph: '✶', hue: rgb(ANOMALY_KINDS.overclock.rgb), name: 'Anomaly', ring: 'Every ring', on: 'anomaly',
    line: 'Open its rock and fly through: a boost until you next deposit. The site wakes again later.',
    met: (g, near) => g.anomaly.sites.some(s => !s.void && near(s.x, s.y)), had: g => ANOMALY_IDS.filter((_, i) => g.stats.kinds & (1 << i)).length },
  { id: 'vault', glyph: '▣', hue: '#ffffff', name: 'Vault', ring: 'Deep and out',
    hail: 'Vault: cut in and break the white cache',
    line: `Cut through its shell and break the white cache: ${VAULT_LOOT.shard} ${G('shard')} and ${VAULT_LOOT.prism} ${G('prism')} burst out.`,
    met: (g, near) => plain(g).some(at(near)), count: g => plain(g).filter(cracked(g)).length },
  { id: 'rift', glyph: '❖', hue: rgb(RIFT_RGB), name: 'Rift', ring: 'Any ring, near you',
    line: `Rock near you turns to ore for ${RIFT_S} s. Mine the whole pocket before it closes.`, met: g => !!g.rift.open, count: g => g.stats.rifts || 0 },
  { id: 'weather', glyph: '≋', hue: '#7dffb8', name: 'Weather', ring: 'Everywhere', on: 'weather-end',
    line: `Aurora (Drift): ore in your light can yield +${AURORA_BONUS}. Storm (Surge): more Glitches. ${WEATHER_S} s each.`, met: g => !!g.weather.kind },
  { id: 'wander', glyph: '✵', hue: WANDER_HUE, name: 'Wanderer', ring: 'Any ring, near you', on: 'wander',
    hail: 'Wanderer: stay close to it, never beam it',
    line: `Stay within ${WANDER_NEAR} cells for ${WANDER_KEEP_S} s: it leaves a gift. A beam scares it. Its tunnel stays.`,
    met: (g, near) => { const v = g.wander.visit; return !!v && v.gone === null && near(Math.floor(v.x / CELL), Math.floor(v.y / CELL)); } },
  { id: 'chord', glyph: '∴', hue: CHORD_EDGE, name: 'Chord', ring: VD,
    hail: `Chord: break all its cells within ${CHORD_WINDOW_S} s`,
    line: `Break all its cells within ${CHORD_WINDOW_S} s, or it falls silent. Carve in first; Arc and Pulse help.`,
    met: (g, near) => live(g.chords).some(at(near)), count: g => spent(g.chords, 1) },
  { id: 'seep', glyph: '∘', hue: SEEP_HUE, name: 'Seep', ring: VD,
    hail: 'Seep: open it, light floods your tunnels',
    line: `Open it and light floods the tunnels you carve. Ore beside the flood yields +${SEEP_BONUS}.`,
    met: (g, near) => live(g.seeps).some(at(near)), count: g => live(g.seeps).filter(s => s.woke).length },
  { id: 'bolide', glyph: '⬡', hue: BOLIDE_HUE, name: 'Bolide', ring: VD,
    hail: 'Bolide: carve a wide way, touch it, tow it',
    line: `Carve a way 2 wide and touch it to tow it. At the Nexus it banks ${range(BOLIDE_PAY)}.`,
    met: (g, near) => live(g.bolides).some(at(near)), count: g => spent(g.bolides, 1) },
  { id: 'knot', glyph: '✸', hue: KNOT_EDGE, name: 'Knot', ring: VD,
    hail: "Knot: don't cut it, carve round it",
    line: `Never cut it: carve round it; marked cells still tie it. Freed, it pays ${range(KNOT_PAY)}.`,
    met: (g, near) => live(g.knots).some(at(near)), count: g => spent(g.knots, 1) },
  { id: 'seam', glyph: '⌐', hue: SEAM_EDGE, name: 'Seam', ring: VD,
    hail: 'Seam: cut it from a bright end, cell by cell',
    line: `Cut cell after cell from a bright end; any other cut snaps it. Pays ${range(SEAM_PAY)}.`,
    met: (g, near) => live(g.seams).some(cellsNear(g, near)), count: g => spent(g.seams, 1) },
  { id: 'work', glyph: '⋈', hue: rgb(BEACON_RGB), name: 'Old work', ring: VD,
    hail: 'Old work: set a Beacon in the gap',
    line: `A broken light road: set a Beacon in its gap to wake it. Pays ${range(WORK_PAY)}.`,
    met: (g, near) => live(g.works).some(cellsNear(g, near)), count: g => live(g.works).filter(s => s.awake).length },
  { id: 'gel', glyph: '◍', hue: rgb(GEL_BEAD_RGB), name: 'Gel and Ripple', ring: 'Deep',
    hail: `Gel slows you; touch its beads for ${G('prism')}`,
    line: `Slows you; its beads give ${G('prism')}. Catch the Ripple (Drift: touch it, Surge: beam it) for ${RIPPLE_PRISMS} ${G('prism')}.`,
    met: (g, near) => live(g.gel).some(cellsNear(g, near)), count: g => g.gel.ripples.reduce((n, r) => n + (r ? r.kills + r.tags : 0), 0),
    had: g => g.gel.ripples.filter(r => r && r.state === 'gone').length },
  { id: 'spire', glyph: '⬢', hue: SPIRE_MARK_COLOR, name: 'Spire', ring: 'Deep',
    line: `Feed it ${SPIRE_PRISMS} ${G('prism')} from inside, then beam its 8 facets lit (in Surge, guard its Wake).`,
    met: g => g.spires.some(s => s.seen), count: g => g.spires.filter(s => s.lit).length },
  { id: 'temper', glyph: '⊠', hue: TEMPER_EDGE, name: 'Temper', ring: 'Kiln',
    hail: 'Temper: it cuts once your beam runs hot',
    line: `Keep your beam on it: it cuts once the heat arc passes the tick. Pays ${Object.keys(TEMPER_PAY).map(k => `${TEMPER_PAY[k]} ${G(k)}`).join(' and ')}.`,
    met: (g, near) => live(g.tempers).some(cellsNear(g, near)), count: g => live(g.tempers).filter(s => s.paid).length },
  { id: 'lock', glyph: '⊡', hue: rgb(LOCK_RGB), name: 'Locked vault', ring: 'Shoal and Kiln',
    hail: 'Locked vault: its rule is in the Log',
    line: `Shoal: cut the shell against the current. Kiln: it cuts only for ${LOCK_SOFT_S} s after each flare.`,
    met: (g, near) => locks(g).some(at(near)), count: g => locks(g).filter(cracked(g)).length },
  { id: 'gyre', glyph: '✺', hue: rgb(GYRE_RGB), name: 'The Gyre', ring: 'Shoal', ...lair(GYRE_RING),
    hail: 'The Gyre: cut its bright plate',
    line: 'It pulls you round. Cut the bright plate as it steps on (Surge: any plate), then the core.' },
  { id: 'crucible', glyph: '⬣', hue: rgb(BOSS_KEY_RGB), name: 'The Crucible', ring: 'Kiln', ...lair(KILN_RING),
    hail: 'The Crucible: cut its lit plate',
    line: 'Cut the lit plate, then each next one (Surge: any plate), then the core. Dodge its flares.' },
  { id: 'triad', glyph: '△', hue: TRIAD_HUE, name: 'The Triad', ring: 'Kiln', ...risen('triad'),
    line: 'Linked Nodes are shielded; rock between two cuts the link. Break all 3, then the Heart.' },
  { id: 'anti', glyph: '◇', hue: rgb(ANTI_RGB), name: 'The Antipode', ring: 'Shoal', ...risen('anti'),
    line: 'It stands opposite you; it opens only when rock stops it reaching that spot.' },
];
const ANOMALY_IDS = Object.keys(ANOMALY_KINDS); // the bits of `stats.kinds` (feats.js)
const IDS = new Set(LOG.map(r => r.id));

/** A stored log, trusted for nothing: known ids only, met = 1, done = a whole count ≥ 1 (which is also met). */
export function cleanLog(v) {
  const out = { met: {}, done: {} };
  if (!v || typeof v !== 'object') return out;
  for (const id of IDS) {
    const n = v.done && typeof v.done === 'object' && Object.hasOwn(v.done, id) ? v.done[id] : 0;
    if (Number.isInteger(n) && n > 0) out.done[id] = n;
    if (out.done[id] || (v.met && typeof v.met === 'object' && Object.hasOwn(v.met, id) && v.met[id] === 1)) out.met[id] = 1;
  }
  return out;
}

/** "?", 'met' or 'done' for a row id. */
export const logState = (log, id) => (log.done[id] ? 'done' : log.met[id] ? 'met' : '?');
export const logCounts = log => ({ met: Object.keys(log.met).length, done: Object.keys(log.done).length, of: LOG.length });

/** `near` for the core's light; `spot` (optional) keeps the last cell it said yes to. */
export const nearCore = (g, spot = null) => (x, y) => {
  const yes = !!g.world.explored[y * g.world.w + x] && Math.hypot((x + 0.5) * CELL - g.player.x, (y + 0.5) * CELL - g.player.y) <= LIGHT_RADIUS;
  if (yes && spot) { spot.x = (x + 0.5) * CELL; spot.y = (y + 0.5) * CELL; }
  return yes;
};
const everSeen = g => (x, y) => !!g.world.explored[y * g.world.w + x];
const base = new WeakMap(); // game → { id: count at the last look }

/** Writes what `g` shows into `log`; `fill`: the one fill from an existing save; `events`: this frame's, read once a frame
 *  (tick), never from a persist inside the same frame. Returns { met, done: the ids met / done for the first time now, changed }.
 *  Touches only `log` and `base`. */
export function scanLog(log, g, { fill = false, events = [] } = {}) {
  const first = !base.has(g), was = first ? {} : base.get(g), near = fill ? everSeen(g) : nearCore(g);
  const met = [], done = [];
  let changed = false;
  const add = (id, n) => { if (n > 0) { if (!log.done[id]) done.push(id); log.done[id] = (log.done[id] || 0) + n; log.met[id] = 1; changed = true; } };
  for (const r of LOG) {
    if (r.count) { const n = r.count(g); if (first ? fill && !r.had : n > was[r.id]) add(r.id, n - (was[r.id] || 0)); was[r.id] = n; }
    if (fill && r.had) add(r.id, r.had(g));
    if (r.on && events.includes(r.on)) add(r.id, 1);
    if (!log.met[r.id] && r.met(g, near)) { log.met[r.id] = 1; met.push(r.id); changed = true; }
  }
  base.set(g, was);
  return { met, done, changed };
}

/** The live Log over its storage key. `readSave()` = the stored world (upgraded) or null; `load(save)` = a silent Game of it. */
export class LogBook {
  constructor({ readSave, load, blocked = () => false, news = null, storage = globalThis.localStorage }) {
    Object.assign(this, { readSave, load, blocked, news, storage, t: 0 }); // news(met, done): S-115b's first times, never from a fill
    let raw = null;
    try { raw = JSON.parse(storage.getItem(LOG_KEY)); } catch { /* unavailable or junk: empty */ }
    this.fresh = !raw; this.log = cleanLog(raw);
  }

  write() { if (!this.blocked()) try { this.storage.setItem(LOG_KEY, JSON.stringify(this.log)); this.fresh = false; } catch { this.fresh = false; } }

  /** The one fill, from the stored save: before the Log is shown, and before that save is replaced. */
  fill() {
    if (!this.fresh) return;
    const save = this.readSave(); if (!save) return;
    try { scanLog(this.log, this.load(save), { fill: true }); this.write(); } catch { /* a world that can't be built fills nothing */ }
  }

  /** Once a played frame, before the events are cleared: at LOG_SCAN_S, or at once on a frame with events. */
  tick(g, dt) {
    if (g.demo || g.tutorial) return;
    this.t += dt;
    if (this.t < LOG_SCAN_S && !g.events.length && base.has(g)) return;
    this.look(g, g.events);
  }

  /** One look now (`tick`, and as the world is saved, so a save and its Log never part). */
  look(g, events = []) {
    this.t = 0;
    const fill = this.fresh, r = scanLog(this.log, g, { fill, events });
    if (r.changed || fill) this.write();
    if (this.news && !fill && (r.met.length || r.done.length)) this.news(r.met, r.done);
  }
}
