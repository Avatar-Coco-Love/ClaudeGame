// S-117a light roads (D-479): two Beacons ≤ ROAD_LINK cells apart join when the straight line between their cells crosses only
// open floor; a Beacon joins the Nexus when that line reaches its ring (≤ ROAD_LINK cells from the ring). On a link of a chain
// that reaches the Nexus the core flies ROAD_SPEED × faster (eased); a chain that doesn't shows dim and gives nothing.
// All of it is derived from `game.beacons` and the cells, so nothing is saved. `roadGraph` rebuilds only when the set of
// Beacons differs from the last one built, or a cell on or beside a possible link changed (the world's listeners).
// S-118a1 (D-487): an old work's posts and machine are nodes too (work.js); `l.bc`: a Beacon stands at an end. A work's own links say and
// join nothing, and show only once both ends are seen. When a chain joins its machine and outermost post the work wakes.
// S-118a2 (D-491): an awake work's machine is a source beside the Nexus's ring: every chain that holds one is lit and fast.
// S-117d (D-485): `roadPreview` is the line a Beacon laid here would make, and the cells in the way of one that is still dark.
import { CELL, T, NEXUS_RADIUS, BEACON_GAP, BEACON_RGB } from './config.js';
import { placeKind, placeRefusal } from './craft.js';
import { liftKind } from './placeui.js';
import { workNodes, joined, wake } from './work.js';
import { ROAD_LINK, ROAD_SPEED, ROAD_EASE_S, ROAD_W, BOLIDE_LINE, BOLIDE_TAUT, BOLIDE_K } from './config-2.js';

const EPS = 1e-6;
// A tow lags 2v / √K behind its point (bolide.js): past this speed the line would go taut and jerk the core back.
const TOW_MAX = 0.95 * (BOLIDE_TAUT - BOLIDE_LINE) * CELL * Math.sqrt(BOLIDE_K) / 2;

export function makeRoad(game) {
  const R = { links: [], powered: new Set(), ids: null, watch: new Set(), dirty: false, builds: 0, k: 0, join: null, told: { on: false, dim: false }, say: '',
    nodes: [], lit: [], wake: [], chain: new Map(), pv: { lines: [], cell: -1, lay: false, dark: null, builds: -1, watch: new Set(), edge: [], dirty: false, n: 0 } };
  game.world.listeners.push((x, y) => { if (R.watch.has(game.world.idx(x, y))) R.dirty = true; if (R.pv.watch.has(game.world.idx(x, y))) R.pv.dirty = true; });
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

/** Where the straight line from (x, y) meets the Nexus's ring. */
const ringPoint = (n, x, y, d) => ({ x: n.x + (x - n.x) * NEXUS_RADIUS / d, y: n.y + (y - n.y) * NEXUS_RADIUS / d });

function build(game, R) {
  const w = game.world, n = game.nexus, bc = game.beacons, bs = [...bc, ...workNodes(game).filter(q => !bc.some(b => b.i === q.i))], links = [], adj = bs.map(() => []), old = new Set(R.links.map(l => l.key)), first = !R.ids, lit = R.powered.size;
  R.watch = new Set(); R.ids = bc.map(b => b.i); R.nodes = bs; R.dirty = false; R.builds++;
  const line = (a, b, x1, y1) => {
    const cells = lineCells(w, a.x, a.y, x1, y1);
    for (const c of cells) R.watch.add(c);
    if (!cells.every(c => w.cells[c] === T.EMPTY)) return false;
    links.push({ key: b ? `${Math.min(a.i, b.i)}-${Math.max(a.i, b.i)}` : `${a.i}`, a: a.i, x0: a.x, y0: a.y, x1, y1, on: false, cells, bc: !a.work || (!!b && !b.work), ends: b ? [a, b] : [a] });
    return true;
  };
  R.powered = new Set(); const queue = []; // in the order the light reaches them
  bs.forEach((a, i) => {
    const d = Math.hypot(a.x - n.x, a.y - n.y), q = ringPoint(n, a.x, a.y, d);
    if (d <= NEXUS_RADIUS + ROAD_LINK * CELL + EPS && d > NEXUS_RADIUS && line(a, null, q.x, q.y)) { R.powered.add(a.i); queue.push(i); }
    for (let j = i + 1; j < bs.length; j++) {
      const b = bs[j];
      if (Math.hypot(a.x - b.x, a.y - b.y) <= ROAD_LINK * CELL + EPS && line(a, b, b.x, b.y)) { adj[i].push(j); adj[j].push(i); }
    }
  });
  R.chain = new Map();
  bs.forEach((b, i) => { if (R.chain.has(b.i)) return; for (const todo = [i]; todo.length;) { const k = todo.pop(); if (!R.chain.has(bs[k].i)) { R.chain.set(bs[k].i, i); todo.push(...adj[k]); } } });
  R.links = links;
  R.wake = game.works.sites.filter(s => joined(s, R.chain));
  // One about to wake counts at once, so the join that wakes it reads as a lit road, not as one still short of the Nexus.
  bs.forEach((b, i) => { if (b.work && b === b.work.machine && (b.work.awake || R.wake.includes(b.work)) && !R.powered.has(b.i)) { R.powered.add(b.i); queue.push(i); } });
  for (let k = 0; k < queue.length; k++) for (const j of adj[queue[k]]) if (!R.powered.has(bs[j].i)) { R.powered.add(bs[j].i); queue.push(j); }
  R.lit = queue.map(i => bs[i]); // S-117b: what power.js measures from
  const rank = new Map(queue.map((i, k) => [bs[i].i, k]));
  for (const l of links) { // both ends of a link are in one chain; lit, (x1, y1) is the end nearer its source
    l.on = R.powered.has(l.a);
    if (l.on && l.ends[1] && rank.get(l.ends[0].i) < rank.get(l.ends[1].i)) [l.x0, l.y0, l.x1, l.y1] = [l.x1, l.y1, l.x0, l.y0];
  }
  if (first) { R.told.on = links.some(l => l.on); R.told.dim = links.some(l => l.bc); } // a loaded world with a road needs no telling
  else if (links.some(l => l.bc && !old.has(l.key))) R.join = links.some(l => l.on && !old.has(l.key)) || (links.some(l => l.on) && !lit) ? 'on' : 'dim';
}

/** { links: [{ x0, y0, x1, y1, on }], powered: Set of Beacon cells } as of now. */
export function roadGraph(game) {
  const R = game.road, bs = game.beacons;
  if (R.dirty || !R.ids || R.ids.length !== bs.length || bs.some((b, k) => b.i !== R.ids[k])) build(game, R);
  return R;
}

/** S-117d: how far along (0…1) the segment enters cell (cx, cy). */
function enters(x0, y0, x1, y1, cx, cy) {
  let t = 0;
  for (const [p, d, c] of [[x0, x1 - x0, cx], [y0, y1 - y0, cy]]) if (d) t = Math.max(t, Math.min((c * CELL - p) / d, ((c + 1) * CELL - p) / d));
  return Math.min(1, t);
}

/** S-117d: the lines to show now, [{ x0, y0, x1, y1, open, blocks }]. Where a Beacon would be laid: its ≤ 3 nearest links
 *  (`open`: it would join). By a laid Beacon that is dark (≤ BEACON_GAP cells): its line to the ring or a lit Beacon, else to
 *  the nearest one outside its chain. `blocks`: the solid cells on it; at an unexplored cell the line stops, so it tells
 *  nothing the player hasn't seen; nor does it point at an old work's post still unseen (S-118a1). Worked out anew only when the core's cell, what is carried, the roads or a cell on it change. */
export function roadPreview(game) {
  const R = roadGraph(game), V = R.pv, w = game.world, n = game.nexus, p = game.player, bs = game.beacons, cx = Math.floor(p.x / CELL), cy = Math.floor(p.y / CELL);
  const home = game.inNexus(), lay = !home && placeKind(game) === 'beacon' && !liftKind(game) && !placeRefusal(game, 'beacon');
  let dark = null, best = BEACON_GAP * CELL + EPS;
  if (!home) for (const b of bs) { const d = R.powered.has(b.i) ? Infinity : Math.hypot(b.x - p.x, b.y - p.y); if (d <= best) { best = d; dark = b; } }
  const cell = w.idx(cx, cy);
  if (!V.dirty && V.cell === cell && V.lay === lay && V.dark === dark && V.builds === R.builds && !V.edge.some(i => w.explored[i])) return V.lines;
  Object.assign(V, { lines: [], cell, lay, dark, builds: R.builds, watch: new Set(), edge: [], dirty: false }); V.n++;
  const reach = ROAD_LINK * CELL + EPS;
  const from = (x, y) => { // every end in reach, the ring's too, nearest first
    const known = R.nodes.filter(b => { if (!b.work || w.explored[b.i]) return true; if (Math.hypot(b.x - x, b.y - y) <= reach) V.edge.push(b.i); return false; });
    const d = Math.hypot(x - n.x, y - n.y), ends = known.map(b => ({ b, x: b.x, y: b.y, d: Math.hypot(b.x - x, b.y - y) }));
    if (d > NEXUS_RADIUS) ends.push({ b: null, ...ringPoint(n, x, y, d), d: d - NEXUS_RADIUS });
    return ends.filter(e => e.d <= reach && e.d > 0).sort((a, b) => a.d - b.d);
  };
  const show = (x0, y0, e) => {
    const cells = lineCells(w, x0, y0, e.x, e.y), cut = cells.findIndex(c => !w.explored[c]), seen = cut < 0 ? cells : cells.slice(0, cut);
    const blocks = seen.filter(c => w.cells[c] !== T.EMPTY), t = cut < 0 ? 1 : enters(x0, y0, e.x, e.y, cells[cut] % w.w, Math.floor(cells[cut] / w.w));
    for (const c of seen) V.watch.add(c);
    if (cut >= 0) V.edge.push(cells[cut]);
    V.lines.push({ x0, y0, x1: x0 + (e.x - x0) * t, y1: y0 + (e.y - y0) * t, open: cut < 0 && !blocks.length, blocks });
  };
  if (lay) { const x = (cx + 0.5) * CELL, y = (cy + 0.5) * CELL; for (const e of from(x, y).slice(0, 3)) show(x, y, e); }
  if (dark) {
    const ends = from(dark.x, dark.y).filter(e => !e.b || R.chain.get(e.b.i) !== R.chain.get(dark.i)), e = ends.find(q => !q.b || R.powered.has(q.b.i)) || ends[0];
    if (e) show(dark.x, dark.y, e);
  }
  return V.lines;
}

/** A link was made since the last look: say so the first time in a world (a lit road; a chain still short of the Nexus). An old
 *  work the chains now join wakes here, once a frame at most, so its pay and its state are always saved together. */
export function roadJoined(game) {
  const R = roadGraph(game), j = R.join;
  R.join = null;
  if (j && !R.told[j]) { R.told[j] = true; R.say = j === 'on' ? 'Joined: fly faster along the light' : 'Joined. Lead the light to the Nexus to use it'; game.notify('road'); }
  for (const s of R.wake.splice(0)) { wake(game, s); R.dirty = true; }
  return !!j;
}

/** On a powered link (S-118a2: an awake old work's lane too): the core's centre within ROAD_W cells of it. */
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

/** S-118a1: a line shows once the old work's nodes at its ends are seen. */
const shown = (g, l) => l.ends.every(q => !q.work || g.world.explored[q.i]);

/** World pass, on the floor under the Beacons: a thin line in a soft glow; lit, sparks run out along it (still under reduced motion). */
export function drawRoads(r, ctx, left, top, vw, vh) {
  const { links } = roadGraph(r.game);
  if (!links.length) return;
  const run = r.game.motionOn() ? -r.time * 60 : 0;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.strokeStyle = `rgb(${BEACON_RGB})`;
  for (const l of links) {
    if (!shown(r.game, l)) continue;
    if (Math.max(l.x0, l.x1) + 8 < left || Math.min(l.x0, l.x1) - 8 > left + vw || Math.max(l.y0, l.y1) + 8 < top || Math.min(l.y0, l.y1) - 8 > top + vh) continue;
    ctx.beginPath(); ctx.moveTo(l.x1, l.y1); ctx.lineTo(l.x0, l.y0); // from the source's end out
    if (!l.on) { ctx.globalAlpha = 0.22; ctx.lineWidth = 1.5; ctx.stroke(); continue; }
    ctx.globalAlpha = 0.14; ctx.lineWidth = 9; ctx.stroke();
    ctx.globalAlpha = 0.6; ctx.lineWidth = 2; ctx.stroke();
    ctx.globalAlpha = 0.9; ctx.lineWidth = 3; ctx.setLineDash([6, 58]); ctx.lineDashOffset = run; ctx.stroke(); ctx.setLineDash([]);
  }
  ctx.restore();
}

/** S-117d, over the darkness: dotted lines (bright: it would join; dim: something is in the way) and a thin outline on each
 *  cell in the way. No words (D-483). It keeps clear of the core and still. */
export function drawRoadPreview(r, ctx) {
  const lines = roadPreview(r.game);
  if (!lines.length) return;
  const w = r.game.world, cells = new Set();
  ctx.save();
  ctx.strokeStyle = `rgb(${BEACON_RGB})`; ctx.lineCap = 'round'; ctx.lineWidth = 2.5; ctx.setLineDash([0.1, 9]);
  for (const l of lines) {
    for (const c of l.blocks) cells.add(c);
    const d = Math.hypot(l.x1 - l.x0, l.y1 - l.y0), k = Math.min(1, 22 / (d || 1));
    ctx.globalAlpha = l.open ? 0.9 : 0.4;
    ctx.beginPath(); ctx.moveTo(l.x0 + (l.x1 - l.x0) * k, l.y0 + (l.y1 - l.y0) * k); ctx.lineTo(l.x1, l.y1); ctx.stroke();
  }
  ctx.setLineDash([]); ctx.globalAlpha = 0.8; ctx.lineWidth = 1.5; ctx.beginPath();
  for (const c of cells) ctx.rect((c % w.w) * CELL + 2, Math.floor(c / w.w) * CELL + 2, CELL - 4, CELL - 4);
  ctx.stroke(); ctx.restore();
}

/** Both maps, under the marks: the same lines, 1 px, dim while the chain is short of the Nexus. */
export function drawRoadMarks(m, g, sc) {
  const { links } = roadGraph(g);
  if (!links.length) return;
  m.save(); m.strokeStyle = `rgb(${BEACON_RGB})`; m.lineWidth = 1;
  for (const l of links) { if (!shown(g, l)) continue; m.globalAlpha = l.on ? 0.8 : 0.35; m.beginPath(); m.moveTo(l.x0 * sc, l.y0 * sc); m.lineTo(l.x1 * sc, l.y1 * sc); m.stroke(); }
  m.restore();
}
