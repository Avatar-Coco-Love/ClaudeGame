// S-91a Seeps (M24, D-293): springs of light the player steers by carving. SEEP_COUNT sites in the Veil and the Deep, each one
// T.EMPTY spring sealed in ring T.ROCK (its 8 neighbours), placed on the world as generated. A spring wakes the first time
// one of its 4 neighbours is open; then SEEP_RATE times a second it floods the open cell nearest the spring by 4-connected
// path through the flood (ties by index), up to SEEP_REACH cells with the spring. Volume is fixed: a flooded cell that
// turns solid (a Weave, a re-crusted Geode) drops out and frees its volume. Ore 4-adjacent to the flood is steeped: it
// yields SEEP_BONUS more of its kind when it breaks (any beam, the Echo too). One rule in Drift and Surge; creatures ignore
// it. Saved: `seeps` (per site its flooded cells, in order; [] = unwoken) and `seepSkip` (D-023, D-296).
import { RINGS, T, SEEP_COUNT, SEEP_GAP, SEEP_TRIES, SEEP_RATE, SEEP_REACH, SEEP_BONUS, SEEP_HEAR, CELL } from './config.js';
import { seededStream, insideBorder } from './world.js';
import { gelSites } from './gel.js';
import { chordSites } from './chord.js';
import { siteCount } from './lean.js';

const RING = { veil: 1, deep: 2 }, KEYS = Object.keys(SEEP_COUNT);
export const SEEP_MAX = KEYS.reduce((n, k) => n + SEEP_COUNT[k], 0);
const NATURAL = new Set([T.ROCK, T.DENSE, T.CRYSTAL, T.PRISM, T.LUMEN, T.TIDE, T.CALX]);
const N4 = [[0, -1], [1, 0], [0, 1], [-1, 0]];

function band(world, ring) {
  const r1 = ring + 1 < world.profile.rings ? RINGS[ring + 1].r0 : world.w / 2;
  return [RINGS[ring].r0 + 3, r1 - 3];
}

/** What a seep keeps clear of (SEEP_GAP from each centre): vaults, Spires, gel pockets, chord centres. `gel`: the pockets' cells
 *  (read as open, so the choice is the same before and after the gel is carved). World as generated (chordSites reads it). */
export function seepTaken(world, spires, lean = null) {
  const gs = gelSites(world.seed, world.w, spires);
  return { taken: [...world.allVaults, ...(spires || []), ...gs, ...chordSites(world, spires, lean)], gel: new Set(gs.flatMap(g => g.cells)) };
}

/** Seep sites: [{ x, y, ring, key, spring }]. Veil first, then Deep, from its own stream ('seep', 2 draws a try; a site has
 *  no shape draws, so no per-site stream, D-296): a spring whose 5×5 is all natural rock / ore of its ring (≥ 2 cells from any open cell). */
export function seepSites(world, taken, gel = new Set(), lean = null) {
  const W = world.w, rand = seededStream(world.seed, 'seep'), c = W / 2, out = [];
  for (const key of KEYS) {
    const ring = RING[key], [d0, d1] = band(world, ring);
    for (let n = 0, N = siteCount(SEEP_COUNT[key], 'seep', lean); n < N; n++) {
      for (let t = 0; t < SEEP_TRIES; t++) {
        const a = rand() * Math.PI * 2, d = d0 + rand() * (d1 - d0);
        const x = Math.floor(c + Math.cos(a) * d), y = Math.floor(c + Math.sin(a) * d);
        const dc = Math.hypot(x + 0.5 - c, y + 0.5 - c);
        if (dc < d0 || dc > d1 || !insideBorder(x, y, 3, W, W)) continue;
        { const nb = b => Math.hypot(b.x - x, b.y - y) < SEEP_GAP; if (taken.some(nb) || out.some(nb)) continue; } // audit 324: no array copy a try (B-158)
        let sealed = true;
        for (let j = -2; j <= 2 && sealed; j++) for (let i = -2; i <= 2; i++) {
          const k = (y + j) * W + x + i;
          if (!NATURAL.has(world.cells[k]) || gel.has(k) || world.rings[k] !== ring) { sealed = false; break; }
        }
        if (!sealed) continue;
        out.push({ x, y, ring, key, spring: y * W + x });
        break;
      }
    }
  }
  return out;
}

/** The 5×5 footprint of a site: the save upgrade skips a site with any explored / broken cell in it (D-023). */
export const seepFootprint = (s, W) => { const o = []; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) o.push((s.y + j) * W + s.x + i); return o; };
export const seenSeeps = (sites, W, ex, br) => sites.map((s, i) => seepFootprint(s, W).some(c => ex[c] || br[c]) ? i : -1).filter(i => i >= 0);
export const validSeepSkip = (v, max = SEEP_MAX) => Array.isArray(v) ? v.filter(i => Number.isInteger(i) && i >= 0 && i < max) : []; // S-100a: max per game

/** Stamps every site not in `skip` (before a save's broken cells): the spring open, its 8 neighbours ring rock. `sites` were
 *  chosen on the world as generated (Game picks them before the gel is carved). */
export function makeSeeps(game, sites, skip) {
  const w = game.world, W = w.w;
  w.seep = new Uint8Array(W * w.h); // site id + 1 on each flooded cell
  sites.forEach((s, id) => {
    s.on = !skip.includes(id); s.flood = []; s.t = 0; s.woke = false; // S-105a: woken once (the Hallmark's count)
    if (!s.on) return;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const k = (s.y + j) * W + s.x + i; w.cells[k] = i || j ? T.ROCK : T.EMPTY; w.damage[k] = 0; }
  });
  return { sites };
}

/** After a save's broken cells: each site's saved flood (`raw`: the save's `seeps`), kept in order while its cells are open.
 *  A flood saved while its spring was sealed (a Weave on it, never saved) has no spring first: kept, and updateSeeps puts the
 *  spring back in front once it is open (Audit 250, B-140: such a flood was dropped and refilled from nothing). */
export function loadSeeps(game, raw) {
  const w = game.world, n = w.w * w.h;
  game.seeps.sites.forEach((s, id) => {
    const list = Array.isArray(raw) && Array.isArray(raw[id]) ? raw[id] : [];
    s.flood = [];
    if (!s.on) return;
    for (const c of list) if (Number.isInteger(c) && c >= 0 && c < n && w.cells[c] === T.EMPTY && !w.seep[c] && (c !== s.spring || !s.flood.length) && s.flood.length < SEEP_REACH) { s.flood.push(c); w.seep[c] = id + 1; }
    // S-105a: a saved flood was woken (not saved itself); so was one saved empty that wakes on the next update anyway (its
    // spring open, a neighbour opened): a flood emptied by a Weave sealing its spring (never saved) reloaded unwoken (B-165).
    s.woke = s.flood.length > 0 || (open(w, s.spring) && N4.some(([i, j]) => open(w, (s.y + j) * w.w + s.x + i)));
  });
}

export const saveSeeps = game => game.seeps.sites.map(s => [...s.flood]);

const open = (w, c) => w.cells[c] === T.EMPTY;

/** The next cell to flood: BFS from the spring through the flood; the open, unflooded neighbour at the least path length,
 *  ties by the smaller index. -1 when none. */
export function nextSeepCell(w, s) {
  const W = w.w, dist = new Map([[s.spring, 0]]), q = [s.spring], mine = new Set(s.flood);
  let best = -1, bd = Infinity;
  for (let h = 0; h < q.length; h++) {
    const c = q[h], d = dist.get(c), x = c % W, y = (c - x) / W;
    for (const [i, j] of N4) {
      const k = (y + j) * W + x + i;
      if (!w.inBounds(x + i, y + j) || !open(w, k) || dist.has(k)) continue;
      if (mine.has(k)) { dist.set(k, d + 1); q.push(k); }
      else if (!w.seep[k] && (d + 1 < bd || (d + 1 === bd && k < best))) { bd = d + 1; best = k; }
    }
  }
  return best;
}

/** Play time: wake, drop cells that turned solid, flood at SEEP_RATE while volume remains. */
export function updateSeeps(game, dt) {
  const w = game.world, W = w.w;
  game.seeps.sites.forEach((s, id) => {
    if (!s.on) return;
    if (s.flood.length) {
      const kept = s.flood.filter(c => open(w, c));
      if (kept.length !== s.flood.length) { for (const c of s.flood) if (!open(w, c)) w.seep[c] = 0; s.flood = kept; }
    }
    if (!open(w, s.spring)) { s.t = 0; return; } // a sealed spring (a Weave on it) stops the flow until it opens
    if (!s.flood.length && !N4.some(([i, j]) => open(w, (s.y + j) * W + s.x + i))) { s.t = 0; return; } // asleep
    if (s.flood[0] !== s.spring) { s.flood.unshift(s.spring); w.seep[s.spring] = id + 1; if (s.flood.length === 1) s.t = 0; } // wakes (or reopens)
    if (!s.woke) { s.woke = true; if (game.notify) game.notify('seep-woke'); } // S-105a: the first wake (the Hallmark's event)
    if (s.flood.length > SEEP_REACH) { const c = s.flood.pop(); w.seep[c] = 0; }
    s.t = Math.min(s.t + dt, 1); // a long frame floods 3 cells at most
    const p = game.player, hear = !!(p && game.audio) && Math.hypot(p.x / CELL - s.x - 0.5, p.y / CELL - s.y - 0.5) <= SEEP_HEAR;
    while (s.t >= 1 / SEEP_RATE) {
      s.t -= 1 / SEEP_RATE;
      if (s.flood.length >= SEEP_REACH) continue;
      const k = nextSeepCell(w, s);
      if (k < 0) continue;
      s.flood.push(k); w.seep[k] = id + 1;
      if (hear) { game.audio.seepDrip(s.flood.length); if (s.flood.length === SEEP_REACH) game.audio.seepFull(); } // S-91b
    }
  });
}

/** Extra yield for an ore cell just broken at (x, y): SEEP_BONUS when a 4-neighbour is flooded, else 0 (onCellBroken). */
export function seepBonus(game, x, y) {
  const w = game.world;
  if (!w.seep) return 0;
  for (const [i, j] of N4) { const k = (y + j) * w.w + x + i; if (w.inBounds(x + i, y + j) && w.seep[k] && open(w, k)) return SEEP_BONUS; }
  return 0;
}

/** Tools only (runBot `seep: 'off'`, as clearChords): springs and their rings back to generated terrain, so older bot gates
 *  keep their numbers; S-91c's seeprun measures the seeps themselves. */
export function clearSeeps(game) {
  const w = game.world, gen = new w.constructor(w.seed, game.vaultSkip, w.w), W = w.w;
  for (const s of game.seeps.sites) {
    if (s.on) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const k = (s.y + j) * W + s.x + i; if (!w.broken[k]) w.cells[k] = gen.cells[k]; }
    s.on = false; s.flood = [];
  }
  w.seep.fill(0);
}

/** The cells a game's live sites stamped (each spring's 3×3): tests read them as generated, as gel and chord cells. */
export function seepStamped(game) {
  const W = game.world.w, out = new Set();
  for (const s of game.seeps.sites) if (s.on) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) out.add((s.y + j) * W + s.x + i);
  return out;
}
