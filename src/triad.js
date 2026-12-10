// S-103a the Triad (M32, D-393): the third boss, a moving body under the Crucible's lair (256 worlds). It rises once both
// bosses are down and the core comes within BOSS_WAKE_R cells of the lair centre (after a TRIAD_RISE_S tell). A Heart (one
// cell) steps through open cells only (never carves), away from the core (Drift form: uphill on the core's flow field);
// three Nodes turn round it at TRIAD_R cells. Tethers join live Nodes; rock on a tether's line severs it. Rule 1: a Node
// takes beam damage only while unlinked. Rule 2: a fallen Node re-forms after TRIAD_KNIT_S while the other two link.
// Rule 3: all three down bares the Heart (it steps faster, takes damage) and they return one per TRIAD_KNIT_LONG_S. The
// pieces join `beamFoes` (spitter.js): the beam lowers their `hp`; each frame `updateTriad` puts a shielded piece's hp back
// (`triadHit` is the one rule). Drift: a linked tether over the core shoves + heats it (never damage). S-103b Surge form:
// the Heart steps toward the core (downhill, one cell short of it), a linked tether over the core hurts (TRIAD_TETHER_DMG,
// flashing as it re-arms), and an unlinked Node fires embers at a core in sight. The mode is read each step / frame, so a
// switch flips the form and nothing resets. Only `game.triadDown` is saved (`triad` 0 / 1): a reload puts a whole Triad
// back at rest. S-103c refines the look (triadview.js).
import { CELL, T, BOSS_WAKE_R, HURT_KNOCKBACK, KILN_RING, BOSS_EMBER_R, BOLT_SPEED, BOLT_R, BOLT_HP, BOLT_LIFE_S } from './config.js';
import { TRIAD_R, TRIAD_SPIN, TRIAD_STEP_S, TRIAD_BARE_MUL, TRIAD_LEASH, TRIAD_NODE_HP, TRIAD_HEART_HP, TRIAD_KNIT_S,
  TRIAD_KNIT_LONG_S, TRIAD_RISE_S, TRIAD_RESET_S, TRIAD_HEAT, TRIAD_TETHER_CD_S, TRIAD_NODE_R, TRIAD_HEART_R, TRIAD_RGB,
  TRIAD_LOOT, TRIAD_SURGE_STEP, TRIAD_TETHER_DMG, TRIAD_TETHER_TELL_S, TRIAD_EMBER_S, TRIAD_EMBER_STAGGER } from './config-2.js';
import { coreField, fieldAt, uphill, downhill } from './flow.js';
import { overheat } from './heat.js';

const TAU = Math.PI * 2, PAIRS = [[0, 1], [1, 2], [2, 0]];
const bothDown = game => !!game.bosses && game.bosses.list.length >= 2 && game.bosses.list.every(B => B.down);
const surge = game => game.mode === 'surge';
const firstEmber = k => TRIAD_EMBER_S + k * TRIAD_EMBER_STAGGER;
/** Seconds per Heart step: × TRIAD_BARE_MUL while bare, × TRIAD_SURGE_STEP in Surge (S-103b). */
const stepS = (game, bare) => TRIAD_STEP_S * (bare ? TRIAD_BARE_MUL : 1) * (surge(game) ? TRIAD_SURGE_STEP : 1);
const piece = (kind, hp, r) => ({ triad: kind, hp, held: hp, r, x: 0, y: 0, flash: 0, alive: true, open: false, knit: TRIAD_KNIT_S });

/** The Triad of a world with the Crucible's lair (null otherwise). `game.triadDown` (from the save) keeps it down. */
export function makeTriad(game) {
  const L = game.bosses && game.bosses.list.find(B => B.ring === KILN_RING);
  if (!L) return null;
  const t = { cx: L.x, cy: L.y, ring: game.world.ring(L.x, L.y), state: 'rest', down: !!game.triadDown, stirred: bothDown(game),
    nodes: [0, 1, 2].map(k => ({ ...piece('node', TRIAD_NODE_HP, TRIAD_NODE_R), k, ember: firstEmber(k) })), heart: piece('heart', TRIAD_HEART_HP, TRIAD_HEART_R),
    links: [true, true, true], cd: [0, 0, 0], ang: 0, hx: L.x, hy: L.y, stepT: TRIAD_STEP_S, riseT: 0, awayT: 0, bare: false, ret: 0,
    homing: null, foes: [], steps: 0, shoves: 0, hurts: 0, embers: 0, blocked: 0, toast: '' };
  rest(t);
  return t;
}

/** Whole again, at rest on the lair centre. */
function rest(t) {
  heal(t); t.state = 'rest'; t.hx = t.cx; t.hy = t.cy; t.homing = null; t.awayT = 0;
  t.heart.x = (t.cx + 0.5) * CELL; t.heart.y = (t.cy + 0.5) * CELL; place(t);
}
function heal(t) {
  for (const n of t.nodes) Object.assign(n, { alive: true, hp: TRIAD_NODE_HP, held: TRIAD_NODE_HP, knit: TRIAD_KNIT_S, ember: firstEmber(n.k) });
  t.heart.hp = t.heart.held = TRIAD_HEART_HP; t.bare = false; t.ret = 0;
}
function place(t) {
  for (const n of t.nodes) { const a = t.ang + n.k * TAU / 3; n.x = t.heart.x + Math.cos(a) * TRIAD_R * CELL; n.y = t.heart.y + Math.sin(a) * TRIAD_R * CELL; }
}

/** The first solid cell under the segment (x0, y0)–(x1, y1) in px (a DDA walk of the cells it crosses), or null. */
export function solidOnLine(w, x0, y0, x1, y1) {
  let cx = Math.floor(x0 / CELL), cy = Math.floor(y0 / CELL);
  const ex = Math.floor(x1 / CELL), ey = Math.floor(y1 / CELL), dx = x1 - x0, dy = y1 - y0, sx = Math.sign(dx), sy = Math.sign(dy);
  const tdx = dx ? Math.abs(CELL / dx) : Infinity, tdy = dy ? Math.abs(CELL / dy) : Infinity;
  let tx = dx ? ((sx > 0 ? (cx + 1) * CELL : cx * CELL) - x0) / dx : Infinity, ty = dy ? ((sy > 0 ? (cy + 1) * CELL : cy * CELL) - y0) / dy : Infinity;
  for (let n = 0; n < 64; n++) {
    if (w.get(cx, cy) !== T.EMPTY) return { x: cx, y: cy };
    if (cx === ex && cy === ey) return null;
    if (tx < ty) { tx += tdx; cx += sx; } else { ty += tdy; cy += sy; }
  }
  return null;
}

/** What the beam can hit of the Triad this frame: live Nodes (a linked one takes 0) and the Heart while bare. */
export const triadFoes = game => { const t = game.triad; return t && t.state === 'live' && !t.down ? t.foes : null; };

/** The one damage rule: `dmg` on a piece lands only if it is open (a Node unlinked, the Heart bare). Returns what landed. */
export function triadHit(game, p, dmg) {
  const t = game.triad;
  if (!t || t.down || t.state !== 'live' || !(dmg > 0) || !p.alive) return 0;
  if (p.triad === 'node' ? !p.open : !t.bare || t.nodes.some(n => n.alive)) { t.blocked += dmg; p.hp = p.held; return 0; }
  p.held = p.hp = Math.max(0, p.held - dmg);
  if (p.held <= 0) { if (p.triad === 'node') nodeDown(game, t, p); else broken(game, t); }
  return dmg;
}

function nodeDown(game, t, n) {
  n.alive = false; n.knit = TRIAD_KNIT_S;
  game.burst(n.x, n.y, 14, `rgb(${TRIAD_RGB})`, 160);
  if (t.nodes.every(q => !q.alive) && !t.bare) { t.bare = true; t.ret = TRIAD_KNIT_LONG_S; t.stepT = Math.min(t.stepT, stepS(game, true)); }
}

function broken(game, t) {
  t.down = true; game.triadDown = true; t.heart.alive = false;
  const { x, y } = t.heart;
  for (const [k, n] of Object.entries(TRIAD_LOOT)) for (let i = 0; i < n; i++) game.spawnPickup(x, y, k, true);
  game.burst(x, y, 70, `rgb(${TRIAD_RGB})`, 320);
  game.audio.cache(); game.addShake(6);
  t.toast = 'The Triad is broken'; game.notify('triad');
}

/** Once a frame, after the beam (beside updateBosses): stir, rise, hits, spin, step, links, knits, the tethers' shove. */
export function updateTriad(game, dt) {
  const t = game.triad;
  if (!t || t.down || game.endSeq) return;
  if (!t.stirred) { if (!bothDown(game)) return; t.stirred = true; t.toast = 'Something stirs under the Crucible'; game.notify('triad'); }
  const p = game.player, near = Math.hypot(p.x - (t.cx + 0.5) * CELL, p.y - (t.cy + 0.5) * CELL) <= BOSS_WAKE_R * CELL;
  if (t.state === 'rest') { if (!near) return; t.state = 'rise'; t.riseT = TRIAD_RISE_S; game.audio.bossSting(); }
  game.bossAwake = true; // weather and rifts wait (the bosses' rule)
  if (t.state === 'rise') { if ((t.riseT -= dt) > 0) return; t.state = 'live'; t.stepT = TRIAD_STEP_S; }
  const h = t.heart;
  for (const q of [...t.nodes, h]) { if (q.alive && q.held - q.hp > 0) triadHit(game, q, q.held - q.hp); q.flash = Math.max(0, q.flash - dt); }
  if (t.down) return;
  if (Math.hypot(p.x - h.x, p.y - h.y) > 2 * BOSS_WAKE_R * CELL && !t.homing) {
    if ((t.awayT += dt) >= TRIAD_RESET_S) { heal(t); t.homing = homeField(game, t); }
  } else t.awayT = 0;
  t.ang = (t.ang + TRIAD_SPIN * dt) % TAU;
  if ((t.stepT -= dt) <= 0) { t.stepT = stepS(game, !t.nodes.some(n => n.alive)); stepHeart(game, t); }
  if (t.state !== 'live') return;
  const tx = (t.hx + 0.5) * CELL, ty = (t.hy + 0.5) * CELL, sp = CELL / stepS(game, true) * dt, d = Math.hypot(tx - h.x, ty - h.y);
  if (d <= sp) { h.x = tx; h.y = ty; } else { h.x += (tx - h.x) / d * sp; h.y += (ty - h.y) / d * sp; }
  place(t); link(game, t); knit(t, dt); touch(game, t, dt); embers(game, t, dt);
  t.foes.length = 0;
  for (const n of t.nodes) if (n.alive) t.foes.push(n);
  if (!t.nodes.some(n => n.alive)) t.foes.push(h);
}

/** Rule 1: a tether is linked while both its Nodes live and no solid cell lies on its line; a Node is open while unlinked. */
export function link(game, t) {
  const w = game.world, N = t.nodes;
  PAIRS.forEach(([a, b], k) => { t.links[k] = N[a].alive && N[b].alive && !solidOnLine(w, N[a].x, N[a].y, N[b].x, N[b].y); });
  for (const n of N) n.open = n.alive && !PAIRS.some(([a, b], k) => t.links[k] && (a === n.k || b === n.k));
}

/** Rules 2 and 3: re-knit while the other two link; once bare, one back per TRIAD_KNIT_LONG_S until all three stand. */
function knit(t, dt) {
  if (t.bare) {
    if ((t.ret -= dt) <= 0) { const n = t.nodes.find(q => !q.alive); if (n) revive(n); t.ret = TRIAD_KNIT_LONG_S; }
    if (t.nodes.every(q => q.alive)) t.bare = false;
    return;
  }
  for (const n of t.nodes) {
    if (n.alive) continue;
    const k = PAIRS.findIndex(([a, b]) => a !== n.k && b !== n.k);
    if (!t.links[k]) { n.knit = TRIAD_KNIT_S; continue; }
    if ((n.knit -= dt) <= 0) revive(n);
  }
}
function revive(n) { Object.assign(n, { alive: true, hp: TRIAD_NODE_HP, held: TRIAD_NODE_HP, knit: TRIAD_KNIT_S, open: false, ember: firstEmber(n.k) }); }

/** Drift form: the Heart steps uphill on the core's flow field (away from it); Surge (S-103b): downhill (toward it), never
 *  into the core's own cell. Only into an open cell inside the leash and the ring; off the field it holds. Homing (after a reset) it walks back down its own field to the lair centre. */
function stepHeart(game, t) {
  let next = null;
  if (t.homing) {
    const H = t.homing, at = (x, y) => H.d[(y - t.cy + TRIAD_LEASH) * H.S + x - t.cx + TRIAD_LEASH] ?? -1, here = at(t.hx, t.hy);
    if (here <= 0) { rest(t); return; }
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const v = at(t.hx + dx, t.hy + dy); if (v >= 0 && v < here) { next = [t.hx + dx, t.hy + dy]; break; } }
  } else {
    const f = coreField(game, 0);
    if (fieldAt(f, t.hx, t.hy) < 0) return;
    next = surge(game) ? downhill(f, t.hx, t.hy) : uphill(f, t.hx, t.hy);
    if (next && fieldAt(f, next[0], next[1]) === 0) return; // one cell short of the core
  }
  if (!next || !canStand(game, t, next[0], next[1])) return;
  t.hx = next[0]; t.hy = next[1]; t.steps++;
}
const canStand = (game, t, x, y) => game.world.get(x, y) === T.EMPTY && Math.max(Math.abs(x - t.cx), Math.abs(y - t.cy)) <= TRIAD_LEASH && game.world.ring(x, y) === t.ring;

/** Steps to the lair centre over open cells in the leash (4-way BFS). An unreachable Heart goes straight to rest. */
function homeField(game, t) {
  const S = 2 * TRIAD_LEASH + 1, d = new Int16Array(S * S).fill(-1), q = [TRIAD_LEASH * S + TRIAD_LEASH];
  d[q[0]] = 0;
  for (let i = 0; i < q.length; i++) {
    const c = q[i], lx = c % S, ly = (c - lx) / S;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = lx + dx, ny = ly + dy, j = ny * S + nx;
      if (nx < 0 || ny < 0 || nx >= S || ny >= S || d[j] >= 0 || !canStand(game, t, t.cx + nx - TRIAD_LEASH, t.cy + ny - TRIAD_LEASH)) continue;
      d[j] = d[c] + 1; q.push(j);
    }
  }
  const H = { S, d }, hi = (t.hy - t.cy + TRIAD_LEASH) * S + t.hx - t.cx + TRIAD_LEASH;
  if (!(d[hi] >= 0)) { rest(t); return null; }
  return H;
}

/** A linked tether over the core, once per TRIAD_TETHER_CD_S each. Drift: shoves it off the line and adds TRIAD_HEAT.
 *  Surge (S-103b): hits TRIAD_TETHER_DMG + knockback (not during the hurt grace). A severed tether never touches. */
function touch(game, t, dt) {
  const p = game.player, N = t.nodes;
  PAIRS.forEach(([a, b], k) => {
    t.cd[k] = Math.max(0, t.cd[k] - dt);
    if (!t.links[k] || t.cd[k] > 0) return;
    const A = N[a], B = N[b], vx = B.x - A.x, vy = B.y - A.y, s = Math.max(0, Math.min(1, ((p.x - A.x) * vx + (p.y - A.y) * vy) / (vx * vx + vy * vy)));
    const qx = A.x + vx * s, qy = A.y + vy * s, d = Math.hypot(p.x - qx, p.y - qy);
    if (d > p.r + 4) return;
    const ux = d > 1e-6 ? (p.x - qx) / d : -vy / Math.hypot(vx, vy), uy = d > 1e-6 ? (p.y - qy) / d : vx / Math.hypot(vx, vy);
    if (surge(game)) {
      if (p.invuln > 0) return;
      t.cd[k] = TRIAD_TETHER_CD_S; t.hurts++; game.hurtPlayer(TRIAD_TETHER_DMG, ux, uy); return;
    }
    p.vx += ux * HURT_KNOCKBACK; p.vy += uy * HURT_KNOCKBACK;
    game.heat = Math.min(1, game.heat + TRIAD_HEAT);
    if (game.heat >= 1 - 1e-9) overheat(game);
    t.cd[k] = TRIAD_TETHER_CD_S; t.shoves++; game.addShake(3);
  });
}

/** S-103b Surge: an unlinked live Node fires an ember (the Crucible's: a Spitter bolt, beam-poppable) every TRIAD_EMBER_S
 *  at a core in line of sight within BOSS_EMBER_R cells; the clock runs only then (a linked / blind Node holds ≥ 0.4 s, the
 *  Crucible's rule), and first shots are TRIAD_EMBER_STAGGER s apart. A Node over rock has no line: it cannot fire. */
function embers(game, t, dt) {
  if (!surge(game)) return;
  const p = game.player;
  for (const n of t.nodes) {
    if (!n.alive) continue;
    const dx = p.x - n.x, dy = p.y - n.y, d = Math.hypot(dx, dy);
    if (!n.open || d > BOSS_EMBER_R * CELL || d <= p.r + n.r || game.world.raycast(n.x, n.y, dx / d, dy / d, d - p.r)) { n.ember = Math.max(n.ember, 0.4); continue; }
    if ((n.ember -= dt) > 0) continue;
    n.ember = TRIAD_EMBER_S; t.embers++;
    game.bolts.push({ bolt: true, ember: true, x: n.x, y: n.y, vx: dx / d * BOLT_SPEED, vy: dy / d * BOLT_SPEED, r: BOLT_R, hp: BOLT_HP, flash: 0, life: BOLT_LIFE_S });
    game.audio.ember();
  }
}

const hexPath = (ctx, x, y, R, a = 0) => { ctx.beginPath(); for (let k = 0; k < 6; k++) { const b = a + k * TAU / 6; ctx[k ? 'lineTo' : 'moveTo'](x + Math.cos(b) * R, y + Math.sin(b) * R); } ctx.closePath(); };

/** World pass (basic look; S-103c refines it): the rise tell's pulsing floor hexagon; live, the tethers (linked solid,
 *  severed dashed and faint), the Nodes as triangles (open ones hollow, flickering) and the Heart's hexagon (bare: bright). */
export function drawTriad(r, ctx) {
  const g = r.game, t = g.triad;
  if (!t || t.down || t.state === 'rest' || g.endSeq) return;
  const still = g.settings && g.settings.reducedMotion, col = `rgb(${TRIAD_RGB})`, h = t.heart;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter'; ctx.lineJoin = 'round';
  ctx.strokeStyle = ctx.fillStyle = ctx.shadowColor = col; ctx.shadowBlur = 10;
  if (t.state === 'rise') {
    const k = 1 - t.riseT / TRIAD_RISE_S, pulse = still ? 1 : 0.5 + 0.5 * Math.sin(r.time * 9);
    ctx.globalAlpha = 0.3 + 0.6 * pulse; ctx.lineWidth = 2.5; hexPath(ctx, h.x, h.y, CELL * (0.3 + 0.5 * k)); ctx.stroke();
    ctx.restore(); r.triadDrawn = 1; return;
  }
  const N = t.nodes;
  PAIRS.forEach(([a, b], k) => {
    if (!N[a].alive || !N[b].alive) return;
    const tell = t.links[k] && surge(g) && t.cd[k] > 0 && t.cd[k] <= TRIAD_TETHER_TELL_S; // S-103b: re-arming, it flashes
    ctx.setLineDash(t.links[k] ? [] : [6, 8]); ctx.lineWidth = tell ? 3.5 : t.links[k] ? 2 : 1.5;
    ctx.globalAlpha = tell ? (still ? 1 : 0.6 + 0.4 * Math.sin(r.time * 30)) : t.links[k] ? 0.85 : 0.3;
    ctx.beginPath(); ctx.moveTo(N[a].x, N[a].y); ctx.lineTo(N[b].x, N[b].y); ctx.stroke();
  });
  ctx.setLineDash([]);
  for (const n of N) {
    if (!n.alive) continue;
    const a = t.ang + n.k * TAU / 3, R = TRIAD_NODE_R, fl = n.open && !still ? 0.6 + 0.4 * Math.sin(r.time * 14 + n.k) : 1;
    ctx.beginPath(); for (let j = 0; j < 3; j++) { const b = a + j * TAU / 3; ctx[j ? 'lineTo' : 'moveTo'](n.x + Math.cos(b) * R, n.y + Math.sin(b) * R); } ctx.closePath();
    ctx.lineWidth = 2; ctx.globalAlpha = fl; ctx.stroke();
    if (!n.open) { ctx.globalAlpha = 0.45; ctx.fill(); }
  }
  const bare = !N.some(n => n.alive), pulse = still ? 1 : 0.75 + 0.25 * Math.sin(r.time * (bare ? 8 : 2));
  ctx.lineWidth = bare ? 3 : 2; ctx.globalAlpha = pulse; hexPath(ctx, h.x, h.y, CELL * 0.42, t.ang * 0.5); ctx.stroke();
  ctx.globalAlpha = (bare ? 0.5 : 0.2) * pulse; ctx.fill();
  ctx.restore();
  r.triadDrawn = 1;
}
