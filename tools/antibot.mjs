// S-107d (D-443): surgebot's `anti` route, one frame per call (bossrun.mjs --boss=anti). Rest / rise: walk in to C (it rises
// at BOSS_WAKE_R, the rim re-forms with the door at you). Live: pick the nearest spot 2–3.4 cells from C on 15° bearings
// whose own cell is open, whose mirror (C − ANTI_K × (S − C)) is a cell it bores (rock / dense / woven / ore: S-107e, D-445,
// dropped the bot's ore filter; a site or bedrock pins it for good, a free kill the bot does not take) and lies within the beam's reach (only past that when none is left);
// settle on it (NEAR, else SETTLE_S) and beam **only while it is open** (`a.open`), standing still. On unpin, step to
// another spot (tried spots are skipped until the next pin); a spot whose real mirror is open, or that has not pinned it in
// WAIT_S, is dropped; pinned out of reach or sight for OUT_S (deep in a bored tunnel), step on. `hold` s: the beam stays on
// that long past each unpin (a late release; 0 by default). `log`: pins, walks (unpin → next pin, s), outs, offs.
// S-121: STALE_S live with none of its hull gone (every rock its spots mirror into bored through, about 1 fight in 60): it walks off, as a player
// does, until the Antipode is back at rest, whole, and comes back in: the rim re-forms as it rises.
import { CELL, T, BOSS_WAKE_R } from '../src/config.js';
import { ANTI_K } from '../src/config-2.js';
import { BORE as ROCK } from '../src/anti.js'; // what it bores: the one set (audit 369; the bot's copy drifted once, D-443 → D-445)
const RADII = [2, 2.2, 2.4, 2.6, 2.8, 3, 3.2, 3.4], WAIT_S = 3, COOL = 60, NEAR = 0.12 * CELL, SETTLE_S = 0.5, OUT_S = 0.5, STALE_S = 60;

const mirrorRock = (w, a, x, y) => { const ccx = (a.cx + 0.5) * CELL, ccy = (a.cy + 0.5) * CELL;
  return ROCK.has(w.get(Math.floor((ccx - ANTI_K * (x - ccx)) / CELL), Math.floor((ccy - ANTI_K * (y - ccy)) / CELL))); };

/** The nearest spot (px) to (px, py): r in RADII cells from C, bearings in 15° steps, own cell open, mirror in rock, not tried. */
export function antiSpot(g, a, px, py, tried = new Set(), far = false) {
  const w = g.world, ccx = (a.cx + 0.5) * CELL, ccy = (a.cy + 0.5) * CELL, reach = g.beamRange() / ((1 + ANTI_K) * CELL);
  let best = null, bd = Infinity;
  for (let k = 0; k < 24; k++) for (let n = 0; n < RADII.length; n++) {
    if (RADII[n] > reach && !far) continue; // its mirror would lie past the beam's reach (`far`: none nearer is left)
    const th = k * Math.PI / 12, x = ccx + Math.cos(th) * RADII[n] * CELL, y = ccy + Math.sin(th) * RADII[n] * CELL;
    const i = Math.floor(y / CELL) * w.w + Math.floor(x / CELL), key = k * 8 + n;
    if (tried.has(key) || w.cells[i] !== T.EMPTY || !mirrorRock(w, a, x, y)) continue;
    const d = Math.hypot(x - px, y - py);
    if (d < bd) { bd = d; best = { x, y, i, key }; }
  }
  return best;
}

export function antiBrain({ g, drive, tick, setGoal, cellOf, now, skip, log, hold = 0 }) {
  const a = g.anti, p = g.player, W = g.world.w, dt = 1 / 60, tried = new Set();
  Object.assign(log, { pins: 0, walks: [], outs: 0, offs: 0, hold });
  let spot = null, outT = 0, away = false, wait = 0, wasOpen = false, unpinT = null, holdT = 0, f = 0, hp = Infinity, hpT = 0, off = false;
  const cool = new Map(), drop = () => { if (spot) tried.add(spot.key); spot = null; };
  const go = (key, fn) => {
    if (cool.get(key) > f) { drop(); tick(p); return; }
    setGoal(key, fn); if (drive() === 'skip') { skip(); cool.set(key, f + COOL); drop(); }
  };
  const outside = i => g.world.cells[i] === T.EMPTY && Math.hypot(i % W - a.cx, ((i / W) | 0) - a.cy) > 2 * BOSS_WAKE_R + 1;
  return () => {
    f++;
    if (a.state !== 'live' || a.hp < hp) { hp = a.state === 'live' ? a.hp : Infinity; hpT = now(); }
    if (a.state === 'live' && !off && now() - hpT > STALE_S) { off = true; log.offs++; drop(); wasOpen = false; unpinT = null; holdT = 0; }
    if (off && a.state !== 'rest') { if (outside(cellOf(p.x, p.y))) tick(p); else go('anti-off', outside); return; }
    off = false;
    if (a.state !== 'live') { // rest / rise: close in on C (open cells within 3 of it)
      const near = i => g.world.cells[i] === T.EMPTY && Math.hypot(i % W - a.cx, ((i / W) | 0) - a.cy) <= 3;
      if (near(cellOf(p.x, p.y))) tick(p); else go(`anti-in${a.state}`, near);
      return;
    }
    if (a.open && !away) {
      if (!wasOpen) { log.pins++; tried.clear(); outT = 0; if (unpinT !== null) log.walks.push(+(now() - unpinT).toFixed(2)); }
      wasOpen = true; wait = 0;
      const dx = a.x - p.x, dy = a.y - p.y, d = Math.hypot(dx, dy);
      const reach = d <= g.beamRange() + a.r && !g.world.raycast(p.x, p.y, dx / d, dy / d, Math.max(0, d - a.r));
      outT = reach ? 0 : outT + dt;
      if (outT <= OUT_S) { tick(p, null, a); return; } // stand still (no steering: a moving core moves I, which unpins it), beam it
      log.outs++; outT = 0; wasOpen = false; away = true; drop(); // pinned out of reach or sight (deep in a bored tunnel): step to a new spot
    }
    if (wasOpen) { wasOpen = false; unpinT = now(); holdT = hold; drop(); }
    if (holdT > 0) { holdT -= dt; tick(p, null, a); return; } // the late release: the beam stays on it, shut
    if (!spot) { spot = antiSpot(g, a, p.x, p.y, tried); wait = 0; if (!spot && tried.size) { tried.clear(); spot = antiSpot(g, a, p.x, p.y, tried); }
      if (!spot) spot = antiSpot(g, a, p.x, p.y, tried, true); if (!spot) { tick(p); return; } }
    if (cellOf(p.x, p.y) !== spot.i) { go(`anti-spot${spot.key}`, i => i === spot.i); return; }
    away = false; // on the new spot: a pin counts again
    const far = Math.hypot(spot.x - p.x, spot.y - p.y) > NEAR && wait < SETTLE_S, still = !far && (Math.hypot(p.vx, p.vy) < 5 || wait > SETTLE_S);
    if (still && !mirrorRock(g.world, a, p.x, p.y)) { drop(); tick(p); return; } // where it actually stands mirrors into open: next
    if ((wait += dt) > WAIT_S) { drop(); tick(p); return; } // no pin here in WAIT_S: next
    tick(far ? spot : p); // settle, fire only at a foe in reach (never at it shut)
  };
}
