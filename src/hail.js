// S-115b the first meeting (M43, D-493), S-123 (D-531): the first time a kind is met (log.js `scanLog`) its card says what it is and what to
// do (findcard.js; the world waits under it), a soft cue sounds, and as it closes a ring pulses at the thing; the first time one is done,
// a toast: "Log: Knot done (4 / 19)". One card at a time, HAIL_GAP_S of play apart, never over a toast, and held back while a foe is
// within HAIL_FOE_R cells, in a Wake, at a boss (its own kind's card excepted) and before the first upgrade.
// Still to tell = met and not `told` in the stored Log, looked at every LOG_SCAN_S: a kind is told while a live, unspent one is in the
// core's light, so one held back too long waits for its next meeting, also after a reload. No DOM: say / show / busy / cue come from main.js.
import { CELL, T, GYRE_RING, KILN_RING, RIFT_S } from './config.js';
import { LOG_SCAN_S, HAIL_GAP_S, HAIL_FOE_R, HAIL_S } from './config-2.js';
import { LOG, nearCore, logCounts, untoldRow } from './log.js';
import { beamFoes } from './spitter.js';
import { bossRead } from './bossbar.js';
import { siteCharged } from './anomaly.js';
import { weatherLeft } from './weather.js';
import { held as upheld } from './mods.js';

const ROW = new Map(LOG.map(r => [r.id, r]));
const LAIRS = new Set(['gyre', 'crucible', 'triad', 'anti']); // met inside their own boss's reach: that boss never holds them back
const FRESH = { chord: ['chords', s => s.state === 0], knot: ['knots', s => s.state === 0], seam: ['seams', s => s.state === 0], // sites that
  seep: ['seeps', s => !s.woke], work: ['works', s => !s.awake], temper: ['tempers', s => !s.paid] }; // can be spent and stay in the list
const PASSING = ['rift', 'weather', 'wander'], ORDER = [...PASSING, ...LOG.map(r => r.id).filter(id => !PASSING.includes(id))]; // what won't wait goes first

/** Not the moment for a card: a foe near, a Wake, a boss engaged, or the opening. */
export function held(g, id) {
  const p = g.player, lair = LAIRS.has(id);
  return g.stats.upgrades === 0 || upheld(g) || (!lair && !!bossRead(g))
    || beamFoes(g).some(f => f.fade === undefined && !(lair && (f.ember || f.triad || f.anti)) && Math.hypot(f.x - p.x, f.y - p.y) <= HAIL_FOE_R * CELL);
}

const cell = (x, y) => ({ x: (x + 0.5) * CELL, y: (y + 0.5) * CELL });
/** Where a live one of this kind lies in the core's light ({ x, y } px; {} for the weather, which has no place), or null. Never a spent
 *  one: a Chord fallen silent, a Knot shattered, an opened vault, a lit Spire, a boss that is down.
 *  A Bolide counts where it lies now, not at the pocket it was towed out of, and not while in tow (B-188). */
export function inLight(g, id) {
  const spot = { x: 0, y: 0 }, near = nearCore(g, spot);
  if (id === 'weather') return g.weather.kind ? {} : null;
  if (id === 'rift') return g.rift.open ? cell(g.rift.open.x, g.rift.open.y) : null;
  if (id === 'triad' || id === 'anti') { const b = bossRead(g), q = id === 'triad' ? g.triad && g.triad.heart : g.anti; return b && q && b.name === ROW.get(id).name ? { x: q.x, y: q.y } : null; }
  if (id === 'gyre' || id === 'crucible') { const B = g.bosses && g.bosses.list.find(q => q.ring === (id === 'gyre' ? GYRE_RING : KILN_RING)); return B && !B.down && near(B.x, B.y) ? spot : null; }
  if (id === 'spire') return g.spires.some(s => s.seen && !s.lit && near(s.x, s.y)) ? spot : null;
  if (id === 'anomaly') return g.anomaly.sites.some((s, i) => siteCharged(g, i) && near(s.x, s.y)) ? spot : null;
  if (id === 'bolide') return g.bolides.sites.some((s, i) => s.on && i !== g.bolides.latched && near(Math.floor(s.b.x / CELL), Math.floor(s.b.y / CELL))) ? spot : null;
  if (id === 'wander' && g.wander.visit && g.wander.visit.paid) return null;
  const [fam, fresh] = FRESH[id] || [], view = fam && g[fam] ? { world: g.world, player: g.player, [fam]: { sites: g[fam].sites.filter(fresh) } } : g;
  const shut = id === 'vault' || id === 'lock' ? (x, y) => g.world.get(x, y) === T.CACHE && near(x, y) : near;
  return ROW.get(id).met(view, shut) ? spot : null;
}

/** D-539: the kind of the locked vault at `at` (px): 'tide' or 'flare'. */
const lockNear = (g, at) => (g.locks.tides.some(l => l.x === Math.floor(at.x / CELL) && l.y === Math.floor(at.y / CELL)) ? 'tide' : 'flare');

export class Hail {
  /** show(id, mode, seconds left, done, which lock): opens the card and calls done as it closes; told(): the stored Log has changed. */
  constructor({ say, show = (id, mode, left, done) => done(), told = () => {}, busy = () => false, cue = () => {} }) { Object.assign(this, { say, show, told, busy, cue, done: [], gap: 0, t: 0, pulse: null }); }

  /** From LogBook: ids met and done for the first time ever. */
  hear(met, done) { if (met.length) this.t = 0; this.done.push(...done); }

  /** The kind whose card would open now ({ id, at, lock: which locked vault }), or null. */
  next(g, log) {
    if (this.gap > 0 || g.demo || g.tutorial || g.endSeq || this.busy()) return null;
    for (const id of ORDER) {
      if (!untoldRow(log, id) || held(g, id)) continue;
      const at = inLight(g, id), lock = at && id === 'lock' ? lockNear(g, at) : undefined;
      if (at && !(lock && log.locks[lock] === 2)) return { id, at, lock }; // D-541: each ring's locked vault has a card of its own
    }
    return null;
  }
  /** The card says it, so its event's toast needn't (main.js, as the event comes). */
  due(g, log, id) { const n = this.next(g, log); if (!n || n.id !== id) return false; this.t = 0; return true; }

  /** Once a played frame, after the frame's own toasts. */
  step(g, dt, log) {
    if (this.pulse && ((this.pulse.t += dt) >= HAIL_S || this.pulse.g !== g)) this.pulse = null;
    this.gap = Math.max(0, this.gap - dt); this.t -= dt;
    if (g.demo || g.tutorial) return;
    const n = logCounts(log);
    this.done.splice(0).forEach((id, k, all) => this.say(`Log: ${ROW.get(id).name} done (${n.done - (all.length - 1 - k)} / ${n.of})`, HAIL_S * 1000));
    if (this.t > 0) return;
    this.t = LOG_SCAN_S;
    const f = this.next(g, log); if (!f) return;
    log.told[f.id] = 1; if (f.lock) log.locks[f.lock] = 2; this.told(); this.gap = HAIL_GAP_S; this.pulse = null; this.cue();
    const left = f.id === 'weather' ? weatherLeft(g) : f.id === 'rift' ? Math.max(1, Math.ceil(g.rift.open.t0 + RIFT_S - g.stats.time)) : 0;
    this.show(f.id, g.mode, left, () => { if (Number.isFinite(f.at.x)) this.pulse = { x: f.at.x, y: f.at.y, hue: ROW.get(f.id).hue, t: 0, g }; }, f.lock);
  }
}

/** Over the darkness: rings running out from the site, or (reduced motion) one still ring that fades. */
export function drawHail(r, ctx) {
  const p = r.hail && r.hail.pulse;
  if (!p || p.g !== r.game) return;
  ctx.save(); ctx.strokeStyle = p.hue; ctx.lineWidth = 2.5;
  const ring = (R, a) => { ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(p.x, p.y, R, 0, Math.PI * 2); ctx.stroke(); };
  if (!r.game.motionOn()) ring(CELL * 1.5, 0.8 * Math.min(1, HAIL_S - p.t));
  else for (const j of [0, 1, 2]) { const k = p.t * 2 / HAIL_S - j / 2; if (k > 0 && k < 1) ring(CELL * (0.5 + 2 * k), 0.85 * (1 - k)); }
  ctx.restore();
}
