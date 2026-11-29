// S-79d1 (M20, D-246, Q-052): huntrun --why. A per-contact trace of the hunters in one bot run, so the plain and the
// Weave runs can be compared contact by contact. A contact is a hunter's re-hit clock jumping up (touch() resets it), seen
// after each frame and, for a contact that ends the core, inside destabilize() before the hunter list is cleared (B-107).
// Each contact keeps: the kind, seconds since the hunter was last `sealed` (null = never), hunters that touched in the
// STACK_S before or in the same frame (distinct, itself not counted; B-124), hull taken (Surge: the frame's integrity drop split over its contacts; a lethal one
// takes what was left), items taken (Drift), its hp share, whether the beam was on it (B-123), and the bot's state (heal retreat / fight / bank / mine) with the beam heat.
import { GLITCH_HIT_CD_S } from '../src/config.js';

export const STACK_S = 2;

/** Hooks for one run: call setup(g) in the run's setup, tick(g, dt, bot) in its onTick; `out` holds the contacts. */
export function whyTrace() {
  const last = new WeakMap(), cd = new WeakMap(), ids = new WeakMap(), out = []; out.time = {}; out.mined = 0; // time: bot seconds per state
  let t = 0, n = 0, hull = null, taken = 0, state = { s: 'mine', heat: 0 };
  const scan = (g, lethal) => {
    const now = [];
    for (const e of g.hunters) {
      if (e.sealed) last.set(e, t);
      const was = cd.has(e) ? cd.get(e) : 0; cd.set(e, e.hitCd);
      if (e.hitCd > was + 1e-9 && e.hitCd >= GLITCH_HIT_CD_S - 1e-9) now.push(e);
    }
    if (!now.length) return;
    const p = g.player, drop = lethal ? Math.max(0, hull) : Math.max(0, (hull ?? p.integrity) - p.integrity);
    const items = g.hunt.taken - taken;
    for (const e of now) if (!ids.has(e)) ids.set(e, ++n);
    const near = [...out.filter(c => t - c.t <= STACK_S).map(c => c.id), ...now.map(e => ids.get(e))]; // B-124: other hunters, this frame too
    for (const e of now) {
      const before = new Set(near.filter(id => id !== ids.get(e))).size;
      out.push({ t, id: ids.get(e), kind: e.hunter, since: last.has(e) ? t - last.get(e) : null, before, hull: drop / now.length,
        items: items / now.length, lethal: !!lethal, hp: e.hp / e.maxHp, beamed: g.beam.enemy === e, ...state });
    }
  };
  return {
    out,
    setup(g) {
      const die = g.destabilize.bind(g);
      g.destabilize = () => { scan(g, true); hull = null; die(); };
    },
    tick(g, dt, bot) {
      t += dt;
      scan(g, false);
      hull = g.player.integrity; taken = g.hunt.taken;
      if (bot) state = { s: bot.healing ? 'retreat' : bot.foe ? 'fight' : bot.goal === 'bank' ? 'bank' : 'mine', heat: g.heat || 0 };
      out.time[state.s] = (out.time[state.s] || 0) + dt; out.mined = g.stats.mined;
    },
  };
}

/** One printed row for the contacts of a set of runs (rows: the runs' `why` arrays; trips: heal trips over them). */
export function whyRow(label, rows, trips) {
  const all = rows.flat(), n = all.length || 1, pc = k => `${(100 * k / n).toFixed(0)} %`;
  const cnt = f => all.filter(f).length, kinds = {}, states = {};
  for (const c of all) { kinds[c.kind] = (kinds[c.kind] || 0) + 1; states[c.s] = (states[c.s] || 0) + 1; }
  const sealed = all.filter(c => c.since !== null), soon = cnt(c => c.since !== null && c.since <= STACK_S);
  const hull = all.reduce((a, c) => a + c.hull, 0), items = all.reduce((a, c) => a + c.items, 0);
  const fmt = o => Object.keys(o).sort().map(k => `${k} ${o[k]}`).join(' / ') || 'none', time = {};
  for (const r of rows) for (const k in r.time) time[k] = (time[k] || 0) + r.time[k];
  const per = new Map(); rows.forEach((r, i) => r.forEach(c => per.set(`${i} ${c.id}`, (per.get(`${i} ${c.id}`) || 0) + 1)));
  const T = Object.values(time).reduce((a, b) => a + b, 0) || 1, mined = rows.reduce((a, r) => a + r.mined, 0);
  return `${label}: contacts ${all.length}, hull ${hull.toFixed(0)} (${(hull / n).toFixed(1)} per contact; lethal ${cnt(c => c.lethal)}), ` +
    `items ${items.toFixed(0)}, stacked (≥ 2 in ${STACK_S} s) ${pc(cnt(c => c.before >= 1))} (hull ${all.filter(c => c.before >= 1).reduce((a, c) => a + c.hull, 0).toFixed(0)}), ` +
    `after a seal ${pc(sealed.length)} (≤ ${STACK_S} s after ${soon}; mean ${(sealed.reduce((a, c) => a + c.since, 0) / Math.max(1, sealed.length)).toFixed(1)} s), ` +
    `beam off the toucher ${pc(cnt(c => !c.beamed))} (B-123), hunters touching ${per.size} (≤ ${Math.max(0, ...per.values())} contacts each), kinds ${fmt(kinds)}, bot ${fmt(states)}, heat ${(all.reduce((a, c) => a + c.heat, 0) / n).toFixed(2)}, trips ${trips}; ` +
    `bot time ${Object.keys(time).sort().map(k => `${k} ${(100 * time[k] / T).toFixed(0)} %`).join(' / ')}, cells mined ${mined}`;
}

