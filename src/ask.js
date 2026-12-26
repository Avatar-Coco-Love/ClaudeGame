// S-116b the Nexus asks (M43, D-494 / D-499): one site this world has shown and not spent, asked for by the Nexus. Spent well by the
// site's own rule, it pays ASK_PAY at once into the bank, on top of the site's own pay; spoiled (a silent Chord, a shattered Knot, a
// snapped Seam), the ask is dropped, no penalty. Never a timer; one rule in both modes. Picked only when the Nexus tab opens
// (askui.js `askNext`), so a bot never has one. Saved: `ask`, { fam, i } or null: an index into the family's list, which a grown world keeps.
import { CELL, T, RESOURCE } from './config.js';
import { ASK_PAY, ASK_SAY_S, HOME_STREAK_S } from './config-2.js';

const sites = key => g => (g[key] ? g[key].sites : []), one = s => s.state === 1, two = s => s.state === 2, never = () => false;
/** A vault with a rule of its own (a Tide / Flare Lock) is never asked for. */
const plain = (g, v) => !(g.locks && [...g.locks.sites, ...g.locks.tides].some(l => l.x === v.x && l.y === v.y));
/** Family (its Log row's id) → its list, and when a site of it counts as spent well / lost. */
export const ASKS = {
  chord: { list: sites('chords'), done: one, lost: two },
  seep: { list: sites('seeps'), done: s => s.woke, lost: never },
  bolide: { list: sites('bolides'), done: one, lost: never },
  knot: { list: sites('knots'), done: one, lost: two },
  seam: { list: sites('seams'), done: one, lost: two },
  vault: { list: g => g.world.vaults, on: plain, done: (s, g) => g.world.get(s.x, s.y) !== T.CACHE, lost: never },
  temper: { list: sites('tempers'), done: s => s.paid, lost: never },
  work: { list: sites('works'), done: s => s.awake, lost: never },
};

/** Site `i` of a family while it can still be asked for, else null. */
export function askable(g, fam, i) {
  const F = Object.hasOwn(ASKS, fam) ? ASKS[fam] : null, s = F && Number.isInteger(i) ? F.list(g)[i] : null;
  return s && (F.on ? F.on(g, s) : s.on) && !F.done(s, g) && !F.lost(s) ? s : null;
}

/** Where a site lies (px): its cell's centre; a Bolide where it was towed to. */
export const askAt = s => (s.b ? { x: s.b.x, y: s.b.y } : { x: (s.x + 0.5) * CELL, y: (s.y + 0.5) * CELL });
/** ▲ on top: less in the Veil, where a trip is short. */
export const askPay = (g, s) => ((s.key ? s.key === 'veil' : g.world.rings[s.y * g.world.w + s.x] <= 1) ? ASK_PAY.veil : ASK_PAY.beyond);

/** Once a frame, last in game.update: every system has spent its sites and nothing is saved yet, so pay and state are saved together. */
export function updateAsk(g) {
  const a = g.ask; if (!a || askable(g, a.fam, a.i)) return;
  g.ask = null;
  const F = ASKS[a.fam], s = F.list(g)[a.i]; if (!s || !F.done(s, g)) return;
  const n = askPay(g, s), at = askAt(s);
  g.bank.prism += n; g.askPaid = n;
  g.particles.push({ type: 'streak', fixed: true, x: at.x, y: at.y, tx: g.nexus.x, ty: g.nexus.y, life: HOME_STREAK_S, max: HOME_STREAK_S, color: RESOURCE.prism.color, size: 3 }); // home.js's
  g.audio.pickup('prism');
  g.notify('ask');
}
export const askToast = n => `The Nexus is pleased: ${n} ${RESOURCE.prism.glyph}`;

export const saveAsk = g => (g.ask ? { fam: g.ask.fam, i: g.ask.i } : null);
/** After every family is loaded. A site already spent, or junk (B-037): no ask, no pay. `say`: seconds the hint slot still owes it. */
export function loadAsk(g, raw) { g.ask = raw && typeof raw === 'object' && askable(g, raw.fam, raw.i) ? { fam: raw.fam, i: raw.i, say: 0 } : null; }
export const makeAsk = (fam, i) => ({ fam, i, say: ASK_SAY_S });
