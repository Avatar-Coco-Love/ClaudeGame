// S-118b the Wanderer (M45, D-495 / D-500): something passes through. Every few minutes of play a large slow star enters near the core and
// crosses in a long curve; rock opens before it, so it leaves a tunnel 2 cells wide. Stay near it for WANDER_KEEP_S in all and it leaves a
// gift on the floor behind it, once; beam it and it dives. It never touches or hurts anything. One rule in Drift and Surge.
// Its whole path is worked out as it enters, clear of every site, so it can't go wrong halfway; no clean path (the core is in
// a site, mostly): it looks again in WANDER_RETRY_S.
// It opens natural rock only (T.ROCK / T.DENSE): ore, woven rock and an open rift's pocket stay standing. Not mined, no yield.
// Never saved: the cells it opened are (as broken ones), a reload mid-visit finds it gone. A due visit waits for a Rift, weather, Wake,
// boss, open sheet or the Nexus ring to be left. `force` 'off' / 'calls' (only callWanderer) is for tools and tests.
import { CELL, T, BORDER, KINDS, NEXUS_RADIUS, VAULT_HALF } from './config.js';
import { WANDER_EVERY_S, WANDER_IN, WANDER_SPEED, WANDER_S, WANDER_NEAR, WANDER_KEEP_S, WANDER_TRIES, WANDER_PASS, WANDER_LOOK, WANDER_CURVE, WANDER_TURN,
  WANDER_CLEAR, WANDER_NEXUS, WANDER_BORE, WANDER_LEAD, WANDER_HIT, WANDER_HURT_S, WANDER_FADE_S, WANDER_RETRY_S, WANDER_PAY, ANTI_R, KNOT_SEAL } from './config-2.js';
import { seededStream } from './world.js';
import { held } from './mods.js';
import { SPIRE_HALF } from './spire.js';

const STEP = 0.5, STEPS = Math.ceil(WANDER_S * WANDER_SPEED / STEP), FAN = [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6].map(k => k * Math.PI / 12);
const GOLDEN = Math.PI * (3 - Math.sqrt(5)), GEODE_REACH = 2;
const gap = rng => WANDER_EVERY_S[0] + rng() * WANDER_EVERY_S[1];

export function makeWander(seed) {
  const rng = seededStream(seed, 'wander');
  return { rng, path: seededStream(seed, 'wander-path'), start: gap(rng), next: 0, visit: null, fresh: true, force: null, last: null, came: 0, lights: [] };
}

/** One byte a cell, 1 = its path may not cross: every site's cells, the Nexus ring, bedrock and Geodes, grown by their margin. */
export function shutCells(game) {
  const w = game.world, W = w.w, out = new Uint8Array(W * W);
  const disc = (x, y, r) => { for (let j = Math.max(0, Math.ceil(y - r)); j <= Math.min(W - 1, y + r); j++) for (let i = Math.max(0, Math.ceil(x - r)); i <= Math.min(W - 1, x + r); i++) if (Math.hypot(i - x, j - y) <= r) out[j * W + i] = 1; };
  const box = (s, half) => { const h = Math.ceil(half + WANDER_CLEAR); for (let j = Math.max(0, s.y - h); j <= Math.min(W - 1, s.y + h); j++) for (let i = Math.max(0, s.x - h); i <= Math.min(W - 1, s.x + h); i++) out[j * W + i] = 1; };
  const cells = list => { for (const c of list) disc(c % W, Math.floor(c / W), WANDER_CLEAR); };
  for (const v of w.allVaults) box(v, VAULT_HALF);
  for (const s of game.spires) box(s, SPIRE_HALF);
  for (const b of game.bosses.list) box(b, ANTI_R); // the Gyre's lair is the Antipode's too, its widest
  for (const s of game.anomaly.sites) disc(s.x, s.y, WANDER_CLEAR);
  for (const s of game.vents.sites) disc(s.x, s.y, WANDER_CLEAR);
  for (const s of game.seeps.sites) disc(s.x, s.y, WANDER_CLEAR + 1);
  for (const s of game.knots.sites) box(s, KNOT_SEAL);
  for (const s of game.bolides.sites) { box(s, 1); if (s.on) disc(Math.floor(s.b.x / CELL), Math.floor(s.b.y / CELL), WANDER_CLEAR); }
  for (const f of [game.chords, game.gel, game.tempers, game.seams, game.works]) for (const s of f.sites) cells(s.cells);
  for (const q of game.geodes) box({ x: q.i % W, y: Math.floor(q.i / W) }, GEODE_REACH);
  disc(w.cx - 0.5, w.cy - 0.5, NEXUS_RADIUS / CELL + WANDER_NEXUS);
  return out;
}

/** The whole path for a core at (px, py) cells: [[x, y] every STEP cells], or null. `rand`: 2 draws, whatever it finds. */
export function planPath(game, px, py, rand) {
  const W = game.world.w, shut = shutCells(game), a0 = rand() * Math.PI * 2, h0 = rand() < 0.5 ? 1 : -1, lo = BORDER + WANDER_CLEAR, hi = W - lo;
  const clear = (x, y) => x >= lo && y >= lo && x < hi && y < hi && !shut[Math.floor(y) * W + Math.floor(x)];
  const free = (x, y, d, far) => { for (let s = STEP; s <= far; s += STEP) if (!clear(x + Math.cos(d) * s, y + Math.sin(d) * s)) return false; return true; };
  for (let t = 0; t < WANDER_TRIES; t++) {
    const a = a0 + t * GOLDEN, hand = t % 2 ? -h0 : h0, pts = [[px + Math.cos(a) * WANDER_IN, py + Math.sin(a) * WANDER_IN]];
    // the point it aims for lies WANDER_PASS cells to one side of the core; past it, it bends back round the core's side
    const tx = px - Math.sin(a) * hand * WANDER_PASS, ty = py + Math.cos(a) * hand * WANDER_PASS;
    let [x, y] = pts[0], dir = Math.atan2(ty - y, tx - x), passed = false, near = Infinity;
    if (!clear(x, y)) continue;
    while (pts.length <= STEPS) {
      passed = passed || Math.cos(Math.atan2(ty - y, tx - x) - dir) <= 0 || Math.hypot(tx - x, ty - y) < 1;
      const want = passed ? dir + hand * WANDER_CURVE * STEP : Math.atan2(ty - y, tx - x), off = FAN.find(o => free(x, y, want + o, WANDER_LOOK)) ?? FAN.find(o => free(x, y, want + o, WANDER_LOOK / 2));
      if (off === undefined) break;
      const turn = Math.atan2(Math.sin(want + off - dir), Math.cos(want + off - dir)), most = WANDER_TURN * STEP;
      dir += Math.max(-most, Math.min(most, turn)); x += Math.cos(dir) * STEP; y += Math.sin(dir) * STEP;
      if (!clear(x, y)) break;
      pts.push([x, y]); near = Math.min(near, Math.hypot(x - px, y - py));
    }
    if (pts.length > STEPS && near <= WANDER_NEAR) return pts;
  }
  return null;
}

/** A point `s` cells along the path, in cells. */
function along(pts, s) {
  const k = Math.max(0, Math.min(pts.length - 1, s / STEP)), i = Math.min(pts.length - 2, Math.floor(k)), f = k - i, [ax, ay] = pts[i], [bx, by] = pts[i + 1];
  return [ax + (bx - ax) * f, ay + (by - ay) * f];
}

/** It enters now, if a clean path exists. */
export function callWanderer(game) {
  const W = game.wander, p = game.player, pts = planPath(game, p.x / CELL, p.y / CELL, W.path);
  if (!pts) return false;
  W.visit = { pts, s: 0, cut: 0, x: pts[0][0] * CELL, y: pts[0][1] * CELL, age: 0, near: 0, close: false, hurt: 0, paid: false, gone: null, why: '' };
  W.came++;
  return true;
}

/** Whatever else is going on goes first: a visit due meanwhile waits. */
const waits = (game, sheet) => sheet || game.inNexus() || !!game.rift.open || !!game.weather.kind || held(game) || !!game.endSeq || !!game.bossAwake;

function bore(game, x, y) {
  const w = game.world, R = WANDER_BORE;
  for (let j = Math.floor(y - R); j <= y + R; j++) for (let i = Math.floor(x - R); i <= x + R; i++) {
    const t = w.get(i, j);
    if ((t !== T.ROCK && t !== T.DENSE) || Math.hypot(i + 0.5 - x, j + 0.5 - y) > R) continue;
    if (game.geodes.some(q => Math.max(Math.abs(q.i % w.w - i), Math.abs(Math.floor(q.i / w.w) - j)) <= GEODE_REACH)) continue; // set down in its way
    const edge = w.look(i, j, t).edge;
    w.destroy(i, j);
    if (game.motionOn()) game.burst((i + 0.5) * CELL, (j + 0.5) * CELL, 3, edge, 90);
  }
}

/** Seconds of this frame's own beam on it: `dt` while a ray crosses its body, all it takes for a Pulse burst. Weave lays rock: not a beam. */
function beamed(game, v, dt) {
  const b = game.beam, on = (l) => {
    const dx = l.ex - l.ox, dy = l.ey - l.oy, k = Math.max(0, Math.min(1, ((v.x - l.ox) * dx + (v.y - l.oy) * dy) / (dx * dx + dy * dy || 1)));
    return Math.hypot(l.ox + dx * k - v.x, l.oy + dy * k - v.y) <= WANDER_HIT * CELL;
  };
  if (b.flashLine && b.flash > 0 && b.flash === b.flashMax && on(b.flashLine)) return WANDER_HURT_S;
  return b.on && game.beamMode !== 'weave' && b.rays.some(on) ? dt : 0;
}

/** The gift, on open floor behind it (ore may stand in the tunnel): kept pickups, which a save holds. */
function give(game, v) {
  const w = game.world, open = s => { const [x, y] = along(v.pts, s); return w.get(Math.floor(x), Math.floor(y)) === T.EMPTY ? [x, y] : null; };
  let at = null; for (let s = v.s - 1; !at && s >= 0; s -= STEP) at = open(s);
  const [x, y] = at || [game.player.x / CELL, game.player.y / CELL], pay = WANDER_PAY[w.ring(Math.floor(x), Math.floor(y))];
  v.paid = true; game.wander.last = { ...pay };
  for (const kind of KINDS) for (let n = 0; n < (pay[kind] || 0); n++) game.spawnPickup(x * CELL, y * CELL, kind, true);
  game.audio.wanderGift(); game.notify('wander');
}

const leave = (v, why) => { if (v.gone === null) { v.gone = 0; v.why = why; v.close = false; } };

/** Once a frame, after the beam and the other events. `sheet`: a Nexus sheet is open (the world runs on under it). */
export function updateWander(game, dt, sheet = false) {
  const W = game.wander, t = game.stats.time;
  if (!Number.isFinite(t) || game.tutorial) return;
  if (W.force === 'off') { W.visit = null; return; }
  if (W.fresh) { W.fresh = false; while (t >= W.start) W.start += gap(W.rng); } // a reload: those before now are over
  const v = W.visit;
  if (!v) {
    if (W.force === 'calls' || t < Math.max(W.start, W.next) || waits(game, sheet)) return;
    if (!callWanderer(game)) { W.next = t + WANDER_RETRY_S; return; }
    while (W.start <= t) W.start += gap(W.rng);
    return;
  }
  v.age += dt;
  if (v.gone !== null) { v.gone += dt; if (v.gone >= WANDER_FADE_S) W.visit = null; return; }
  v.s += WANDER_SPEED * dt;
  for (const end = v.s + WANDER_LEAD; v.cut <= end; v.cut += STEP / 2) bore(game, ...along(v.pts, v.cut));
  const [x, y] = along(v.pts, v.s); v.x = x * CELL; v.y = y * CELL;
  const p = game.player;
  v.close = Math.hypot(p.x - v.x, p.y - v.y) <= WANDER_NEAR * CELL;
  const hit = beamed(game, v, dt); v.hurt = hit ? v.hurt + hit : Math.max(0, v.hurt - dt);
  if (v.hurt >= WANDER_HURT_S) { leave(v, 'beam'); game.audio.wanderDive(); if (!v.paid) game.notify('wander-dive'); return; }
  if (v.close && !v.paid && (v.near += dt) >= WANDER_KEEP_S) give(game, v);
  if (v.s >= WANDER_S * WANDER_SPEED || held(game) || game.endSeq || game.bossAwake) leave(v, 'end');
}
