// S-87c the Ripple (M21, D-274): one creature a gel pocket, under the gel and never drawn as a body there: rings spread
// from it instead. It moves cell to cell along 4-neighbour gel cells of its own pocket (a straight segment between two
// adjacent cell centres never leaves them), so it never leaves the gel. Two faces, one reward (pillar 3):
//  Surge (ambush): the core ≤ RIPPLE_NEAR cells in its pocket → a RIPPLE_TELL_S tell (rings tighten, a low cue), a lunge
//   (stops at the gel's edge; contact RIPPLE_DMG), then surfaced RIPPLE_UP_S: beamable (`beamFoes`), RIPPLE_HP hp (S-87c2: a
//   wound lasts across dives; only its return, a new game or a load resets it), the
//   Echo may shoot it, a Ward never (`ripple` flag). Else it dives, RIPPLE_COOL_S before it may lunge again.
//  Drift (tracking): never touches. The core near → it flees to its pocket's far cell leaving a ring trail, then surfaces
//   RIPPLE_SHOW_S there; the core touching it tags it. Else it dives (the same cool).
// Kill or tag: its pocket refills to GEL_BEADS + RIPPLE_PRISMS ▲ pickups; gone RIPPLE_BACK_S of play (saved as the third
// number of each `gel` entry). Not a hunter: no flow field, no Prism roll. Wanders by `rng.ripple`; rings are visual.
import {
  CELL, GEL_BEADS, GEL_DT_MAX, GEL_BEAD_RGB, RIPPLE_SPEED, RIPPLE_NEAR, RIPPLE_TELL_S, RIPPLE_LUNGE, RIPPLE_LUNGE_S, RIPPLE_DMG,
  RIPPLE_UP_S, RIPPLE_HP, RIPPLE_COOL_S, RIPPLE_FLEE, RIPPLE_SHOW_S, RIPPLE_PRISMS, RIPPLE_BACK_S, RIPPLE_R, RIPPLE_RING_S,
  RIPPLE_TRAIL_S, RIPPLE_RINGS, RIPPLE_RING_LIFE,
} from './config.js';

const FULL = (1 << GEL_BEADS) - 1;
const cx = (w, c) => (c % w.w + 0.5) * CELL, cy = (w, c) => (Math.floor(c / w.w) + 0.5) * CELL;
/** The cell under it: a route starts there, so the first segment (a point in it to a neighbour's centre) stays in the two. */
const here = (w, rp) => Math.floor(rp.y / CELL) * w.w + Math.floor(rp.x / CELL);

/** One Ripple a site (null for a site with no cells); it starts at the site's cell nearest its centre (seed-only). */
export function makeRipples(game) {
  const w = game.world;
  return game.gel.sites.map((s, id) => {
    if (!s.cells.length) return null;
    const home = s.cells.reduce((a, c) => Math.hypot(c % w.w - s.x, Math.floor(c / w.w) - s.y) < Math.hypot(a % w.w - s.x, Math.floor(a / w.w) - s.y) ? c : a);
    return { ripple: true, id, x: cx(w, home), y: cy(w, home), r: RIPPLE_R, cell: home, path: [], state: 'under', t: 0, cool: 0,
      hp: RIPPLE_HP, maxHp: RIPPLE_HP, flash: 0, back: 0, ringT: 0, rings: [], hit: false, dx: 0, dy: 0, kills: 0, tags: 0, lunges: 0 };
  });
}

/** BFS over the pocket's gel cells from `from` to `to`: the cells after `from`, in order ([] when unreachable). */
function route(w, id, from, to) {
  if (from === to) return [];
  const prev = new Map([[from, -1]]), q = [from];
  for (let i = 0; i < q.length; i++) {
    const c = q[i], x = c % w.w;
    for (const n of [x + 1 < w.w ? c + 1 : -1, x > 0 ? c - 1 : -1, c + w.w, c - w.w]) {
      if (n < 0 || n >= w.gel.length || w.gel[n] !== id + 1 || prev.has(n)) continue;
      prev.set(n, c);
      if (n === to) { const out = []; for (let k = n; k !== from; k = prev.get(k)) out.push(k); return out.reverse(); }
      q.push(n);
    }
  }
  return [];
}

/** Follow `rp.path` at `speed` px/s; true once it is empty (arrived). */
function follow(w, rp, speed, dt) {
  let left = speed * dt;
  while (left > 0 && rp.path.length) {
    const c = rp.path[0], tx = cx(w, c), ty = cy(w, c), d = Math.hypot(tx - rp.x, ty - rp.y);
    if (d <= left) { rp.x = tx; rp.y = ty; rp.cell = c; rp.path.shift(); left -= d; }
    else { rp.x += (tx - rp.x) / d * left; rp.y += (ty - rp.y) / d * left; left = 0; }
  }
  return !rp.path.length;
}

const ring = (rp, tight) => { rp.rings.push({ x: rp.x, y: rp.y, t: 0, tight }); if (rp.rings.length > RIPPLE_RINGS) rp.rings.shift(); };
const dive = rp => { rp.state = 'under'; rp.cool = RIPPLE_COOL_S; rp.path = []; rp.hit = false; };

/** Mode switch, death, respawn: every live Ripple dives (a tell, lunge, flee or surface is called off). B-135: one
 *  already at hp 0 (the beam or Echo killed it this frame, before its own pass) pays its kill now instead of diving. */
export function resetRipples(game) {
  for (const rp of (game.gel && game.gel.ripples) || []) if (rp && rp.state !== 'gone') { if (rp.hp <= 0) reward(game, rp, 'kill'); else dive(rp); }
}

/** Kill (Surge) or tag (Drift): the pocket full at once + RIPPLE_PRISMS ▲ pickups; gone RIPPLE_BACK_S of play. */
function reward(game, rp, how) {
  const b = game.gel.beads[rp.id];
  b[0] = FULL; b[1] = 0;
  for (let i = 0; i < RIPPLE_PRISMS; i++) game.spawnPickup(rp.x, rp.y, 'prism', true);
  game.burst(rp.x, rp.y, 18, `rgb(${GEL_BEAD_RGB})`, 200);
  if (how === 'kill') { game.audio.enemyDie(); rp.kills++; } else { game.audio.pickup('prism'); rp.tags++; }
  rp.state = 'gone'; rp.back = RIPPLE_BACK_S; rp.rings = []; rp.path = []; rp.flash = 0;
}

/** Once a frame, after the beam (a kill on the last surfaced frame pays). */
export function updateRipples(game, dt) {
  const g = game.gel, w = game.world, p = game.player;
  if (!g || !g.ripples || game.endSeq) return;
  const step = Math.min(dt, GEL_DT_MAX), pc = Math.floor(p.y / CELL) * w.w + Math.floor(p.x / CELL), surge = game.mode === 'surge';
  g.ripples.forEach(rp => {
    if (!rp || !g.sites[rp.id].on) return;
    for (const o of rp.rings) o.t += dt;
    rp.rings = rp.rings.filter(o => o.t < RIPPLE_RING_LIFE);
    if (rp.state === 'gone') {
      if ((rp.back -= step) > 0) return;
      const cells = g.sites[rp.id].cells, c = cells[Math.floor(game.rng.ripple() * cells.length)];
      Object.assign(rp, { back: 0, x: cx(w, c), y: cy(w, c), cell: c, hp: RIPPLE_HP });
      dive(rp); rp.cool = 0;
      return;
    }
    rp.flash = Math.max(0, rp.flash - dt); rp.cool = Math.max(0, rp.cool - dt);
    const d = Math.hypot(p.x - rp.x, p.y - rp.y), near = w.gel[pc] === rp.id + 1 && d <= RIPPLE_NEAR * CELL;
    if (rp.state === 'under') {
      if (near && rp.cool <= 0) {
        if (surge) { rp.state = 'tell'; rp.t = RIPPLE_TELL_S; rp.path = []; game.audio.rippleTell(); return; }
        let far = rp.cell, fd = -1;
        for (const c of g.sites[rp.id].cells) { const e = Math.hypot(cx(w, c) - p.x, cy(w, c) - p.y); if (e > fd) { fd = e; far = c; } }
        rp.state = 'flee'; rp.path = route(w, rp.id, here(w, rp), far); rp.ringT = 0; return;
      }
      if (!rp.path.length) { const cells = g.sites[rp.id].cells; rp.path = route(w, rp.id, here(w, rp), cells[Math.floor(game.rng.ripple() * cells.length)]); }
      follow(w, rp, RIPPLE_SPEED, dt);
      if ((rp.ringT -= dt) <= 0) { rp.ringT += RIPPLE_RING_S; ring(rp, false); }
    } else if (rp.state === 'tell') {
      if ((rp.t -= dt) > 0) return;
      const k = d || 1;
      rp.state = 'lunge'; rp.t = RIPPLE_LUNGE_S; rp.dx = (p.x - rp.x) / k; rp.dy = (p.y - rp.y) / k; rp.hit = false; rp.lunges++;
    } else if (rp.state === 'lunge') {
      const nx = rp.x + rp.dx * RIPPLE_LUNGE * dt, ny = rp.y + rp.dy * RIPPLE_LUNGE * dt, nc = Math.floor(ny / CELL) * w.w + Math.floor(nx / CELL);
      const inside = w.gel[nc] === rp.id + 1;
      if (inside) { rp.x = nx; rp.y = ny; rp.cell = nc; }
      if (!rp.hit && Math.hypot(p.x - rp.x, p.y - rp.y) < rp.r + p.r) {
        rp.hit = true;
        if (p.invuln <= 0) game.hurtPlayer(RIPPLE_DMG, rp.dx, rp.dy);
        if (rp.state !== 'lunge') return; // the hit destabilized the core (resetRipples)
      }
      if (rp.hit || !inside || (rp.t -= dt) <= 0) { rp.state = 'up'; rp.t = RIPPLE_UP_S; }
    } else if (rp.state === 'flee') {
      if ((rp.ringT -= dt) <= 0) { rp.ringT += RIPPLE_TRAIL_S; ring(rp, false); }
      if (follow(w, rp, RIPPLE_FLEE, dt)) { rp.state = 'up'; rp.t = RIPPLE_SHOW_S; }
    } else { // 'up': surfaced
      if (surge && rp.hp <= 0) { reward(game, rp, 'kill'); return; }
      if (!surge && d < rp.r + p.r) { reward(game, rp, 'tag'); return; }
      if ((rp.t -= dt) <= 0) dive(rp);
    }
  });
}

/** For beamFoes: the Ripples surfaced in Surge (the beam, Arc and the Echo may hit them; ward.js skips `ripple`). */
export function rippleFoes(game) {
  if (game.mode !== 'surge' || !game.gel || !game.gel.ripples) return null;
  const out = game.gel.ripples.filter(rp => rp && rp.state === 'up' && rp.hp > 0 && game.gel.sites[rp.id].on);
  return out.length ? out : null;
}

// ---------- drawing (render.js, over the darkness: the rings are how it is seen) ----------
/** Rings (spreading; a tell's tighten; under reduced motion each a still ring), and the body only while surfaced. */
export function drawRipples(R, ctx, left, top, vw, vh) {
  const g = R.game, still = g.settings && g.settings.reducedMotion;
  if (!g.gel || !g.gel.ripples) return;
  let n = 0;
  ctx.save(); ctx.strokeStyle = `rgb(${GEL_BEAD_RGB})`; ctx.lineWidth = 1.5;
  for (const rp of g.gel.ripples) {
    if (!rp || rp.state === 'gone' || !g.gel.sites[rp.id].on) continue;
    if (rp.x < left - 40 || rp.y < top - 40 || rp.x > left + vw + 40 || rp.y > top + vh + 40) continue;
    for (const o of rp.rings) {
      const f = o.t / RIPPLE_RING_LIFE;
      ctx.globalAlpha = still ? 0.45 : 0.6 * (1 - f);
      ctx.beginPath(); ctx.arc(o.x, o.y, still ? 10 : 4 + 18 * f, 0, Math.PI * 2); ctx.stroke(); n++;
    }
    if (rp.state === 'tell') { // rings tighten toward it as the lunge nears
      const k = 1 - Math.max(0, rp.t) / RIPPLE_TELL_S;
      for (let j = 0; j < 2; j++) { ctx.globalAlpha = 0.5 + 0.4 * k; ctx.beginPath(); ctx.arc(rp.x, rp.y, (still ? 14 : 26 - 18 * k) + j * 6, 0, Math.PI * 2); ctx.stroke(); n++; }
    }
    if (rp.state === 'up' || rp.state === 'lunge') { // surfaced: a jade lens, a white flash when hit
      ctx.globalAlpha = 1; ctx.strokeStyle = rp.flash > 0 ? '#ffffff' : `rgb(${GEL_BEAD_RGB})`; ctx.fillStyle = `rgba(${GEL_BEAD_RGB}, 0.25)`;
      ctx.beginPath(); ctx.ellipse(rp.x, rp.y, rp.r, rp.r * 0.6, Math.atan2(g.player.y - rp.y, g.player.x - rp.x), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(rp.x, rp.y, 2.5, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = `rgb(${GEL_BEAD_RGB})`;
      if (g.mode === 'surge' && rp.state === 'up' && rp.hp < rp.maxHp) {
        ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(rp.x - 12, rp.y - 18, 24, 3);
        ctx.fillStyle = `rgb(${GEL_BEAD_RGB})`; ctx.fillRect(rp.x - 12, rp.y - 18, 24 * Math.max(0, rp.hp / rp.maxHp), 3);
      }
      n++;
    }
  }
  ctx.restore();
  R.rippleMarks = n; // tests read it
}
