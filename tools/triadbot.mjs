// S-103d (D-405): surgebot's `triad` route, one frame per call. Wake it (stand within BOSS_WAKE_R − 2 of the lair centre),
// then keep the Heart in a band TRIAD_R + 1.2 … TRIAD_R + 3 cells off: Drift herds (closes in, so the Heart flees uphill
// into a dead end, where rock cuts its tethers), Surge backs off down its own lane when the Heart comes closer than the
// band (it follows into the tunnel). Either way the beam goes to a live ember in reach first, then the nearest open Node
// (or the bare Heart) in sight and in range; a linked Node is never aimed at (it takes 0). No retreat (the boss route's rule).
import { CELL, T, BOSS_WAKE_R } from '../src/config.js';
import { TRIAD_R, TRIAD_LEASH } from '../src/config-2.js';

const STALL_S = 8, OPEN_STALL_S = 20, EDGE_S = 10, ROCK_LANE = 5, COOL = 60, FIGHT_PX = 160, DIG_PX = 1000, LO = TRIAD_R + 1.2, HI = TRIAD_R + 3;

export function triadBrain({ g, drive, tick, setGoal, cellOf, cx, cy, skip, wall }) {
  const w = g.world, W = w.w, p = g.player, tr = g.triad, surge = g.mode === 'surge';
  const seen = e => { const dx = e.x - p.x, dy = e.y - p.y, d = Math.hypot(dx, dy);
    return d > 1e-6 && d <= g.beamRange() && !w.raycast(p.x, p.y, dx / d, dy / d, Math.max(0, d - e.r)); };
  /** What to beam: an ember in reach, else the nearest open piece in sight (null: hold fire). */
  const aim = () => {
    let best = null, bd = FIGHT_PX;
    for (const b of g.bolts) { const d = Math.hypot(b.x - p.x, b.y - p.y); if (b.hp > 0 && d < bd) { bd = d; best = b; } }
    if (best) return best;
    bd = Infinity;
    const bare = !tr.nodes.some(n => n.alive), pieces = bare ? [tr.heart] : tr.nodes.filter(n => n.alive && n.open);
    const dig = surge ? 0 : DIG_PX; // Drift: one behind rock (in range) too, the beam cuts toward it; Surge keeps its lane narrow
    for (const q of pieces) { const d = Math.hypot(q.x - p.x, q.y - p.y) + (seen(q) ? 0 : dig + Infinity * !dig); if (d < bd && d <= g.beamRange() + dig) { bd = d; best = q; } }
    return best;
  };
  /** The Heart's open region: cells reachable from it over open cells (4-way, inside the leash box), rebuilt per Heart step. */
  let rk = '', reg = null, dir = null, lastHp = -1, calm = 0, jump = null, jumpKey = '', still = 0, was = '', flank = null;
  const region = () => {
    const k = `${tr.hx},${tr.hy},${w.breaks}`; if (k === rk) return reg; rk = k; reg = new Set([tr.hy * W + tr.hx]);
    const q = [tr.hy * W + tr.hx], L = 2 * TRIAD_LEASH;
    for (let n = 0; n < q.length; n++) for (const j of [q[n] + 1, q[n] - 1, q[n] + W, q[n] - W])
      if (!reg.has(j) && w.cells[j] === T.EMPTY && Math.abs(j % W - tr.hx) <= L && Math.abs(((j / W) | 0) - tr.hy) <= L) { reg.add(j); q.push(j); }
    return reg;
  };
  /** In the region or a solid cell beside it (one dig extends the lane): the bot stays joined to the Heart. */
  const joined = i => { const R = region(); if (w.ring(i % W, (i / W) | 0) !== tr.ring) return false; return R.has(i) || (w.cells[i] !== T.EMPTY && (R.has(i + 1) || R.has(i - 1) || R.has(i + W) || R.has(i - W))); };
  // A goal with no path (a full-map search) is not retried for COOL frames: the bot holds and beams meanwhile.
  let f = 0; const cool = new Map();
  const go = (key, fn, a) => {
    if (cool.get(key) > f) { tick(p, null, a); return false; }
    setGoal(key, fn); const r = drive(a); if (r === 'skip') { skip(); cool.set(key, f + COOL); } return r !== 'skip';
  };
  const leashed = (x, y) => Math.max(Math.abs(x - tr.cx), Math.abs(y - tr.cy)) <= TRIAD_LEASH - 3 && w.ring(x, y) === tr.ring && !wall.has(w.get(x, y));
  /** Audit 430: the direction (never toward the Heart) whose ray meets rock soonest with ROCK_LANE more cells of leash behind it, or null: in an open
   *  cave a lane straight away from the Heart ran to and fro over bare floor for the whole fight (15 of 96 Surge runs never got it down). */
  const toRock = (x, y, ax, ay) => {
    let best = null, bn = Infinity;
    for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      if (d[0] * ax + d[1] * ay < 0) continue;
      for (let n = 1; n < bn && leashed(x + d[0] * (n + ROCK_LANE), y + d[1] * (n + ROCK_LANE)); n++) if (w.get(x + d[0] * n, y + d[1] * n) !== T.EMPTY) { bn = n; best = d; }
    }
    return best;
  };
  /** Surge lure: the next cell of a straight 1-cell lane away from the Heart (turning at the leash / ring), or -1. */
  const laneStep = (x, y) => {
    const ax = x - tr.hx, ay = y - tr.hy, away = Math.abs(ax) >= Math.abs(ay) ? [Math.sign(ax) || 1, 0] : [0, Math.sign(ay) || 1];
    if (!dir || dir[0] * ax + dir[1] * ay < 0) dir = toRock(x, y, ax, ay) || away;
    for (const d of [dir, [dir[1], dir[0]], [-dir[1], -dir[0]]]) if (leashed(x + d[0], y + d[1]) && (x + d[0] - tr.hx) * d[0] + (y + d[1] - tr.hy) * d[1] >= 0) { dir = d; return (y + d[1]) * W + x + d[0]; }
    dir = null; return -1;
  };
  /** Rock within the Nodes' ring: the lane should be cutting tethers here. */
  const cramped = (x, y) => { const R = Math.ceil(TRIAD_R); for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (w.get(x + i, y + j) !== T.EMPTY) return true; return false; };
  return () => {
    f++;
    if (tr.state !== 'live') { // rest / rise: close in on the lair centre, then wait for the tell
      const near = i => w.cells[i] === T.EMPTY && Math.hypot(i % W - tr.cx, ((i / W) | 0) - tr.cy) <= BOSS_WAKE_R - 2;
      if (near(cellOf(p.x, p.y))) tick(p); else go('triad-wake', near, null);
      return;
    }
    const a = aim(), hx = tr.hx, hy = tr.hy, here = cellOf(p.x, p.y), x = here % W, y = (here / W) | 0;
    const dist = i => Math.hypot(i % W - hx, ((i / W) | 0) - hy), d = dist(here), hold = { x: cx(here), y: cy(here) };
    const band = i => dist(i) >= LO && dist(i) <= HI && joined(i);
    if (a && (a.bolt || seen(a)) && (d >= LO || !tr.links.some(Boolean))) { tick(hold, null, a); return; } // in sight: stand and beam
    const hp = tr.heart.held + tr.nodes.reduce((v, n) => v + (n.alive ? n.held : 0), 0);
    if (hp !== lastHp) { lastHp = hp; calm = 0; } else calm += 1 / 60;
    if (surge && calm > (cramped(hx, hy) ? STALL_S : OPEN_STALL_S) && !jump) { // no hit for STALL_S: cross the lair to its far side and start a new lane there
      const jx = Math.max(tr.cx - TRIAD_LEASH + 3, Math.min(tr.cx + TRIAD_LEASH - 3, 2 * tr.cx - x)), jy = Math.max(tr.cy - TRIAD_LEASH + 3, Math.min(tr.cy + TRIAD_LEASH - 3, 2 * tr.cy - y));
      jump = i => Math.hypot(i % W - jx, ((i / W) | 0) - jy) <= 3 && leashed(i % W, (i / W) | 0); dir = null; jumpKey = `triad-jump${jx},${jy}`;
    }
    if (jump) { if (jump(here)) { jump = null; calm = 0; } else { if (!go(jumpKey, jump, a)) { jump = null; calm = 0; } return; } }
    if (surge && !a) { // lure: dig on down a straight lane; the Heart follows into the rock, where its tethers cut
      const n = d < HI ? laneStep(x, y) : -1;
      if (n >= 0) go(`triad-lane${n}`, i => i === n, null); else if (d > HI) go(`triad-in${hx},${hy}`, band, null); else tick(hold, null, null);
      return;
    }
    // Audit 430: pressed into an open corner of its leash or ring the Heart has nowhere to flee and no rock to cut a tether: go round it, so it flees back in
    const at = `${hx},${hy}`; if (at !== was || a) { was = at; still = 0; flank = null; } else still += 1 / 60;
    if (still > EDGE_S && !flank) { const ux = hx - x, uy = hy - y; flank = i => dist(i) >= 1.5 && dist(i) <= TRIAD_R + 2 && joined(i) && (i % W - hx) * ux + (((i / W) | 0) - hy) * uy >= dist(i) * Math.hypot(ux, uy) * 0.3; }
    if (flank) { if (flank(here) || !go(`triad-flank${at}`, flank, null)) { if (flank(here)) tick(hold); flank = null; still = 0; } return; }
    if (!a) { go(`triad-herd${hx},${hy}`, i => dist(i) <= TRIAD_R && joined(i), null); return; } // Drift, all linked: press in, it flees to rock
    if (d < LO) go(`triad-back${hx},${hy}`, i => dist(i) >= LO + 1 && joined(i), a);
    else if (d > HI) go(`triad-in${hx},${hy}`, band, a);
    else tick(hold, null, a); // Drift: an open piece behind rock: the beam cuts toward it
  };
}
