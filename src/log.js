// S-115a the Log (M43, D-475 / D-478): what this player has met and done, one row per kind, in the order the world offers
// them. States: "?" (not met: only the ring is said), met, done ×n. Kept in its own key beside the settings (LOG_KEY), so a
// New World and a New Cycle keep it; the save's shape is untouched. What each is
// and what to do is said in finds.js alone, for its card and its row here (S-124, D-535). The sheet: logui.js. The tutorial and the title's demo world write nothing.
//   met(g, near)  the kind is in front of you: `near(x, y)` = that cell is explored and within the core's light
//   count(g)      how many this world shows spent well (chords resolved, knots freed …); a rise adds to `done`
//   on            instead of count: the event that adds one (a kind whose world state forgets, or is never kept)
//   had(g)        for `on` / unsaved kinds: what an existing save still shows, for the one fill below
// A world is counted from what it holds when first looked at, so a reload never counts twice. An existing save with no Log
// yet fills it once (`fill`): done from its counts, met from every cell it ever explored.
// S-125: the seven creatures (FOES) stand under their own heading: met only, no card, no count (nothing asks Drift to hunt). `foes` in the same key:
// 1 = met, 2 = its words were read; not in met / done / told, so "of 19" is the finds'. An old Log has met none.
// `told` (S-123): the kinds whose first-find card was shown (hail.js) or that were met when the Log was opened (S-124); a Log stored before it counts all it had met as told, as the fill does.
// `locks` (D-539): which locked vaults were met ('tide' the Shoal's, 'flare' the Kiln's), so the Log says only their rules; a Log stored before it has met both.
// 1 = met, 2 = its rule was told, by its own card or as the Log opened (D-541); a Log told of the row before that has read what it met.
import { CELL, T, LIGHT_RADIUS, BEACON_RGB, CHORD_EDGE, SEEP_HUE, GEL_BEAD_RGB, SPIRE_MARK_COLOR, LOCK_RGB, GYRE_RING, KILN_RING, GYRE_RGB, BOSS_KEY_RGB, ANOMALY_KINDS, RIFT_RGB, GLITCH_COLORS, SPITTER_COLORS, BURROW_RGB, MOTE_RGB, TRACER_RGB, PINCER_RGB } from './config.js';
import { BOLIDE_HUE, TEMPER_EDGE, KNOT_EDGE, SEAM_EDGE, TRIAD_HUE, ANTI_RGB, LOG_SCAN_S, WANDER_HUE, FEINT_INK } from './config-2.js';

export const LOG_KEY = 'lumencore.log.v1';
const rgb = c => `rgb(${c})`;
const live = set => (set ? set.sites.filter(s => s.on) : []);
const at = near => s => near(s.x, s.y);
const cellsNear = (g, near) => s => s.cells.some(c => near(c % g.world.w, Math.floor(c / g.world.w)));
const spent = (set, state) => (set ? set.sites.filter(s => s.state === state).length : 0);
const boss = (g, ring) => (g.bosses ? g.bosses.list.find(B => B.ring === ring) : null);
const locks = g => (g.locks ? [...g.locks.sites, ...g.locks.tides] : []);
const cracked = g => s => g.world.get(s.x, s.y) !== T.CACHE;
const LOCKS = ['tide', 'flare'], lockSet = (g, k) => (g.locks ? (k === 'tide' ? g.locks.tides : g.locks.sites) : []);
const plain = g => { const L = locks(g); return g.world.vaults.filter(v => !L.some(l => l.x === v.x && l.y === v.y)); }; // a locked vault is the Locks row's
const lair = ring => ({ met: (g, near) => { const B = boss(g, ring); return !!B && near(B.x, B.y); }, count: g => (boss(g, ring)?.down ? 1 : 0) });
const risen = key => ({ met: g => !!g[key] && (g[key].down || g[key].state !== 'rest'), count: g => (g[key]?.down ? 1 : 0) });
const VD = 'Veil and Deep';

export const LOG = [
  { id: 'anomaly', glyph: '✶', hue: rgb(ANOMALY_KINDS.overclock.rgb), name: 'Anomaly', ring: 'Every ring', on: 'anomaly',
    met: (g, near) => g.anomaly.sites.some(s => !s.void && near(s.x, s.y)), had: g => ANOMALY_IDS.filter((_, i) => g.stats.kinds & (1 << i)).length },
  { id: 'vault', glyph: '▣', hue: '#ffffff', name: 'Vault', ring: 'Deep and out',
    met: (g, near) => plain(g).some(at(near)), count: g => plain(g).filter(cracked(g)).length },
  { id: 'rift', glyph: '❖', hue: rgb(RIFT_RGB), name: 'Rift', ring: 'Any ring, near you',
    met: g => !!g.rift.open, count: g => g.stats.rifts || 0 },
  { id: 'weather', glyph: '≋', hue: '#7dffb8', name: 'Weather', ring: 'Everywhere', on: 'weather-end',
    met: g => !!g.weather.kind },
  { id: 'wander', glyph: '✵', hue: WANDER_HUE, name: 'Wanderer', ring: 'Any ring, near you', on: 'wander',
    met: (g, near) => { const v = g.wander.visit; return !!v && v.gone === null && near(Math.floor(v.x / CELL), Math.floor(v.y / CELL)); } },
  { id: 'chord', glyph: '∴', hue: CHORD_EDGE, name: 'Chord', ring: VD,
    met: (g, near) => live(g.chords).some(at(near)), count: g => spent(g.chords, 1) },
  { id: 'seep', glyph: '∘', hue: SEEP_HUE, name: 'Seep', ring: VD,
    met: (g, near) => live(g.seeps).some(at(near)), count: g => live(g.seeps).filter(s => s.woke).length },
  { id: 'bolide', glyph: '⬡', hue: BOLIDE_HUE, name: 'Bolide', ring: VD,
    met: (g, near) => live(g.bolides).some(at(near)), count: g => spent(g.bolides, 1) },
  { id: 'knot', glyph: '✸', hue: KNOT_EDGE, name: 'Knot', ring: VD,
    met: (g, near) => live(g.knots).some(at(near)), count: g => spent(g.knots, 1) },
  { id: 'seam', glyph: '⌐', hue: SEAM_EDGE, name: 'Seam', ring: VD,
    met: (g, near) => live(g.seams).some(cellsNear(g, near)), count: g => spent(g.seams, 1) },
  { id: 'work', glyph: '⋈', hue: rgb(BEACON_RGB), name: 'Old work', ring: VD,
    met: (g, near) => live(g.works).some(cellsNear(g, near)), count: g => live(g.works).filter(s => s.awake).length },
  { id: 'gel', glyph: '◍', hue: rgb(GEL_BEAD_RGB), name: 'Gel and Ripple', ring: 'Deep',
    met: (g, near) => live(g.gel).some(cellsNear(g, near)), count: g => g.gel.ripples.reduce((n, r) => n + (r ? r.kills + r.tags : 0), 0),
    had: g => g.gel.ripples.filter(r => r && r.state === 'gone').length },
  { id: 'spire', glyph: '⬢', hue: SPIRE_MARK_COLOR, name: 'Spire', ring: 'Deep',
    met: g => g.spires.some(s => s.seen), count: g => g.spires.filter(s => s.lit).length },
  { id: 'temper', glyph: '⊠', hue: TEMPER_EDGE, name: 'Temper', ring: 'Kiln',
    met: (g, near) => live(g.tempers).some(cellsNear(g, near)), count: g => live(g.tempers).filter(s => s.paid).length },
  { id: 'lock', glyph: '⊡', hue: rgb(LOCK_RGB), name: 'Locked vault', ring: 'Shoal and Kiln',
    met: (g, near) => locks(g).some(at(near)), count: g => locks(g).filter(cracked(g)).length },
  { id: 'gyre', glyph: '✺', hue: rgb(GYRE_RGB), name: 'The Gyre', ring: 'Shoal', ...lair(GYRE_RING) },
  { id: 'crucible', glyph: '⬣', hue: rgb(BOSS_KEY_RGB), name: 'The Crucible', ring: 'Kiln', ...lair(KILN_RING) },
  { id: 'triad', glyph: '△', hue: TRIAD_HUE, name: 'The Triad', ring: 'Kiln', ...risen('triad') },
  { id: 'anti', glyph: '◇', hue: rgb(ANTI_RGB), name: 'The Antipode', ring: 'Shoal', ...risen('anti') },
];

const alive = (list, is, near) => !!list && list.some(e => e.fade === undefined && e.hp > 0 && is(e) && near(Math.floor(e.x / CELL), Math.floor(e.y / CELL)));
const hunter = (...kinds) => (g, near) => alive(g.hunters, e => kinds.includes(e.hunter), near);
/** S-125: `met(g, near)`: one alive in the core's light, as drawn (a Burrower under rock is not seen). `ring`: where it lives. */
export const FOES = [
  { id: 'glitch', glyph: '✹', hue: GLITCH_COLORS[0], name: 'Glitch', ring: 'Every ring, in Surge', met: (g, near) => alive(g.enemies, e => !e.spitter, near) },
  { id: 'spitter', glyph: '◊', hue: SPITTER_COLORS[0], name: 'Spitter', ring: 'Deep and out, in Surge', met: (g, near) => alive(g.enemies, e => e.spitter, near) },
  { id: 'tracer', glyph: '➤', hue: rgb(TRACER_RGB), name: 'Tracer', ring: 'Veil and out', met: hunter('tracer') },
  { id: 'feint', glyph: '⇄', hue: FEINT_INK, name: 'Feint', ring: 'Deep and out', met: hunter('feint') },
  { id: 'pincer', glyph: '⊶', hue: rgb(PINCER_RGB), name: 'Pincer', ring: 'Deep and out', met: hunter('lead', 'flank') },
  { id: 'motes', glyph: '∷', hue: rgb(MOTE_RGB), name: 'Motes', ring: 'Shoal', met: (g, near) => alive(g.swarm && g.swarm.motes, () => true, near) },
  { id: 'burrower', glyph: '»', hue: rgb(BURROW_RGB), name: 'Burrower', ring: 'Kiln',
    met: (g, near) => { const b = g.burrow && g.burrow.b; return !!b && alive([b], () => b.state === 'up' || g.world.get(b.cx, b.cy) === T.EMPTY, near); } },
];
const ROWS = new Map([...LOG, ...FOES].map(r => [r.id, r]));
/** The row of a kind or a creature. */
export const rowOf = id => ROWS.get(id);
const ANOMALY_IDS = Object.keys(ANOMALY_KINDS); // the bits of `stats.kinds` (feats.js)
const IDS = new Set(LOG.map(r => r.id));

/** A stored log, trusted for nothing: known ids only, met = 1, done = a whole count ≥ 1 (which is also met). */
export function cleanLog(v) {
  const out = { met: {}, done: {}, told: {}, foes: {}, locks: {} };
  if (!v || typeof v !== 'object') return out;
  const has = (o, id) => !!o && typeof o === 'object' && Object.hasOwn(o, id) && o[id] === 1;
  for (const id of IDS) {
    const n = v.done && typeof v.done === 'object' && Object.hasOwn(v.done, id) ? v.done[id] : 0;
    if (Number.isInteger(n) && n > 0) out.done[id] = n;
    if (out.done[id] || has(v.met, id)) out.met[id] = 1;
    if (out.met[id] && (!v.told || has(v.told, id))) out.told[id] = 1;
  }
  if (out.met.lock) {
    const at = k => (v.locks && typeof v.locks === 'object' && Object.hasOwn(v.locks, k) && (v.locks[k] === 1 || v.locks[k] === 2) ? v.locks[k] : 0), split = LOCKS.some(k => at(k) === 2);
    for (const k of LOCKS) if (!v.locks || at(k)) out.locks[k] = out.told.lock && !split ? 2 : v.locks ? at(k) : 1;
  }
  for (const { id } of FOES) if (v.foes && typeof v.foes === 'object' && Object.hasOwn(v.foes, id) && (v.foes[id] === 1 || v.foes[id] === 2)) out.foes[id] = v.foes[id];
  return out;
}

/** Were a met kind's words never shown? A locked vault's are one a ring (D-541). */
export const untoldRow = (log, id) => !!log.met[id] && (!log.told[id] || (id === 'lock' && !!log.locks && LOCKS.some(k => log.locks[k] === 1)));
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
  if (log.met.lock && log.locks) for (const k of LOCKS) if (!log.locks[k] && lockSet(g, k).some(at(near))) { log.locks[k] = 1; changed = true; }
  const lit = fill ? nearCore(g) : near; // a creature is met now, never by the fill
  for (const r of FOES) if (!log.foes[r.id] && r.met(g, lit)) { log.foes[r.id] = 1; changed = true; }
  if (fill && log.told) { Object.assign(log.told, log.met); for (const k in log.locks) log.locks[k] = 2; } // what an existing save has seen needs no card
  base.set(g, was);
  return { met, done, changed };
}

/** localStorage, or null where the browser refuses even to name it (all cookies blocked): the game must still open. */
const openStorage = () => { try { return globalThis.localStorage; } catch { return null; } };

/** The live Log over its storage key. `readSave()` = the stored world (upgraded) or null; `load(save)` = a silent Game of it. */
export class LogBook {
  constructor({ readSave, load, blocked = () => false, news = null, storage = openStorage() }) {
    Object.assign(this, { readSave, load, blocked, news, storage, t: 0 }); // news(met, done): S-115b's first times, never from a fill
    let raw = null;
    try { raw = JSON.parse(storage.getItem(LOG_KEY)); } catch { /* unavailable or junk: empty */ }
    this.fresh = !raw; this.log = cleanLog(raw);
  }

  /** Kept with what another tab wrote since (B-211): a kind met, told or done there stays so; the higher count stands. */
  write() {
    if (this.blocked()) return;
    try { const raw = this.storage.getItem(LOG_KEY); if (raw) { const o = cleanLog(JSON.parse(raw)), L = this.log; Object.assign(L.met, o.met); Object.assign(L.told, o.told); for (const id in o.done) L.done[id] = Math.max(L.done[id] || 0, o.done[id]); for (const k of ['foes', 'locks']) for (const id in o[k]) L[k][id] = Math.max(L[k][id] || 0, o[k][id]); } } catch { /* junk: replaced */ }
    try { this.storage.setItem(LOG_KEY, JSON.stringify(this.log)); this.fresh = false; } catch { this.fresh = false; }
  }

  /** Is there a kind or a creature met whose words were never shown? (the dot on ▤) */
  get untold() { for (const id in this.log.met) if (untoldRow(this.log, id)) return true; for (const id in this.log.foes) if (this.log.foes[id] === 1) return true; return false; }

  /** The Log was read: every met kind and creature counts as told. Returns the ids that were new, in the rows' order. */
  tellAll() {
    const L = this.log, ids = LOG.map(r => r.id).filter(id => untoldRow(L, id));
    for (const id of ids) L.told[id] = 1;
    for (const k in L.locks) L.locks[k] = 2;
    for (const { id } of FOES) if (L.foes[id] === 1) { L.foes[id] = 2; ids.push(id); }
    if (ids.length) this.write();
    return ids;
  }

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
