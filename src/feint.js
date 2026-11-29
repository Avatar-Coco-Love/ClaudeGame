// S-78a (M19, D-224, D-225): the Feint, a Tracer that reads your beam. From the Deep out it takes the second Tracer slot
// (hunter.js spawns and walks it as `hunter: 'feint'`; touch, flee, lure, give-up and death are the Tracer's). Each frame
// it walks the field or circles a Decoy (S-78b2b, D-236: the lure holds), not fleeing, off cooldown, it looks at the beam (intent: `beam.rays`, or a charging
// Pulse's aim line); one passing within FEINT_READ cells of its centre starts a white chevron tell on the open side
// perpendicular to that ray, then it dashes that way (realized: body collision as ever). A 1-wide tunnel has no open side:
// it keeps coming, and the beam kills it. It reads the core, not the mode: Drift and Surge get the same Feint (D-002).
// `rng.feint` picks the side only when both are open. Never saved (S-78c: only `game.feintSeen`, the first-sight flag).
import { CELL, CORE_REVEAL, GLITCH_R, GLITCH_FADE_S, FEINT_READ, FEINT_TELL_S, FEINT_DASH_S, FEINT_CD_S, FEINT_LUNGE, FEINT_RGB, PULSE_RANGE, RESOURCE } from './config.js';

const NOSE = 12; // beam.js: rays start this far out from the core's centre

/** The Feint's beam-read state, made on first use. */
const state = e => e.feint || (e.feint = { tell: 0, dash: 0, cd: 0, nx: 0, ny: 0 });

/** A fleeing Feint drops a tell or dash in progress; the cooldown stays. (A lured one keeps reading: S-78b2b, D-236.) */
export function feintCalm(e) { if (e.feint) { e.feint.tell = 0; e.feint.dash = 0; } }

/** The rays the Feint can read this frame: the realized beam's, or a charging Pulse's aim line (clipped at the wall). */
function lines(game) {
  const b = game.beam, out = b.rays && b.rays.length ? b.rays.map(r => [r.ox, r.oy, r.ex, r.ey]) : [];
  if (!out.length && game.beamMode === 'pulse' && b.charge > 0) {
    const p = game.player, dx = Math.cos(p.angle), dy = Math.sin(p.angle), range = game.stat('range') * PULSE_RANGE;
    const hit = game.world.raycast(p.x, p.y, dx, dy, range + NOSE), len = hit ? Math.max(0, hit.dist - NOSE) : range;
    out.push([p.x + dx * NOSE, p.y + dy * NOSE, p.x + dx * (NOSE + len), p.y + dy * (NOSE + len)]);
  }
  return out;
}

/** The first line passing within FEINT_READ cells of the Feint, ≤ its length + 1 cell from its origin: [ux, uy] or null. */
export function readBeam(game, e) {
  for (const [ox, oy, ex, ey] of lines(game)) {
    const lx = ex - ox, ly = ey - oy, len = Math.hypot(lx, ly);
    if (len < 1e-6) continue;
    const ux = lx / len, uy = ly / len, rx = e.x - ox, ry = e.y - oy, t = rx * ux + ry * uy;
    if (t < 0 || t > len + CELL) continue;
    if (Math.abs(rx * uy - ry * ux) <= FEINT_READ * CELL) return [ux, uy];
  }
  return null;
}

/** The open side perpendicular to the ray: [nx, ny] (unit) or null when neither neighbour cell is open. */
function side(game, e, ux, uy) {
  const nx = -uy, ny = ux, cx = Math.floor(e.x / CELL), cy = Math.floor(e.y / CELL);
  const sx = Math.round(nx), sy = Math.round(ny), w = game.world;
  const a = !w.solid(cx + sx, cy + sy), b = !w.solid(cx - sx, cy - sy);
  if (!a && !b) return null;
  const k = a && b ? (game.rng.feint() < 0.5 ? 1 : -1) : a ? 1 : -1;
  return [nx * k, ny * k];
}

/** Once a frame while it walks the field or circles a Decoy (hunter.js). Returns the dash direction [x, y] (unit) while dashing, else null. */
export function feintStep(game, e, dt) {
  const s = state(e), h = game.hunt;
  if (s.dash > 0) {
    if ((s.dash -= dt) > 0) return [s.nx, s.ny];
    s.dash = 0; s.cd = FEINT_CD_S; return null;
  }
  if (s.tell > 0) {
    if ((s.tell -= dt) > 0) return null;
    s.tell = 0; s.dash = FEINT_DASH_S; h.dashes++; return [s.nx, s.ny];
  }
  if (s.cd > 0) { s.cd = Math.max(0, s.cd - dt); return null; }
  const u = readBeam(game, e);
  if (!u) return null;
  const n = side(game, e, u[0], u[1]);
  if (!n) { h.pinned++; return null; } // a tunnel: nowhere to go, it keeps coming
  // S-78b2 (D-230): the lunge, the open side tilted back up the ray toward its origin, so a dodge closes on the core
  const lx = n[0] - FEINT_LUNGE * u[0], ly = n[1] - FEINT_LUNGE * u[1], ll = Math.hypot(lx, ly);
  s.nx = lx / ll; s.ny = ly / ll; s.tell = FEINT_TELL_S; h.reads++;
  return null;
}

// ---------- S-78c reading it: first sight, minimap ----------
/** A live Feint within CORE_REVEAL of the core with no rock between: the core can see it. */
export function feintInSight(game, e) {
  if (e.hunter !== 'feint' || e.fade !== undefined || e.hp <= 0) return false;
  const p = game.player, dx = e.x - p.x, dy = e.y - p.y, d = Math.hypot(dx, dy);
  return d <= CORE_REVEAL && (d < 1 || !game.world.raycast(p.x, p.y, dx / d, dy / d, d));
}

/** Once a frame with hunters out (hunter.js): the first Feint ever seen in this world sets the saved `feintSeen` and
 *  toasts once (main.js 'feint-seen'). A reload or a mode switch never re-toasts: the flag is in the save. */
export function feintSight(game) {
  if (game.feintSeen || !game.hunters.some(e => feintInSight(game, e))) return;
  game.feintSeen = true; game.notify('feint-seen');
}

/** Minimap (hud.js): each Feint in sight now, a filled violet diamond (a Decoy's is a peach outline). */
export function drawFeintMarks(m, g, sc, note) {
  if (!g.hunters || !g.hunters.length) return;
  m.fillStyle = `rgb(${FEINT_RGB})`;
  for (const e of g.hunters) {
    if (!feintInSight(g, e)) continue;
    const x = e.x * sc, y = e.y * sc;
    m.beginPath(); m.moveTo(x, y - 3); m.lineTo(x + 3, y); m.lineTo(x, y + 3); m.lineTo(x - 3, y); m.closePath(); m.fill();
    if (note) note('feint', e.x, e.y);
  }
}

// ---------- drawing (hunter.js drawHunters) ----------
/** A Feint: an electric-violet diamond outline (Glitch size, cached glow sprite, D-051), not the Tracer's arrow. */
function feintSprite(R, white) {
  const r = GLITCH_R;
  return R.glowSprite(`fe-${white ? 1 : 0}`, r * 1.4 + 2 + 18 / (R.zoom * R.dpr), g => {
    g.shadowBlur = 14; g.lineWidth = 2.5; g.lineJoin = 'round';
    g.strokeStyle = g.fillStyle = g.shadowColor = white ? '#ffffff' : `rgb(${FEINT_RGB})`;
    g.beginPath(); g.moveTo(r * 1.3, 0); g.lineTo(0, r * 0.8); g.lineTo(-r * 1.1, 0); g.lineTo(0, -r * 0.8); g.closePath();
    g.stroke(); g.globalAlpha = 0.15; g.fill();
  });
}

/** Every Feint, over the darkness; the white tell chevron on its dash side. It is a static mark, so reduced motion keeps it
 *  (D-227, audit 184): it is the only warning of the dash. */
export function drawFeints(R, ctx, list) {
  for (const e of list) {
    if (e.hunter !== 'feint') continue;
    const fade = e.fade !== undefined ? Math.max(0, e.fade / GLITCH_FADE_S) : 1, sp = feintSprite(R, e.flash > 0), k = fade < 1 ? 0.4 + 0.6 * fade : 1;
    ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(e.spin); ctx.scale(k, k); ctx.globalAlpha = fade;
    ctx.drawImage(sp.canvas, -sp.half, -sp.half, sp.half * 2, sp.half * 2);
    ctx.restore();
    const s = e.feint;
    if (s && s.tell > 0 && fade === 1) { // the tell: a white chevron pointing the way it will go
      const a = Math.atan2(s.ny, s.nx), r = e.r;
      ctx.save(); ctx.translate(e.x + s.nx * r * 2, e.y + s.ny * r * 2); ctx.rotate(a);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(-r * 0.4, -r * 0.6); ctx.lineTo(r * 0.3, 0); ctx.lineTo(-r * 0.4, r * 0.6); ctx.stroke();
      ctx.restore();
    }
    if (e.carry.length) { ctx.fillStyle = RESOURCE[e.carry[0]].color; ctx.beginPath(); ctx.arc(e.x, e.y + e.r * 1.5, 2.5, 0, Math.PI * 2); ctx.fill(); }
    if (e.hp < e.maxHp && fade === 1) {
      ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(e.x - 12, e.y - 20, 24, 3);
      ctx.fillStyle = `rgb(${FEINT_RGB})`; ctx.fillRect(e.x - 12, e.y - 20, 24 * Math.max(0, e.hp / e.maxHp), 3);
    }
  }
}
