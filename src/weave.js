// S-79a Weave beam mode (D-237): the reverse of mining. Intent: held fire in Weave aims at the open cell just before the
// ray's first hit (or the ray's end cell at full range). Realized: every WEAVE_LAY_S that cell becomes T.WOVEN, only if the
// rules allow it (open floor, no body on it, outside the Nexus ring + 1 cell, not in a vault / Spire / boss lair, ◆ carried).
// A woven cell is plain solid rock to bodies, the beam and light; any beam hit opens it with no yield; it opens by itself
// after WEAVE_LIFE_S, and then (S-85, D-264) gives its WEAVE_COST ◆ back to cargo if there is room. Same in Drift and Surge. `game.weave` is never saved (a save reads every woven cell as open).
import { bolideBodies } from './bolide.js';
import { T, CELL, NEXUS_RADIUS, VAULT_HALF, LAIR_HALF, WEAVE_LAY_S, WEAVE_COST, WEAVE_LIFE_S, WEAVE_BLINK_S, WEAVE_MAX,
  WEAVE_RGB, WEAVE_AIM_DEG, RESOURCE } from './config.js';
import { SPIRE_HALF } from './spire.js';
import { beamFoes } from './spitter.js';

const NOSE = 12; // as beam.js: the drawn ray starts at the core's nose

export const emptyWeave = () => ({ live: [], tick: 0, told: false, refused: null, laid: 0 });

/** The refusal hints (main.js toasts one per hold). */
export const WEAVE_REFUSAL = {
  cell: 'No open cell to weave there', body: 'Something is in the way', nexus: 'The Nexus ring stays open',
  site: 'Nothing weaves inside a vault, Spire or lair', shards: `Weaving takes ${WEAVE_COST} ◆ carried`,
};

/** The intent cell for the core's current aim: { x, y } in cells, plus the ray's end in px (for drawing). */
export function weaveAim(game) {
  const p = game.player, w = game.world, dx = Math.cos(p.angle), dy = Math.sin(p.angle), range = game.beamRange() + NOSE;
  const hit = w.raycast(p.x, p.y, dx, dy, range), dist = hit ? Math.max(0, hit.dist - 0.5) : range;
  const ex = p.x + dx * dist, ey = p.y + dy * dist;
  return { x: Math.floor(ex / CELL), y: Math.floor(ey / CELL), ox: p.x + dx * NOSE, oy: p.y + dy * NOSE, ex, ey };
}

const inBox = (x, y, s, half) => Math.abs(x - s.x) <= half && Math.abs(y - s.y) <= half;
function touches(e, x0, y0) { // a body's circle overlaps cell (x0, y0)
  const cx = Math.max(x0 * CELL, Math.min(e.x, (x0 + 1) * CELL)), cy = Math.max(y0 * CELL, Math.min(e.y, (y0 + 1) * CELL));
  return Math.hypot(e.x - cx, e.y - cy) < (e.r || 6);
}

/** Why cell (x, y) cannot be woven now, or null when it can. */
export function weaveRefusal(game, x, y) {
  const w = game.world;
  if (!w.inBounds(x, y) || w.get(x, y) !== T.EMPTY) return 'cell';
  const n = game.nexus;
  if (Math.hypot((x + 0.5) * CELL - n.x, (y + 0.5) * CELL - n.y) < NEXUS_RADIUS + CELL) return 'nexus';
  if (w.vaults.some(v => inBox(x, y, v, VAULT_HALF)) || game.spires.some(s => inBox(x, y, s, SPIRE_HALF))
    || (game.bosses && game.bosses.list.some(B => inBox(x, y, B, LAIR_HALF)))) return 'site';
  const bodies = [game.player, ...beamFoes(game).filter(e => !e.bolt), ...game.pickups];
  if (game.echo) bodies.push(game.echo);
  if (game.bolides) bodies.push(...bolideBodies(game)); // S-92a: never a cell a bolide overlaps (as B-122)
  if (bodies.some(e => touches(e, x, y))) return 'body';
  const i = w.idx(x, y); // B-122: a placed item keeps its cell open (Crafting places only on open floor, craft.js)
  if ([game.beacons, game.relays, game.sinks, game.wards, game.decoys, game.geodes].some(l => l.some(b => b.i === i))) return 'body';
  if (game.cargo.shard < WEAVE_COST) return 'shards';
  return null;
}

function changed(w, x, y) { w.breaks++; w.markDirty(x, y); for (const fn of w.listeners) fn(x, y); }

/** Lay one woven cell at (x, y) (already allowed): pays WEAVE_COST ◆ from cargo; a 25th retires the oldest. */
export function layWoven(game, x, y) {
  const w = game.world, W = game.weave;
  game.cargo.shard -= WEAVE_COST;
  w.cells[w.idx(x, y)] = T.WOVEN; w.damage[w.idx(x, y)] = 0;
  changed(w, x, y);
  W.live.push({ x, y, age: 0 });
  W.laid++;
  while (W.live.length > WEAVE_MAX) openWoven(game, W.live.shift());
}

/** A woven cell opens (its time is up, or it was retired); one already broken is left alone. S-85 (D-264): one whose
 *  time is up (`expired`) refunds WEAVE_COST ◆ to cargo if it has room (a Shard glint, no toast); a retired one does not. */
function openWoven(game, c, expired = false) {
  const w = game.world, i = w.idx(c.x, c.y);
  if (w.cells[i] !== T.WOVEN) return;
  w.cells[i] = T.EMPTY; w.damage[i] = 0;
  changed(w, c.x, c.y);
  if (!expired || game.cargoRoom() < WEAVE_COST) return;
  game.cargo.shard += WEAVE_COST;
  game.burst((c.x + 0.5) * CELL, (c.y + 0.5) * CELL, 6, RESOURCE.shard.color, 60);
  game.audio.pickup('shard');
}

/** castOnce (game.js) in Weave mode, fire held (a release resets the clock there): the realized ray for drawing, and one lay per WEAVE_LAY_S while held. */
export function castWeave(game, dt) {
  const b = game.beam, W = game.weave;
  const a = weaveAim(game);
  b.rays = [{ ox: a.ox, oy: a.oy, ex: a.ex, ey: a.ey, target: null, enemy: null }];
  b.ex = a.ex; b.ey = a.ey; b.target = null; b.enemy = null; b.arcs = null;
  const p = game.player; // S-79b (B-121): the lay clock holds until the core faces the aim (a touch press aims and fires at once)
  if (p.aimTo != null && Math.abs(Math.atan2(Math.sin(p.aimTo - p.angle), Math.cos(p.aimTo - p.angle))) > WEAVE_AIM_DEG * Math.PI / 180) return;
  W.tick -= dt;
  if (W.tick > 1e-9) return;
  W.tick += WEAVE_LAY_S;
  if (W.tick < 0) W.tick = WEAVE_LAY_S;
  const why = weaveRefusal(game, a.x, a.y);
  if (why) {
    game.audio.pulseFizzle(); // the soft tick
    W.refused = why;
    if (!W.told) { W.told = true; game.notify('weave-refused'); }
    return;
  }
  layWoven(game, a.x, a.y);
  game.audio.weave();
}

/** onCellBroken (game.js) for a woven cell: a small burst and the rock sound, no yield, not counted as mined. */
export function wovenBroken(game, x, y) {
  game.burst((x + 0.5) * CELL, (y + 0.5) * CELL, 8, `rgb(${WEAVE_RGB})`, 120);
  game.audio.break('rock');
}

/** Each frame: woven cells age; one past WEAVE_LIFE_S opens; one broken by any beam drops off the list. */
export function updateWeave(game, dt) {
  const W = game.weave, w = game.world;
  if (!W.live.length) return;
  for (const c of W.live) c.age += dt;
  W.live = W.live.filter(c => {
    if (w.cells[w.idx(c.x, c.y)] !== T.WOVEN) return false;
    if (c.age >= WEAVE_LIFE_S) { openWoven(game, c, true); return false; }
    return true;
  });
}

/** World pass: each woven cell is a lattice, a square edge and its two diagonals, no fill; it blinks its last
 *  WEAVE_BLINK_S (slower under reduced motion, never off). */
export function drawWoven(r, ctx, left, top, vw, vh) {
  const live = r.game.weave.live;
  if (!live.length) return;
  const slow = !r.game.motionOn(), I = 3;
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const c of live) {
    const x = c.x * CELL, y = c.y * CELL;
    if (x + CELL < left || x > left + vw || y + CELL < top || y > top + vh) continue;
    const left5 = WEAVE_LIFE_S - c.age;
    let k = 1;
    if (left5 < WEAVE_BLINK_S) k = slow ? 0.55 + 0.45 * Math.cos(left5 * Math.PI) : (left5 * 4) % 1 < 0.5 ? 1 : 0.3;
    const path = () => {
      ctx.beginPath();
      ctx.rect(x + I, y + I, CELL - 2 * I, CELL - 2 * I);
      ctx.moveTo(x + I, y + I); ctx.lineTo(x + CELL - I, y + CELL - I);
      ctx.moveTo(x + CELL - I, y + I); ctx.lineTo(x + I, y + CELL - I);
    };
    ctx.globalAlpha = 0.35 * k; ctx.strokeStyle = 'rgb(46,242,255)'; ctx.lineWidth = 5; path(); ctx.stroke();
    ctx.globalAlpha = 0.95 * k; ctx.strokeStyle = `rgb(${WEAVE_RGB})`; ctx.lineWidth = 2; path(); ctx.stroke();
  }
  ctx.restore();
}
