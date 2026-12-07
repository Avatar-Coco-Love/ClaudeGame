// S-92a Bolides (M25, D-300): heavy crystal bodies the core tows home. BOLIDE_COUNT sites in the Veil and the Deep, each a
// 3×3 pocket stamped open in natural rock / ore (its ring of 16 stays as generated), the bolide resting at the centre. The
// core latches one on touch; each frame it springs toward the point BOLIDE_LINE cells behind the core (a damped spring),
// moved by `moveBody` (axis-separated, no corner assist: BOLIDE_R is wider than half a cell, so a road home must be 2 wide).
// The core's thrust is × BOLIDE_DRAG; past BOLIDE_TAUT the core is held (its velocity away removed). Gel clings to it as
// to the core. Its centre inside NEXUS_RADIUS banks BOLIDE_PAY once. The core falling unlatches it where it is. One rule in
// Drift and Surge; creatures, bolts, the Echo ignore it; the Weave never lays a cell it overlaps. Saved: `bolides`
// ([state, x, y] a site, cells to 0.01; latched is not saved) and `bolideSkip` (sites an old save had seen, D-023).
import { RINGS, T, CELL, PLAYER_R, NEXUS_RADIUS, GEL_CLING_S, GEL_ACCEL, GEL_SPEED, KINDS } from './config.js';
import { BOLIDE_COUNT, BOLIDE_GAP, BOLIDE_TRIES, BOLIDE_INSET, BOLIDE_R, BOLIDE_TOUCH, BOLIDE_LINE, BOLIDE_TAUT, BOLIDE_DRAG,
  BOLIDE_K, BOLIDE_DAMP, BOLIDE_DT_MAX, BOLIDE_PAY } from './config-2.js';
import { seededStream, insideBorder } from './world.js';
import { moveBody, collides } from './body.js';
import { gelAt } from './gel.js';
import { seepTaken, seepSites } from './seep.js';
import { siteCount } from './lean.js';

const RING = { veil: 1, deep: 2 }, KEYS = Object.keys(BOLIDE_COUNT);
export const BOLIDE_MAX = KEYS.reduce((n, k) => n + BOLIDE_COUNT[k], 0);
const NATURAL = new Set([T.ROCK, T.DENSE, T.CRYSTAL, T.PRISM, T.LUMEN, T.TIDE, T.CALX]);
const RPX = BOLIDE_R * CELL;

function band(world, ring) {
  const r1 = ring + 1 < world.profile.rings ? RINGS[ring + 1].r0 : world.w / 2;
  return [RINGS[ring].r0 + BOLIDE_INSET, r1 - BOLIDE_INSET];
}

/** What a bolide keeps clear of: the seeps' list (vaults, Spires, gel pockets, chord centres) + the springs; `gel` as there. */
export function bolideTaken(world, spires, lean = null) {
  const t = seepTaken(world, spires, lean);
  return { taken: [...t.taken, ...seepSites(world, t.taken, t.gel, lean)], gel: t.gel };
}

/** Bolide sites: [{ x, y, ring, key }], Veil first, then Deep; site k draws from its own stream 'bolide:' + k (D-025),
 *  so one site's tries never move another's. World as generated. */
export function bolideSites(world, taken, gel = new Set(), lean = null) {
  const W = world.w, c = W / 2, out = [];
  let k = 0;
  for (const key of KEYS) {
    const ring = RING[key], [d0, d1] = band(world, ring);
    for (let n = 0, N = siteCount(BOLIDE_COUNT[key], 'bolide', lean); n < N; n++, k++) {
      const rand = seededStream(world.seed, 'bolide:' + k);
      for (let t = 0; t < BOLIDE_TRIES; t++) {
        const a = rand() * Math.PI * 2, d = d0 + rand() * (d1 - d0);
        const x = Math.floor(c + Math.cos(a) * d), y = Math.floor(c + Math.sin(a) * d);
        const dc = Math.hypot(x + 0.5 - c, y + 0.5 - c);
        if (dc < d0 || dc > d1 || !insideBorder(x, y, 3, W, W)) continue;
        { const nb = b => Math.hypot(b.x - x, b.y - y) < BOLIDE_GAP; if (taken.some(nb) || out.some(nb)) continue; } // audit 324: no array copy a try (B-158)
        let sealed = true;
        for (let j = -2; j <= 2 && sealed; j++) for (let i = -2; i <= 2; i++) {
          const q = (y + j) * W + x + i;
          if (!NATURAL.has(world.cells[q]) || gel.has(q) || world.rings[q] !== ring) { sealed = false; break; }
        }
        if (!sealed) continue;
        out.push({ x, y, ring, key });
        break;
      }
    }
  }
  return out;
}

/** The 5×5 footprint (the save upgrade skips a site with any explored / broken cell in it, D-023). */
export const bolideFootprint = (s, W) => { const o = []; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) o.push((s.y + j) * W + s.x + i); return o; };
export const seenBolides = (sites, W, ex, br) => sites.map((s, i) => bolideFootprint(s, W).some(c => ex[c] || br[c]) ? i : -1).filter(i => i >= 0);
export const validBolideSkip = (v, max = BOLIDE_MAX) => Array.isArray(v) ? v.filter(i => Number.isInteger(i) && i >= 0 && i < max) : []; // S-100a: max per game

const centre = s => ({ x: (s.x + 0.5) * CELL, y: (s.y + 0.5) * CELL });

/** Stamps every site not in `skip` (before a save's broken cells): the 3×3 open, the bolide resting at its centre. */
export function makeBolides(game, sites, skip) {
  const w = game.world, W = w.w;
  sites.forEach((s, id) => {
    s.on = !skip.includes(id); s.state = 0; s.b = { ...centre(s), r: RPX, vx: 0, vy: 0 }; s.cling = 0;
    if (!s.on) return;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const k = (s.y + j) * W + s.x + i; w.cells[k] = T.EMPTY; w.damage[k] = 0; }
  });
  return { sites, latched: -1, banked: null };
}

/** After a save's broken cells: each live site's state and resting point (`raw`: the save's `bolides`). A point that is
 *  malformed, off the world or inside rock loads at the site's centre (B-037). */
export function loadBolides(game, raw) {
  const w = game.world;
  game.bolides.sites.forEach((s, id) => {
    const e = Array.isArray(raw) ? raw[id] : null;
    if (!s.on || !Array.isArray(e)) return;
    if (e[0] === 1) { s.state = 1; s.on = false; return; }
    const x = Number(e[1]) * CELL, y = Number(e[2]) * CELL;
    if (Number.isFinite(x) && Number.isFinite(y) && x > 0 && y > 0 && x < w.w * CELL && y < w.h * CELL && !collides(w, x, y, RPX)) { s.b.x = x; s.b.y = y; }
  });
}

const r2 = v => Math.round(v / CELL * 100) / 100;
export const saveBolides = game => game.bolides.sites.map(s => [s.state, r2(s.b.x), r2(s.b.y)]);

/** The live bolide bodies (the Weave refuses a cell one overlaps). */
export const bolideBodies = game => game.bolides.sites.filter(s => s.on).map(s => s.b);
/** The towed site, or null. */
export const towed = game => { const B = game.bolides; return B.latched >= 0 ? B.sites[B.latched] : null; };
/** The core's thrust factor: BOLIDE_DRAG while towing, else 1. */
export const towDrag = game => towed(game) ? BOLIDE_DRAG : 1;
/** The core fell: the bolide rests where it is (both modes); a touch relatches. */
export function unlatchBolide(game) {
  const s = towed(game);
  if (s) { s.b.vx = 0; s.b.vy = 0; }
  game.bolides.latched = -1;
}

/** Play time, after the core moved: latch on touch, spring the towed bolide, hold the core when taut, bank at the Nexus. */
export function updateBolides(game, dt) {
  const B = game.bolides, p = game.player, w = game.world, reach = PLAYER_R + RPX + BOLIDE_TOUCH;
  if (B.latched < 0) B.latched = B.sites.findIndex(s => s.on && Math.hypot(p.x - s.b.x, p.y - s.b.y) <= reach);
  const s = towed(game);
  if (!s) return;
  const b = s.b, h = Math.min(dt, BOLIDE_DT_MAX);
  s.cling = gelAt(w, b.x, b.y) ? 1 : Math.max(0, s.cling - h / GEL_CLING_S); // S-87a: one rule, the core's
  const ga = 1 - (1 - GEL_ACCEL) * s.cling, gs = 1 - (1 - GEL_SPEED) * s.cling;
  let dx = b.x - p.x, dy = b.y - p.y, d = Math.hypot(dx, dy) || 1;
  const tx = p.x + dx / d * BOLIDE_LINE * CELL, ty = p.y + dy / d * BOLIDE_LINE * CELL;
  b.vx += ((tx - b.x) * BOLIDE_K - b.vx * BOLIDE_DAMP) * h * ga;
  b.vy += ((ty - b.y) * BOLIDE_K - b.vy * BOLIDE_DAMP) * h * ga;
  const m = moveBody(w, b, b.vx * h * gs, b.vy * h * gs);
  if (h > 0) { b.vx = m.x / h / gs; b.vy = m.y / h / gs; } // a wall stops it (no charge-up against rock)
  dx = b.x - p.x; dy = b.y - p.y; d = Math.hypot(dx, dy) || 1;
  const taut = BOLIDE_TAUT * CELL;
  if (d > taut) { // held: the core is pulled back to the line's length and loses its speed away from the bolide
    moveBody(w, p, dx / d * (d - taut), dy / d * (d - taut));
    const away = -(p.vx * dx + p.vy * dy) / d;
    if (away > 0) { p.vx += dx / d * away; p.vy += dy / d * away; }
  }
  if (game.audio) { game.audio.bolideHum(); if (d > taut && !B.taut) game.audio.bolideKnock(); } // S-92b: hum while towing, knock going taut
  B.taut = d > taut;
  if (Math.hypot(b.x - game.nexus.x, b.y - game.nexus.y) < NEXUS_RADIUS) bank(game, s);
}

function bank(game, s) {
  const pay = BOLIDE_PAY[s.key];
  for (const k of KINDS) game.bank[k] += pay[k] || 0;
  s.state = 1; s.on = false; game.bolides.latched = -1; game.bolides.taut = false;
  game.bolides.banked = { ...pay };
  if (game.audio) game.audio.depositDone(Object.keys(pay).length); // S-92b: the bank chime
  game.notify('bolide');
}

/** Tools only (runBot `bolide: 'off'`, as clearSeeps): pockets back to generated terrain, no bolide live, so older bot
 *  gates keep their numbers. */
export function clearBolides(game) {
  const w = game.world, gen = new w.constructor(w.seed, game.vaultSkip, w.w, w.frame), W = w.w;
  for (const s of game.bolides.sites) {
    if (s.on) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const k = (s.y + j) * W + s.x + i; if (!w.broken[k]) w.cells[k] = gen.cells[k]; }
    s.on = false;
  }
  game.bolides.latched = -1;
}

/** The cells a game's sites stamped (each 3×3, live or banked): tests read them as generated, as springs. */
export function bolideStamped(game) {
  const W = game.world.w, out = new Set();
  for (const s of game.bolides.sites) if (s.on || s.state === 1) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) out.add((s.y + j) * W + s.x + i);
  return out;
}
