// S-107a the Antipode (M36, D-434 / D-435, `07-…-52`): the fourth boss, under the Gyre's lair (256 worlds). It rises once the
// Gyre is down and the core comes within BOSS_WAKE_R cells of the lair centre C (after an ANTI_RISE_S tell). Rule (mirror):
// its intent I = C − ANTI_K × (P − C), P the core; it moves to I at ANTI_SPEED through open cells only (body.js, it slides
// along rock). Consequence (pinned = open): I in a solid cell and the body stopped ≥ ANTI_PIN cells short of it: its shell
// opens and the beam hurts it; otherwise a beam does 0. Counter (it bores): pinned, it opens the first solid cell toward I
// every ANTI_BORE_S (rock, dense, woven; no yield; ore, sites, bedrock and anything past ANTI_R cells of C stop it), so each
// pin lasts a few bores. Leash: the core past ANTI_R + 2 cells of C sends it home, shut; away > 2 × BOSS_WAKE_R for
// ANTI_RESET_S puts it back at rest, whole (it rises again on the next approach; weather and rifts resume meanwhile). The body joins `beamFoes` (spitter.js) while live: the beam lowers its `hp`, `updateAnti` puts a
// shut body's hp back (`antiHit` is the one rule). A touch shoves + heats, never hurts (both modes). S-107b Surge form: your beam
// is mirrored back from I (`mirror`): pinned, I is in rock and the return is buried; unpinned it comes straight back.
// Only `game.antiDown` is saved (`anti` 0 / 1, format 45): a reload puts a whole Antipode back at rest (D-158).
// Q-079 / D-437: the Gyre's lair is open cave on most seeds, so at each rise the rim re-forms (`reform`): open cells past
// ANTI_ROOM of C, within ANTI_R, turn to rock, a doorway toward the core kept. Never saved (a reload reads them as generated).
import { CELL, T, BOSS_WAKE_R, HURT_KNOCKBACK, HURT_INVULN_S, GYRE_RING, VAULT_HALF, BEAM_MODES, PULSE_RANGE } from './config.js';
import { SPIRE_HALF } from './spire.js';
import { ANTI_K, ANTI_SPEED, ANTI_BODY_R, ANTI_PIN, ANTI_HP, ANTI_BORE_S, ANTI_R, ANTI_RISE_S, ANTI_RESET_S, ANTI_HEAT,
  ANTI_TOUCH_CD_S, ANTI_RGB, ANTI_LOOT, ANTI_ROOM, ANTI_DOOR, ANTI_LAG, ANTI_BEAM_DPS, ANTI_SHOT_DMG } from './config-2.js';
import { moveBody } from './body.js';
import { solidOnLine } from './triad.js';
import { overheat } from './heat.js';
import { beamFoes } from './spitter.js';
import { bolideBodies } from './bolide.js';

const BORE = new Set([T.ROCK, T.DENSE, T.WOVEN]);
const gyreDown = game => !!game.bosses && game.bosses.list.some(B => B.ring === GYRE_RING && B.down);

/** The Antipode of a world with the Gyre's lair (null otherwise). `game.antiDown` (from the save) keeps it down. */
export function makeAnti(game) {
  const L = game.bosses && game.bosses.list.find(B => B.ring === GYRE_RING);
  if (!L) return null;
  const a = { anti: 1, cx: L.x, cy: L.y, x: 0, y: 0, r: ANTI_BODY_R, hp: ANTI_HP, held: ANTI_HP, flash: 0, alive: true, state: 'rest',
    down: !!game.antiDown, stirred: gyreDown(game), ix: 0, iy: 0, pinned: false, open: false, home: false, boreT: ANTI_BORE_S, riseT: 0,
    awayT: 0, cd: 0, foes: [], bores: 0, shoves: 0, blocked: 0, toast: '', ret: null, retT: 0, retHits: 0, shots: 0, seenFlash: null };
  rest(a);
  return a;
}

function rest(a) {
  a.state = 'rest'; a.hp = a.held = ANTI_HP; a.x = a.ix = (a.cx + 0.5) * CELL; a.y = a.iy = (a.cy + 0.5) * CELL;
  a.pinned = a.open = a.home = false; a.boreT = ANTI_BORE_S; a.awayT = 0; a.ret = null; a.retT = 0;
}

/** What the beam can hit of the Antipode this frame (its body while live; shut it takes 0). */
export const antiFoes = game => { const a = game.anti; return a && a.state === 'live' && !a.down ? a.foes : null; };

/** The mirror point of the core through C, in px (the intent). */
export function antiIntent(a, px, py) {
  const cx = (a.cx + 0.5) * CELL, cy = (a.cy + 0.5) * CELL;
  return { x: cx - ANTI_K * (px - cx), y: cy - ANTI_K * (py - cy) };
}

/** The one damage rule: `dmg` lands only while the shell is open (pinned). Returns what landed. */
export function antiHit(game, dmg) {
  const a = game.anti;
  if (!a || a.down || a.state !== 'live' || !(dmg > 0)) return 0;
  if (!a.open) { a.blocked += dmg; a.hp = a.held; return 0; }
  a.held = a.hp = Math.max(0, a.held - dmg);
  if (a.held <= 0) undone(game, a);
  return dmg;
}

function undone(game, a) {
  a.down = true; a.alive = false; game.antiDown = true; a.foes.length = 0;
  for (const [k, n] of Object.entries(ANTI_LOOT)) for (let i = 0; i < n; i++) game.spawnPickup(a.x, a.y, k, true);
  game.burst(a.x, a.y, 70, `rgb(${ANTI_RGB})`, 320);
  if (game.audio.cache) game.audio.cache();
  game.addShake(6);
  a.toast = 'The Antipode is undone'; game.notify('anti');
}

/** Once a frame, after the beam (beside updateTriad): stir, rise, hits, intent, move, pin, bore, touch, leash / reset. */
export function updateAnti(game, dt) {
  const a = game.anti;
  if (!a || a.down || game.endSeq) return;
  if (!a.stirred) { if (!gyreDown(game)) return; a.stirred = true; a.toast = 'Something turns under the Gyre'; game.notify('anti'); }
  const p = game.player, cx = (a.cx + 0.5) * CELL, cy = (a.cy + 0.5) * CELL, dc = Math.hypot(p.x - cx, p.y - cy);
  if (a.state === 'rest') { if (dc > BOSS_WAKE_R * CELL) return; a.state = 'rise'; a.riseT = ANTI_RISE_S; reform(game, a); game.audio.bossSting(); }
  game.bossAwake = true; // weather and rifts wait (the bosses' rule)
  if (a.state === 'rise') { if ((a.riseT -= dt) > 0) return; a.state = 'live'; }
  if (a.held - a.hp > 0) antiHit(game, a.held - a.hp);
  a.flash = Math.max(0, a.flash - dt);
  if (a.down) return;
  if (dc > 2 * BOSS_WAKE_R * CELL) { if ((a.awayT += dt) >= ANTI_RESET_S) { rest(a); return; } } else a.awayT = 0; // whole, at rest (bossAwake off: B-159's lesson)
  const w = game.world, pc = [Math.floor(p.x / CELL), Math.floor(p.y / CELL)];
  a.home = Math.max(Math.abs(pc[0] - a.cx), Math.abs(pc[1] - a.cy)) > ANTI_R + 2;
  const I = a.home ? { x: cx, y: cy } : antiIntent(a, p.x, p.y);
  a.ix = I.x; a.iy = I.y;
  const dx = I.x - a.x, dy = I.y - a.y, d = Math.hypot(dx, dy), sp = ANTI_SPEED * dt;
  let moved = 0;
  if (d > 1e-6) { const s = Math.min(1, sp / d), m = moveBody(w, a, dx * s, dy * s); moved = Math.hypot(m.x, m.y); }
  const gap = Math.hypot(I.x - a.x, I.y - a.y);
  a.pinned = !a.home && w.solidAtPx(I.x, I.y) && gap >= ANTI_PIN * CELL && moved < 0.2 * Math.min(sp, d);
  a.open = a.pinned;
  if (!a.pinned) a.boreT = ANTI_BORE_S;
  else if ((a.boreT -= dt) <= 0) { a.boreT = ANTI_BORE_S; bore(game, a); }
  touch(game, a, dt);
  mirror(game, a, dt);
  a.foes.length = 0; a.foes.push(a);
}

/** S-107b the mirrored beam. Held (any mode but Weave; Pulse while charging) your beam is cast back from I along the opposite
 *  direction, your reach, stopped by the first solid cell: I in rock (pinned) buries it at length 0. `a.ret` is the line drawn
 *  ({ x0, y0, x1, y1, live }), from the first frame (the tell); after ANTI_LAG held it is live, and in Surge a core on it takes
 *  ANTI_BEAM_DPS (ticks of DPS × HURT_INVULN_S once the hurt grace is over). Pulse: each burst gets one return shot of ANTI_SHOT_DMG. */
function mirror(game, a, dt) {
  const b = game.beam, p = game.player, mode = BEAM_MODES[game.beamMode] || BEAM_MODES.focus;
  const shot = !!(mode.pulse && b.flashLine && b.flashLine !== a.seenFlash);
  if (b.flashLine !== a.seenFlash) a.seenFlash = b.flashLine;
  const held = mode.pulse ? b.charge > 0 : b.on && !mode.weave;
  if (!held && !shot) { a.ret = null; a.retT = 0; return; }
  a.retT = held ? a.retT + dt : 0;
  const ux = -Math.cos(p.angle), uy = -Math.sin(p.angle), reach = game.beamRange() * (mode.pulse ? PULSE_RANGE : mode.range);
  const h = game.world.raycast(a.ix, a.iy, ux, uy, reach), len = h ? Math.min(reach, h.dist) : reach;
  const live = shot || (!mode.pulse && a.retT >= ANTI_LAG);
  a.ret = { x0: a.ix, y0: a.iy, x1: a.ix + ux * len, y1: a.iy + uy * len, live };
  if (!live || game.mode !== 'surge' || p.invuln > 0 || len <= 0) return;
  const vx = p.x - a.ix, vy = p.y - a.iy, t = vx * ux + vy * uy;
  if (t < 0 || t > len + p.r || Math.abs(vx * uy - vy * ux) > p.r + 4) return;
  a.retHits++; if (shot) a.shots++;
  game.hurtPlayer(shot ? ANTI_SHOT_DMG : ANTI_BEAM_DPS * HURT_INVULN_S, 0, 0);
}

const inBox = (x, y, s, half) => Math.abs(x - s.x) <= half && Math.abs(y - s.y) <= half;
const touches = (e, x0, y0) => Math.hypot(e.x - Math.max(x0 * CELL, Math.min(e.x, (x0 + 1) * CELL)),
  e.y - Math.max(y0 * CELL, Math.min(e.y, (y0 + 1) * CELL))) < (e.r || 6) + 2;

/** D-437: the rim re-forms as the Antipode rises. Each open cell further than ANTI_ROOM cells from C (centre to centre) and
 *  within ANTI_R (Chebyshev) becomes rock, unless it lies within ANTI_DOOR of the ray from C toward the core (the doorway)
 *  or a body / a placed thing holds it, or it is a vault's or Spire's floor. Rock yields nothing, so a re-rise farms nothing. `a.rim` counts the cells laid. */
function reform(game, a) {
  const w = game.world, p = game.player, ux0 = p.x / CELL - a.cx - 0.5, uy0 = p.y / CELL - a.cy - 0.5, ul = Math.hypot(ux0, uy0);
  const ux = ul > 1e-6 ? ux0 / ul : 1, uy = ul > 1e-6 ? uy0 / ul : 0;
  const bodies = [p, ...beamFoes(game).filter(e => !e.bolt && !e.anti), ...game.pickups];
  if (game.echo) bodies.push(game.echo);
  if (game.bolides) bodies.push(...bolideBodies(game));
  const placed = new Set();
  for (const l of [game.beacons, game.relays, game.sinks, game.wards, game.decoys, game.geodes]) if (l) for (const b of l) placed.add(b.i);
  a.rim = 0;
  for (let j = -ANTI_R; j <= ANTI_R; j++) for (let i = -ANTI_R; i <= ANTI_R; i++) {
    const x = a.cx + i, y = a.cy + j;
    if (Math.hypot(i, j) <= ANTI_ROOM || !w.inBounds(x, y) || w.get(x, y) !== T.EMPTY) continue;
    const t = i * ux + j * uy;
    if (t > 0 && Math.abs(i * uy - j * ux) <= ANTI_DOOR) continue; // the doorway
    if (placed.has(w.idx(x, y)) || bodies.some(e => touches(e, x, y))) continue;
    if (w.vaults.some(v => inBox(x, y, v, VAULT_HALF)) || game.spires.some(q => inBox(x, y, q, SPIRE_HALF))) continue;
    w.cells[w.idx(x, y)] = T.ROCK; w.damage[w.idx(x, y)] = 0; w.markDirty(x, y);
    for (const fn of w.listeners) fn(x, y);
    a.rim++;
  }
  if (a.rim) w.breaks++; // the Echo's field rebuilds
}

/** The first solid cell on the line to I: opened (no yield) if it is rock / dense / woven within ANTI_R of C; else it holds. */
function bore(game, a) {
  const w = game.world, c = solidOnLine(w, a.x, a.y, a.ix, a.iy);
  if (!c || !BORE.has(w.get(c.x, c.y)) || Math.max(Math.abs(c.x - a.cx), Math.abs(c.y - a.cy)) > ANTI_R) return;
  w.destroy(c.x, c.y); a.bores++;
}

/** Both forms: the core touching it is shoved off (HURT_KNOCKBACK) and heated by ANTI_HEAT, once per ANTI_TOUCH_CD_S; no damage. */
function touch(game, a, dt) {
  const p = game.player;
  a.cd = Math.max(0, a.cd - dt);
  const dx = p.x - a.x, dy = p.y - a.y, d = Math.hypot(dx, dy);
  if (a.cd > 0 || d > p.r + a.r) return;
  const ux = d > 1e-6 ? dx / d : 1, uy = d > 1e-6 ? dy / d : 0;
  p.vx += ux * HURT_KNOCKBACK; p.vy += uy * HURT_KNOCKBACK;
  game.heat = Math.min(1, game.heat + ANTI_HEAT);
  if (game.heat >= 1 - 1e-9) overheat(game);
  a.cd = ANTI_TOUCH_CD_S; a.shoves++; game.addShake(3);
}

const rhombus = (ctx, x, y, R) => { ctx.beginPath(); ctx.moveTo(x, y - R); ctx.lineTo(x + R * 0.7, y); ctx.lineTo(x, y + R); ctx.lineTo(x - R * 0.7, y); ctx.closePath(); };

/** S-107a basic draw (antiview.js takes over in S-107c): the rhombus in its thin ring, filled shut / hollow open, and a faint
 *  ghost at I whenever I is not where it stands. `r.antiDrawn` counts what was drawn (tests); off screen, nothing. */
export function drawAnti(r, ctx, left = -Infinity, top = -Infinity, vw = Infinity, vh = Infinity) {
  const g = r.game, a = g.anti;
  r.antiDrawn = null;
  if (!a || a.down || a.state === 'rest' || g.endSeq) return;
  const L = a.ret || { x1: a.ix, y1: a.iy }, pad = CELL * 1.5; // the return line's far end too (S-107b)
  const x0 = Math.min(a.x, a.ix, L.x1), x1 = Math.max(a.x, a.ix, L.x1), y0 = Math.min(a.y, a.iy, L.y1), y1 = Math.max(a.y, a.iy, L.y1);
  if (x0 - pad > left + vw || y0 - pad > top + vh || x1 + pad < left || y1 + pad < top) return;
  const col = `rgb(${ANTI_RGB})`, n = { body: 0, ghost: 0, open: 0, ret: 0 }, R = a.r * 1.5;
  r.antiDrawn = n;
  ctx.save(); ctx.strokeStyle = ctx.fillStyle = ctx.shadowColor = col; ctx.shadowBlur = 10; ctx.lineWidth = 2;
  ctx.globalAlpha = a.state === 'rise' ? 0.4 : 1;
  rhombus(ctx, a.x, a.y, R);
  if (a.open) { ctx.stroke(); n.open++; } else { ctx.globalAlpha *= 0.85; ctx.fill(); }
  ctx.globalAlpha = a.state === 'rise' ? 0.3 : 0.7; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(a.x, a.y, R + 5, 0, Math.PI * 2); ctx.stroke(); n.body++;
  if (a.ret && a.state === 'live') { // S-107b the mirrored beam: faint dashed tell, bright once live (Drift: drawn, harmless)
    ctx.globalAlpha = L.live ? 0.9 : 0.35; ctx.lineWidth = L.live ? 3 : 1.5; ctx.setLineDash(L.live ? [] : [6, 5]);
    ctx.beginPath(); ctx.moveTo(L.x0, L.y0); ctx.lineTo(L.x1, L.y1); ctx.stroke(); ctx.setLineDash([]); n.ret = L.live ? 2 : 1;
  }
  if (a.state === 'live' && Math.hypot(a.ix - a.x, a.iy - a.y) > 2) {
    ctx.globalAlpha = 0.25; ctx.shadowBlur = 0; ctx.setLineDash([4, 4]); rhombus(ctx, a.ix, a.iy, R); ctx.stroke(); n.ghost++;
  }
  ctx.restore();
}
