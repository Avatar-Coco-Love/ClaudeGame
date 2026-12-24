// S-117a light roads (D-479): two Beacons ≤ ROAD_LINK cells apart join when the straight line between their cells crosses only
// open floor; a Beacon joins the Nexus when that line reaches its ring (≤ ROAD_LINK cells from the ring). On a link of a chain
// that reaches the Nexus the core flies ROAD_SPEED × faster (eased); a chain that doesn't shows dim and gives nothing.
// All of it is derived from `game.beacons` and the cells, so nothing is saved. `roadGraph` rebuilds only when the set of
// Beacons differs from the last one built, or a cell on or beside a possible link changed (the world's listeners).
import { CELL, T, NEXUS_RADIUS, BEACON_RGB } from './config.js';
import { ROAD_LINK, ROAD_SPEED, ROAD_EASE_S, ROAD_W, BOLIDE_LINE, BOLIDE_TAUT, BOLIDE_K } from './config-2.js';

const EPS = 1e-6;
// A tow lags 2v / √K behind its point (bolide.js): past this speed the line would go taut and jerk the core back.
const TOW_MAX = 0.95 * (BOLIDE_TAUT - BOLIDE_LINE) * CELL * Math.sqrt(BOLIDE_K) / 2;

export function makeRoad(game) {
  const R = { links: [], powered: new Set(), ids: null, watch: new Set(), dirty: false, builds: 0, k: 0, join: null, told: { on: false, dim: false }, say: '' };
  game.world.listeners.push((x, y) => { if (R.watch.has(game.world.idx(x, y))) R.dirty = true; });
  return R;
}

/** Every cell the segment (px) crosses; where it passes exactly through a corner, the two cells beside it count too (the core
 *  can't fly between two rocks that touch at a corner). */
export function lineCells(w, x0, y0, x1, y1) {
  let x = Math.floor(x0 / CELL), y = Math.floor(y0 / CELL);
  const ex = Math.floor(x1 / CELL), ey = Math.floor(y1 / CELL), dx = x1 - x0, dy = y1 - y0, sx = Math.sign(dx), sy = Math.sign(dy);
  const at = (p, d, c) => d > 0 ? ((c + 1) * CELL - p) / d : d < 0 ? (c * CELL - p) / d : Infinity;
  const out = [w.idx(x, y)];
  for (let guard = 0; (x !== ex || y !== ey) && guard < 200; guard++) {
    const tx = at(x0, dx, x), ty = at(y0, dy, y);
    if (Math.min(tx, ty) > 1 - EPS) break; // it ends on this cell's edge
    if (Math.abs(tx - ty) < EPS) { out.push(w.idx(x + sx, y), w.idx(x, y + sy)); x += sx; y += sy; } else if (tx < ty) x += sx; else y += sy;
    out.push(w.idx(x, y));
  }
  return out;
}

function build(game, R) {
  const w = game.world, n = game.nexus, bs = game.beacons, links = [], adj = bs.map(() => []), old = new Set(R.links.map(l => l.key)), first = !R.ids, lit = R.powered.size;
  R.watch = new Set(); R.ids = bs.map(b => b.i); R.dirty = false; R.builds++;
  const line = (a, b, x1, y1) => {
    const cells = lineCells(w, a.x, a.y, x1, y1);
    for (const c of cells) R.watch.add(c);
    if (!cells.every(c => w.cells[c] === T.EMPTY)) return false;
    links.push({ key: b ? `${Math.min(a.i, b.i)}-${Math.max(a.i, b.i)}` : `${a.i}`, a: a.i, x0: a.x, y0: a.y, x1, y1, on: false });
    return true;
  };
  R.powered = new Set(); const queue = [];
  bs.forEach((a, i) => {
    const d = Math.hypot(a.x - n.x, a.y - n.y);
    if (d <= NEXUS_RADIUS + ROAD_LINK * CELL + EPS && d > NEXUS_RADIUS && line(a, null, n.x + (a.x - n.x) * NEXUS_RADIUS / d, n.y + (a.y - n.y) * NEXUS_RADIUS / d)) { R.powered.add(a.i); queue.push(i); }
    for (let j = i + 1; j < bs.length; j++) {
      const b = bs[j];
      if (Math.hypot(a.x - b.x, a.y - b.y) <= ROAD_LINK * CELL + EPS && line(a, b, b.x, b.y)) { adj[i].push(j); adj[j].push(i); }
    }
  });
  while (queue.length) for (const j of adj[queue.pop()]) if (!R.powered.has(bs[j].i)) { R.powered.add(bs[j].i); queue.push(j); }
  for (const l of links) l.on = R.powered.has(l.a); // both ends of a link are in one chain
  R.links = links;
  if (first) { R.told.on = links.some(l => l.on); R.told.dim = links.length > 0; } // a loaded world with a road needs no telling
  else if (links.some(l => !old.has(l.key))) R.join = links.some(l => l.on && !old.has(l.key)) || (links.some(l => l.on) && !lit) ? 'on' : 'dim';
}

/** { links: [{ x0, y0, x1, y1, on }], powered: Set of Beacon cells } as of now. */
export function roadGraph(game) {
  const R = game.road, bs = game.beacons;
  if (R.dirty || !R.ids || R.ids.length !== bs.length || bs.some((b, k) => b.i !== R.ids[k])) build(game, R);
  return R;
}

/** A link was made since the last look: say so the first time in a world (a lit road; a chain still short of the Nexus). */
export function roadJoined(game) {
  const R = roadGraph(game), j = R.join;
  R.join = null;
  if (j && !R.told[j]) { R.told[j] = true; R.say = j === 'on' ? 'Joined: fly faster along the light' : 'Joined. Lead the light to the Nexus to use it'; game.notify('road'); }
  return !!j;
}

/** On a powered link: the core's centre within ROAD_W cells of it. */
export function onRoad(game, x = game.player.x, y = game.player.y) {
  const r = ROAD_W * CELL;
  return roadGraph(game).links.some(l => {
    if (!l.on) return false;
    const dx = l.x1 - l.x0, dy = l.y1 - l.y0, t = Math.max(0, Math.min(1, ((x - l.x0) * dx + (y - l.y0) * dy) / (dx * dx + dy * dy || 1)));
    return Math.hypot(x - l.x0 - dx * t, y - l.y0 - dy * t) <= r;
  });
}

/** Once a frame before the core moves: its speed with the road's share eased in. A tow is sped up only as far as its line holds. */
export function roadSpeed(game, speed, dt) {
  const R = game.road, step = dt / ROAD_EASE_S;
  if (roadJoined(game)) game.audio.beacon(true); // the last rock on the line went
  R.k = onRoad(game) ? Math.min(1, R.k + step) : Math.max(0, R.k - step);
  const v = speed * (1 + (ROAD_SPEED - 1) * R.k);
  return game.bolides && game.bolides.latched >= 0 ? Math.max(speed, Math.min(v, TOW_MAX)) : v;
}

/** World pass, on the floor under the Beacons: a thin line in a soft glow; lit, sparks run out along it (still under reduced motion). */
export function drawRoads(r, ctx, left, top, vw, vh) {
  const { links } = roadGraph(r.game);
  if (!links.length) return;
  const run = r.game.motionOn() ? -r.time * 60 : 0;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.strokeStyle = `rgb(${BEACON_RGB})`;
  for (const l of links) {
    if (Math.max(l.x0, l.x1) + 8 < left || Math.min(l.x0, l.x1) - 8 > left + vw || Math.max(l.y0, l.y1) + 8 < top || Math.min(l.y0, l.y1) - 8 > top + vh) continue;
    ctx.beginPath(); ctx.moveTo(l.x1, l.y1); ctx.lineTo(l.x0, l.y0); // from the Nexus end out
    if (!l.on) { ctx.globalAlpha = 0.22; ctx.lineWidth = 1.5; ctx.stroke(); continue; }
    ctx.globalAlpha = 0.14; ctx.lineWidth = 9; ctx.stroke();
    ctx.globalAlpha = 0.6; ctx.lineWidth = 2; ctx.stroke();
    ctx.globalAlpha = 0.9; ctx.lineWidth = 3; ctx.setLineDash([6, 58]); ctx.lineDashOffset = run; ctx.stroke(); ctx.setLineDash([]);
  }
  ctx.restore();
}

/** Both maps, under the marks: the same lines, 1 px, dim while the chain is short of the Nexus. */
export function drawRoadMarks(m, g, sc) {
  const { links } = roadGraph(g);
  if (!links.length) return;
  m.save(); m.strokeStyle = `rgb(${BEACON_RGB})`; m.lineWidth = 1;
  for (const l of links) { m.globalAlpha = l.on ? 0.8 : 0.35; m.beginPath(); m.moveTo(l.x0 * sc, l.y0 * sc); m.lineTo(l.x1 * sc, l.y1 * sc); m.stroke(); }
  m.restore();
}
