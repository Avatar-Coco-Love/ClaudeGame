// S-129 (F-19, F-24, D-538, D-547) Defend the Nexus: a fight the player starts at the Nexus (defendui.js), the same in Drift and Surge. The Nexus
// sets out a pot of ore; three waves of raiders come up the tunnels the player dug, on a flow field built from the Nexus ring (flow.js `ringField`).
// One that gets in takes a piece and runs back the way it came; shot, its piece returns. What is left after the last wave goes straight into
// the bank. Nothing of the player's is ever at stake. In Surge a raider that touches the core hurts it as a Glitch of its tier; other spawns wait
// (`held`, mods.js). `beamFoes` (spitter.js) adds the raiders, so beam, Arc, Wards and the Echo see them.
// `game.defend` = { held, at, field, last, run }. Saved: `held` (the highest rank held) and `at` (`stats.time` as the last one ended: DEFEND_WAIT_S from
// there; one still running is saved as ended now, so a reload can't skip the wait). `run` ends unpaid on a mode switch, a death, the ending, or after
// DEFEND_AWAY_S out of the Nexus's light. `last` = { why, rank, pay, opened }: what the end's toast says.
import { CELL, T, GLITCH_R, GLITCH_TIER, GLITCH_FADE_S, GLITCH_HIT_CD_S, NEXUS_RADIUS, FLOW_S, RIFT_RGB, TRACER_STEER } from './config.js';
import { DEFEND_RANKS, DEFEND_WAVES, DEFEND_RAIDERS, DEFEND_EVERY_S, DEFEND_TELL_S, DEFEND_SPEED, DEFEND_POT, DEFEND_PIECES, DEFEND_START, DEFEND_CLEAR,
  DEFEND_GRAB, DEFEND_CUT_S, DEFEND_STALL_S, DEFEND_LIFE_S, DEFEND_WAIT_S, DEFEND_AWAY_S } from './config-2.js';
import { makeField, ringField, fieldAt, downhill, ringCells } from './flow.js';
import { collides, moveBody } from './body.js';
import { UNBREAKABLE } from './world.js';

const cellAt = v => Math.floor(v / CELL), mid = c => (c + 0.5) * CELL;

/** From a save, trusted for nothing. `now`: the save's own `stats.time`. */
export function loadDefend(d, now = 0) {
  const o = d && typeof d === 'object' ? d : {};
  return { held: Number.isInteger(o.held) ? Math.max(0, Math.min(DEFEND_RANKS, o.held)) : 0, at: Number.isFinite(o.at) && o.at >= 0 ? Math.min(o.at, now) : null, field: null, last: null, run: null };
}
export const saveDefend = game => ({ held: game.defend.held, at: game.defend.run ? game.stats.time : game.defend.at });

/** Steps from the Nexus ring over open floor, woven and set rock counted as open: a wall slows them and never shuts them out. */
export function nexusField(game) {
  const d = game.defend, w = game.world, t = game.stats.time, f = d.field || (d.field = makeField());
  if (f.ver !== w.breaks || !(Math.abs(t - f.t) < FLOW_S)) { ringField(w, f, cellAt(game.nexus.x), cellAt(game.nexus.y), NEXUS_RADIUS / CELL); f.t = t; }
  return f;
}

/** The floor raiders may start on, flat [x, y, …]; away from the core where there is a choice. */
function starts(game) {
  const all = ringCells(nexusField(game), ...DEFEND_START), p = game.player, open = [], far = [];
  for (let i = 0; i < all.length; i += 3) {
    const x = all[i], y = all[i + 1]; if (game.world.get(x, y) !== T.EMPTY || collides(game.world, mid(x), mid(y), GLITCH_R)) continue;
    open.push(x, y); if (Math.hypot(mid(x) - p.x, mid(y) - p.y) >= DEFEND_CLEAR * CELL) far.push(x, y);
  }
  return far.length ? far : open;
}

export const defendWait = game => (game.defend.at === null ? 0 : Math.max(0, DEFEND_WAIT_S - (game.stats.time - game.defend.at)));
/** Why it can't start now: 'run', 'busy', 'wait', 'dig' (no tunnel long enough), or ''. */
export function defendBlock(game) {
  if (game.defend.run) return 'run';
  if (game.tutorial || game.wake || game.endSeq || game.bossAwake || !game.inNexus()) return 'busy';
  if (defendWait(game) > 0) return 'wait';
  return starts(game).length ? '' : 'dig';
}
/** The highest rank that may be tried. */
export const topRank = game => Math.min(DEFEND_RANKS, game.defend.held + 1);

export function startDefend(game, rank) {
  if (defendBlock(game) || !Number.isInteger(rank) || rank < 1 || rank > topRank(game)) return false;
  game.defend.run = { rank, wave: 0, pot: DEFEND_PIECES, raiders: [], plan: [], ways: [], tell: 0, next: 0, away: 0, out: 0, back: 0, came: 0 };
  nextWave(game);
  game.notify('defend-start');
  return true;
}

/** Where a raider from (x, y) enters the ring: its last cell outside, by the field alone. */
function wayIn(f, x, y) {
  for (let i = 0; i < 200; i++) { const s = downhill(f, x, y); if (!s || fieldAt(f, s[0], s[1]) === 0) break; [x, y] = s; }
  return [x, y];
}

function nextWave(game) {
  const r = game.defend.run, ok = starts(game), f = nexusField(game), n = DEFEND_RAIDERS + r.rank + r.wave, seen = new Set();
  r.wave++; r.tell = DEFEND_TELL_S; r.next = 0; r.plan = []; r.ways = [];
  for (let i = 0; i < n && ok.length; i++) { const k = Math.floor(game.rng.defend() * ok.length / 2) * 2; r.plan.push([ok[k], ok[k + 1]]); }
  for (const [x, y] of r.plan) { const [i, j] = wayIn(f, x, y), id = i + ',' + j; if (!seen.has(id)) { seen.add(id); r.ways.push({ x: mid(i), y: mid(j) }); } }
  game.audio.bossSting();
}

export function makeRaider(x, y, rank) {
  const t = rank - 1, G = GLITCH_TIER, hp = G.hp[0] + t * G.hp[1];
  return { raider: true, x: mid(x), y: mid(y), r: GLITCH_R, vx: 0, vy: 0, tier: t, hp, maxHp: hp, speed: DEFEND_SPEED * (G.speed[0] + t * G.speed[1]), dmg: G.dmg[0] + t * G.dmg[1],
    flash: 0, hitCd: 0.5, spin: 0, trail: [x, y], home: false, piece: false, cut: null, stall: 0, age: 0 };
}

/** Over. 'held' pays into the bank; every end starts the wait. */
export function endDefend(game, why) {
  const d = game.defend, r = d.run;
  if (!r) return;
  d.run = null; d.at = game.stats.time; d.last = { why, rank: r.rank, pay: null, opened: false };
  if (why === 'held') {
    const pot = DEFEND_POT[r.rank - 1], pay = { prism: Math.floor(pot.prism * r.pot / DEFEND_PIECES), shard: Math.max(1, Math.floor(pot.shard * r.pot / DEFEND_PIECES)) };
    game.bank.prism += pay.prism; game.bank.shard += pay.shard;
    d.last.pay = pay; d.last.opened = r.rank > d.held && r.rank < DEFEND_RANKS; d.held = Math.max(d.held, r.rank);
    game.burst(game.nexus.x, game.nexus.y, 50, '#ffffff', 300); if (game.motionOn()) game.nexusFlash = 1;
    game.audio.cache();
  } else game.audio.facet(false);
  game.notify('defend-end');
}

/** Its piece goes back into the pot (shot, or it gave up). */
function giveBack(game, r, e) { if (e.piece) { e.piece = false; r.pot++; r.back++; game.audio.facet(true); } }

/** The way it goes this frame: a point to steer for, and the cell it needs open. */
function wayOf(game, f, e, cx, cy) {
  const w = game.world, n = game.nexus;
  if (e.home) { // back along its own trail
    const L = e.trail; while (L.length > 2 && L[L.length - 2] === cx && L[L.length - 1] === cy) L.length -= 2;
    return [mid(L[L.length - 2]), mid(L[L.length - 1]), L[L.length - 2], L[L.length - 1]];
  }
  if (fieldAt(f, cx, cy) > 0) {
    const s = downhill(f, cx, cy, (x, y) => x === cx || y === cy || !(w.solid(x, cy) || w.solid(cx, y))); // no corner cut past a wall it still has to open
    return s && [mid(s[0]), mid(s[1]), s[0], s[1]];
  }
  if (fieldAt(f, cx, cy) < 0) return null;
  const dx = n.x - e.x, dy = n.y - e.y, d = Math.hypot(dx, dy) || 1, q = e.r + 4; // in the ring: straight for the middle
  return [n.x, n.y, cellAt(e.x + dx / d * q), cellAt(e.y + dy / d * q)];
}

/** Cuts the cell in its way, DEFEND_CUT_S of pressing on it. The player loses nothing by it: set rock gives its ◆ back, ore falls. */
function cutting(game, e, x, y, dt) {
  const w = game.world, t = w.get(x, y);
  if (!w.solid(x, y) || UNBREAKABLE.has(t)) { e.cut = null; return; }
  if (!e.cut || e.cut.x !== x || e.cut.y !== y) e.cut = { x, y, t: 0 };
  e.stall = 0;
  if ((e.cut.t += dt) < DEFEND_CUT_S) return;
  e.cut = null; w.destroy(x, y);
  if (t === T.WOVEN || t === T.SET) game.onCellBroken(x, y, t); else game.dropYield(x, y, t);
}

/** Once a frame, after the beam and the Wards (a raider shot this frame falls before it can take anything). */
export function updateDefend(game, dt) {
  const r = game.defend.run, n = game.nexus, p = game.player;
  if (!r) return;
  if (game.endSeq || game.wake) { endDefend(game, 'stopped'); return; }
  r.away = Math.hypot(p.x - n.x, p.y - n.y) > game.nexusLight() ? r.away + dt : 0;
  if (r.away >= DEFEND_AWAY_S) { endDefend(game, 'away'); return; }
  if (r.tell > 0) r.tell -= dt;
  else if (r.plan.length && (r.next -= dt) <= 0) { const [x, y] = r.plan.shift(); r.raiders.push(makeRaider(x, y, r.rank)); r.came++; r.next += DEFEND_EVERY_S; }
  const f = nexusField(game), L = r.raiders;
  for (let i = L.length - 1; i >= 0; i--) {
    const e = L[i];
    e.age += dt; e.flash = Math.max(0, e.flash - dt); e.hitCd = Math.max(0, e.hitCd - dt);
    if (e.fade !== undefined) { e.fade -= dt; if (e.fade <= 0) L.splice(i, 1); continue; }
    if (e.hp <= 0) { giveBack(game, r, e); game.burst(e.x, e.y, 18, `rgb(${RIFT_RGB})`, 200); game.audio.enemyDie(); L.splice(i, 1); continue; }
    const cx = cellAt(e.x), cy = cellAt(e.y), k = e.trail.length;
    if (e.home && cx === e.trail[0] && cy === e.trail[1]) { if (e.piece) r.out++; e.piece = false; e.fade = GLITCH_FADE_S; continue; } // away with it
    if (!e.home && (e.trail[k - 2] !== cx || e.trail[k - 1] !== cy)) { e.trail.push(cx, cy); e.stall = 0; }
    if (!e.home && Math.hypot(n.x - e.x, n.y - e.y) <= DEFEND_GRAB) {
      e.home = true; e.cut = null; e.stall = 0;
      if (r.pot > 0) { r.pot--; e.piece = true; game.audio.temperDull(); }
    }
    const way = wayOf(game, f, e, cx, cy), key = cx * 4096 + cy;
    if (e.key !== key) { e.key = key; e.stall = 0; }
    if (!way || (e.stall += dt) >= DEFEND_STALL_S || e.age >= DEFEND_LIFE_S) { giveBack(game, r, e); e.fade = GLITCH_FADE_S; continue; }
    cutting(game, e, way[2], way[3], dt);
    const dx = way[0] - e.x, dy = way[1] - e.y, d = Math.hypot(dx, dy) || 1, s = Math.min(1, dt * TRACER_STEER);
    e.vx += (dx / d * e.speed - e.vx) * s; e.vy += (dy / d * e.speed - e.vy) * s;
    moveBody(game.world, e, e.vx * dt, e.vy * dt, true);
    e.spin = Math.atan2(e.vy, e.vx);
    const px = p.x - e.x, py = p.y - e.y, pd = Math.hypot(px, py) || 1;
    if (game.mode === 'surge' && pd < e.r + p.r && e.hitCd <= 0) {
      e.hitCd = GLITCH_HIT_CD_S; if (p.invuln <= 0) game.hurtPlayer(e.dmg, px / pd, py / pd);
      if (game.defend.run !== r) return; // a death ended it (destabilize)
    }
  }
  const live = L.some(e => e.fade === undefined);
  if (r.pot === 0 && !L.some(e => e.piece)) endDefend(game, 'lost');
  else if (r.tell <= 0 && !r.plan.length && !live) { if (r.wave < DEFEND_WAVES) nextWave(game); else endDefend(game, 'held'); }
}
