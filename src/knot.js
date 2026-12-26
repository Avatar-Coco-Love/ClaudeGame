// S-99a Knots (M28, D-356): a lone T.KNOT cell sealed in Veil / Deep rock. The beam may cut round it, never into it:
// broken, the knot shatters (no pay, the site spent). Intent vs realized: the player carves a moat; the knot is freed only
// when its 8-connected solid region (not EMPTY, not laid by hand) is ≤ KNOT_ISLE cells, checked after any break within KNOT_NEAR
// cells (Chebyshev) of a live knot, by anyone (beam, Pulse, Arc, the Echo, a Burrower). Freed, it pays KNOT_PAY at its
// cell as forced pickups and the cell opens (no yield). One rule in Drift and Surge. KNOT_COUNT sites a ring, chosen on the
// world as generated (a grown world's from its 160 frame, `framed`), each site its own stream 'knot:' + k (D-025). Saved:
// `knots` (a byte a site: 0 live, 1 freed, 2 shattered) and `knotSkip` (sites an old save had seen, D-023).
import { RINGS, T, CELL, KINDS } from './config.js';
import { KNOT_COUNT, KNOT_SEAL, KNOT_GAP, KNOT_TRIES, KNOT_INSET, KNOT_NEAR, KNOT_ISLE, KNOT_PAY } from './config-2.js';
import { seededStream, insideBorder } from './world.js';
import { bolideSites } from './bolide.js';
import { seepTaken, seepSites } from './seep.js';
import { temperTaken, temperSites } from './temper.js';
import { SPIRE_HALF } from './spire.js';
import { siteCount } from './lean.js';
import { seamSites } from './seam.js';
import { workSites } from './work.js';

const RING = { veil: 1, deep: 2 }, KEYS = Object.keys(KNOT_COUNT);
export const KNOT_MAX = KEYS.reduce((n, k) => n + KNOT_COUNT[k], 0);
const NATURAL = new Set([T.ROCK, T.DENSE, T.CRYSTAL, T.PRISM, T.LUMEN, T.TIDE, T.CALX]);
export const LIVE = 0, FREED = 1, SHATTERED = 2;

function band(world, ring) {
  const r1 = ring + 1 < world.profile.rings ? RINGS[ring + 1].r0 : world.w / 2;
  return [RINGS[ring].r0 + KNOT_INSET, r1 - KNOT_INSET];
}

/** One pass over the site chain a knot sits at the end of (audit 299 debt: Game drew seepTaken 3×, vents / lairs 3×):
 *  seeps, bolides, temper veins (`tk`: their temperTaken, vents and lairs), knots. `anomalies`: as temperTaken's.
 *  The knot keeps clear of the bolides' list (vaults, Spires, gel pockets, chords, springs) + the bolides, Anomalies,
 *  lairs and temper veins; `cells`: every cell those sites own (gel, chord, vault cells), never inside a knot's seal.
 *  S-102a: then the seams (seam.js), clear of all those and the knots. S-118a1: last the old works (work.js), clear of all. */
export function siteChain(world, spires, anomalies, lean = null) { // S-100a: `lean` sets each family's count (lean.js)
  const t = seepTaken(world, spires, lean), seeps = seepSites(world, t.taken, t.gel, lean), bt = [...t.taken, ...seeps];
  const bolides = bolideSites(world, bt, t.gel, lean), tk = temperTaken(world, spires, anomalies), tempers = temperSites(world, spires, undefined, tk); // D-364
  const taken = [...bt, ...bolides, ...tk.taken, ...tempers], cells = new Set(t.gel);
  for (const s of taken) if (Array.isArray(s.cells)) for (const c of s.cells) cells.add(c);
  const kt = { taken, cells, spires: spires || [] };
  const knots = knotSites(world, kt, lean); // S-102a: the seams last, clear of the knots too (D-387)
  const st = { ...kt, taken: [...taken, ...knots] }, seams = seamSites(world, st, lean);
  return { seeps, bolides, tempers, tk, kt, knots, seams, works: workSites(world, { ...st, seams }) };
}
export const knotTaken = (world, spires, lean = null) => siteChain(world, spires, undefined, lean).kt;

/** Knot sites: [{ x, y, ring, key }], Veil first, then Deep; site k draws from its own stream 'knot:' + k (D-025). The
 *  (2·KNOT_SEAL + 1)² square round the centre is all natural rock / ore of the ring, no other site's cell. World as generated. */
export function knotSites(world, { taken, cells, spires }, lean = null) {
  const W = world.w, c = W / 2, out = [], S = KNOT_SEAL, near = new Uint8Array(W * W);
  const disc = (bx, by) => { // every cell closer than KNOT_GAP to (bx, by): the same test as a scan of `taken` (B-158)
    for (let y = Math.max(0, Math.floor(by - KNOT_GAP)); y <= Math.min(W - 1, Math.ceil(by + KNOT_GAP)); y++)
      for (let x = Math.max(0, Math.floor(bx - KNOT_GAP)); x <= Math.min(W - 1, Math.ceil(bx + KNOT_GAP)); x++) if (Math.hypot(bx - x, by - y) < KNOT_GAP) near[y * W + x] = 1;
  };
  for (const b of taken) disc(b.x, b.y);
  let k = 0;
  for (const key of KEYS) {
    const ring = RING[key], [d0, d1] = band(world, ring);
    for (let n = 0, N = siteCount(KNOT_COUNT[key], 'knot', lean); n < N; n++, k++) {
      const rand = seededStream(world.seed, 'knot:' + k);
      for (let t = 0; t < KNOT_TRIES; t++) {
        const a = rand() * Math.PI * 2, d = d0 + rand() * (d1 - d0);
        const x = Math.floor(c + Math.cos(a) * d), y = Math.floor(c + Math.sin(a) * d);
        const dc = Math.hypot(x + 0.5 - c, y + 0.5 - c);
        if (dc < d0 || dc > d1 || !insideBorder(x, y, S + 1, W, W)) continue;
        if (near[y * W + x]) continue;
        if (spires.some(s => Math.max(Math.abs(s.x - x), Math.abs(s.y - y)) <= SPIRE_HALF + S)) continue; // the Spire stamp comes later
        let sealed = true;
        for (let j = -S; j <= S && sealed; j++) for (let i = -S; i <= S; i++) {
          const q = (y + j) * W + x + i;
          if (!NATURAL.has(world.cells[q]) || cells.has(q) || world.rings[q] !== ring) { sealed = false; break; }
        }
        if (!sealed) continue;
        out.push({ x, y, ring, key }); disc(x, y);
        break;
      }
    }
  }
  return out;
}

/** A world's knot sites (a grown world's from its frame, shifted): what Game and the save upgrade both call. */
export const knotSitesOf = (world, spires, lean = null) => siteChain(world, spires, undefined, lean).knots;

/** The seal square (the save upgrade skips a site with an explored / broken cell in it, D-023). */
export const knotFootprint = (s, W) => { const o = []; for (let j = -KNOT_SEAL; j <= KNOT_SEAL; j++) for (let i = -KNOT_SEAL; i <= KNOT_SEAL; i++) o.push((s.y + j) * W + s.x + i); return o; };
export const seenKnots = (sites, W, ex, br) => sites.map((s, i) => knotFootprint(s, W).some(c => ex[c] || br[c]) ? i : -1).filter(i => i >= 0);
export const validKnotSkip = (v, max = KNOT_MAX) => Array.isArray(v) ? v.filter(i => Number.isInteger(i) && i >= 0 && i < max) : []; // S-100a: max per game

/** Re-types each site not in `skip` as T.KNOT (before a save's broken cells); hooks the break listener. */
export function makeKnots(game, sites, skip) {
  const w = game.world;
  sites.forEach((s, id) => {
    s.on = !skip.includes(id); s.state = LIVE;
    if (!s.on) return;
    const i = s.y * w.w + s.x;
    w.cells[i] = T.KNOT; w.damage[i] = 0;
  });
  game.knots = { sites, last: null };
  if (sites.some(s => s.on)) w.listeners.push((x, y) => knotBreak(game, x, y));
}

/** After a save's broken cells (`raw`: the save's `knots`): a spent site stays spent; a live one whose cell is open is shattered. */
export function loadKnots(game, raw) {
  const w = game.world;
  game.knots.sites.forEach((s, id) => {
    if (!s.on) return;
    const e = Array.isArray(raw) ? raw[id] : LIVE, i = s.y * w.w + s.x;
    s.state = e === FREED || e === SHATTERED ? e : w.cells[i] === T.KNOT ? LIVE : SHATTERED;
    if (s.state !== LIVE && w.cells[i] === T.KNOT) { w.cells[i] = T.EMPTY; w.broken[i] = 1; w.markDirty(s.x, s.y); }
  });
}

export const saveKnots = game => game.knots.sites.map(s => (s.on ? s.state : LIVE));
export const liveKnots = game => game.knots.sites.filter(s => s.on && s.state === LIVE);

const solid = t => t !== T.EMPTY && t !== T.WOVEN && t !== T.SET;

/** The knot's 8-connected solid region as a Set of cell indices; the flood stops at `cap` + 1 cells (never the whole cave). */
export function islandCells(world, s, cap = KNOT_ISLE) {
  const W = world.w, start = s.y * W + s.x, seen = new Set([start]), todo = [start];
  if (!solid(world.cells[start])) return new Set();
  while (todo.length) {
    const q = todo.pop(), qx = q % W, qy = (q - qx) / W;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      const x = qx + i, y = qy + j, n = y * W + x;
      if ((i || j) && world.inBounds(x, y) && !seen.has(n) && solid(world.cells[n])) {
        seen.add(n); todo.push(n);
        if (seen.size > cap) return seen;
      }
    }
  }
  return seen;
}
export const islandSize = (world, s, cap = KNOT_ISLE) => islandCells(world, s, cap).size;

function knotBreak(game, x, y) {
  const w = game.world;
  for (const s of game.knots.sites) {
    if (!s.on || s.state !== LIVE) continue;
    const d = Math.max(Math.abs(s.x - x), Math.abs(s.y - y));
    if (d > KNOT_NEAR) continue;
    s.ties = null; // S-99b2: the cached tie cells (knotview.js) are counted again after a nearby break
    if (w.cells[s.y * w.w + s.x] !== T.KNOT) { spend(game, s, SHATTERED); continue; } // the knot itself broke: no pay
    if (islandSize(w, s) <= KNOT_ISLE) free(game, s);
  }
}

function spend(game, s, state) {
  s.state = state;
  game.knots.last = { state, key: s.key, pay: state === FREED ? { ...KNOT_PAY[s.key] } : null };
  const cx = (s.x + 0.5) * CELL, cy = (s.y + 0.5) * CELL;
  if (game.burst) game.burst(cx, cy, state === FREED ? 36 : 18, game.world.look(s.x, s.y, T.KNOT).edge, state === FREED ? 240 : 140);
  if (game.audio) { if (state === FREED) game.audio.depositDone(2); else game.audio.knotCrack(); } // S-99b1: the bank chime / a dull crack
  game.notify(state === FREED ? 'knot-freed' : 'knot-shattered');
}

function free(game, s) {
  const pay = KNOT_PAY[s.key], cx = (s.x + 0.5) * CELL, cy = (s.y + 0.5) * CELL;
  spend(game, s, FREED);
  game.world.destroy(s.x, s.y); // opens the cell (marked broken, so a reload keeps it open); the listener skips a spent site
  for (const kind of KINDS) for (let i = 0; i < (pay[kind] || 0); i++) game.spawnPickup(cx, cy, kind, true);
}

/** Tools only (runBot `knot: 'off'`, as clearTempers): knot cells back to generated terrain, so older bot gates keep their numbers. */
export function clearKnots(game) {
  const w = game.world, gen = new w.constructor(w.seed, game.vaultSkip, w.w, w.frame);
  for (const s of game.knots.sites) { const i = s.y * w.w + s.x; if (s.on && w.cells[i] === T.KNOT) w.cells[i] = gen.cells[i]; s.on = false; }
}

/** The cells a game's sites re-typed (live or spent): tests read them as generated, as bolideStamped. */
export const knotStamped = game => new Set(game.knots.sites.filter(s => s.on).map(s => s.y * game.world.w + s.x));
