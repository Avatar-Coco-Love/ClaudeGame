// S-115b the first meeting (M43, D-493 / D-497): the first time a kind is met (log.js `scanLog`), one toast says what to do, a soft cue
// sounds and a ring pulses at it; the first time one is done, "Log: Knot done (4 / 18)". Texts: each LOG row's `hail`; a kind without one
// is met in silence, since another toast speaks there. One at a time, HAIL_GAP_S apart, never over another toast, and held back while a
// foe is within HAIL_FOE_R cells, in a Wake, at a boss (its own kind's words excepted) and before the first upgrade.
// What is still to say is a set in memory (`todo`), looked at every LOG_SCAN_S: a kind is said while a live one is in the core's light,
// so one held back too long waits for the next meeting this session. No DOM: say / busy / cue come from main.js.
import { CELL } from './config.js';
import { LOG_SCAN_S, HAIL_GAP_S, HAIL_FOE_R, HAIL_S } from './config-2.js';
import { LOG, nearCore, logCounts } from './log.js';
import { beamFoes } from './spitter.js';
import { bossRead } from './bossbar.js';

const ROW = new Map(LOG.map(r => [r.id, r]));
const LAIRS = new Set(['gyre', 'crucible']); // met inside their own boss's reach: that boss never holds them back
const SPENT = { chord: 'chords', knot: 'knots', seam: 'seams' }; // sites that can be lost and stay standing in the list

/** Not the moment for words: a foe near, a Wake, a boss engaged, or the opening. */
export function held(g, id) {
  const p = g.player, lair = LAIRS.has(id);
  return g.stats.upgrades === 0 || !!g.wake || (!lair && !!bossRead(g))
    || beamFoes(g).some(f => f.fade === undefined && !(lair && f.ember) && Math.hypot(f.x - p.x, f.y - p.y) <= HAIL_FOE_R * CELL);
}

/** Where a live one of this kind lies in the core's light ({ x, y } px), or null: never a Chord fallen silent, a Knot shattered, a Seam snapped.
 *  A Bolide counts where it lies now, not at the pocket it was towed out of, and not while in tow (B-188). */
export function inLight(g, id) {
  const spot = { x: 0, y: 0 }, near = nearCore(g, spot), set = SPENT[id] && g[SPENT[id]];
  if (id === 'bolide') return g.bolides.sites.some((s, i) => s.on && i !== g.bolides.latched && near(Math.floor(s.b.x / CELL), Math.floor(s.b.y / CELL))) ? { x: spot.x, y: spot.y } : null;
  const view = set ? { world: g.world, player: g.player, [SPENT[id]]: { sites: set.sites.filter(s => s.state === 0) } } : g;
  return ROW.get(id).met(view, near) ? spot : null;
}

export class Hail {
  constructor({ say, busy = () => false, cue = () => {} }) { Object.assign(this, { say, busy, cue, todo: new Set(), done: [], gap: 0, t: 0, pulse: null }); }

  /** From LogBook: ids met and done for the first time ever. */
  hear(met, done) {
    for (const id of met) if (ROW.get(id).hail) { this.todo.add(id); this.t = 0; }
    for (const id of done) { this.todo.delete(id); this.done.push(id); }
  }

  /** Once a played frame, after the frame's own toasts. */
  step(g, dt, log) {
    if (this.pulse && ((this.pulse.t += dt) >= HAIL_S || this.pulse.g !== g)) this.pulse = null;
    this.gap = Math.max(0, this.gap - dt); this.t -= dt;
    if (g.demo || g.tutorial) return;
    const n = logCounts(log);
    this.done.splice(0).forEach((id, k, all) => this.say(`Log: ${ROW.get(id).name} done (${n.done - (all.length - 1 - k)} / ${n.of})`, HAIL_S * 1000));
    if (!this.todo.size || this.gap > 0 || this.t > 0) return;
    this.t = LOG_SCAN_S;
    if (this.busy()) return;
    for (const id of this.todo) {
      if (held(g, id)) continue;
      const at = inLight(g, id); if (!at) continue;
      const r = ROW.get(id);
      this.todo.delete(id); this.gap = HAIL_GAP_S; this.pulse = { ...at, hue: r.hue, t: 0, g };
      this.say(`${r.glyph} ${r.hail}`, HAIL_S * 1000); this.cue();
      return;
    }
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
