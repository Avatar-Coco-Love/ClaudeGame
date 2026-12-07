// S-94a Temper veins (M26, D-312): Kiln rock the beam cuts only while the core runs hot. TEMPER_COUNT veins in the Kiln
// band of a 256 (or grown) world, each 4–6 T.TEMPER cells grown as a 4-connected blob in generated ROCK / DENSE, re-typed
// after generate(); the cells round a vein stay as generated. Intent vs realized: the beam always lands on a temper cell, but
// it takes damage only while `game.heat` ≥ TEMPER_HEAT (world.hitMul × 0 below it); a beam on it still heats the core (it is
// Kiln rock), and an overheat drops the heat to 0.25, so the window closes. Broken cells drop nothing; the vein's last cell
// pays TEMPER_PAY at its centre, once. One rule in Drift and Surge. Saved: `tempers` (cells left a site; 0 = paid) and
// `temperSkip` (sites an old save had seen, D-023); the cells themselves are world cells (the broken bits).
import { CELL, T, RINGS, KILN_RING, LAIR_D } from './config.js';
import { TEMPER_COUNT, TEMPER_GAP, TEMPER_TRIES, TEMPER_INSET, TEMPER_VENT, TEMPER_CELLS, TEMPER_HEAT, TEMPER_PAY } from './config-2.js';
import { seededStream, insideBorder } from './world.js';
import { anomalySites } from './anomaly.js';
import { ventSites } from './vent.js';
import { lairSite } from './boss.js';

const ROCKY = new Set([T.ROCK, T.DENSE]);
const STEPS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

/** What a vein keeps clear of: vaults, the given Spires, Anomalies, lairs (centre ≥ TEMPER_GAP) and vents (TEMPER_VENT a cell).
 *  Seed-only (the generated world): `anomalies` defaults to the world's own list (a game passes `game.anomaly.sites`). */
export function temperTaken(world, spires, anomalies = anomalySites(world)) {
  const vents = ventSites(world, anomalies);
  const lairs = Object.keys(LAIR_D).map(Number).map(r => lairSite(world, r, anomalies, vents)).filter(Boolean);
  return { taken: [...world.allVaults, ...(spires || []), ...anomalies, ...lairs], vents, lairs };
}

/** Vein k at (x, y): 4–6 cells grown from the centre on its own stream, each generated ROCK / DENSE of the Kiln ring; [] if short. */
function grow(world, x, y, rand) {
  const W = world.w, want = TEMPER_CELLS[0] + Math.floor(rand() * (TEMPER_CELLS[1] - TEMPER_CELLS[0] + 1));
  const ok = c => ROCKY.has(world.cells[c]) && world.rings[c] === KILN_RING;
  const start = y * W + x;
  if (!ok(start)) return [];
  const cells = [start];
  for (let n = 0; n < 40 && cells.length < want; n++) {
    const from = cells[Math.floor(rand() * cells.length)], [dx, dy] = STEPS[Math.floor(rand() * 4)];
    const cx = (from % W) + dx, cy = Math.floor(from / W) + dy, c = cy * W + cx;
    if (!insideBorder(cx, cy, 2, W, W) || cells.includes(c) || !ok(c)) continue;
    cells.push(c);
  }
  return cells.length >= TEMPER_CELLS[0] ? cells : [];
}

/** Temper sites: [{ x, y, cells }] (none without a Kiln). Site k tries on its own stream 'temper:' + k (D-025), so one
 *  site's tries never move another's. World as generated; a grown world's Kiln is its own (no framing: the old square has none).
 *  `tk`: this world's temperTaken when the caller has it already (knot.js, D-364: one vents / lairs draw, not two). */
export function temperSites(world, spires, anomalies, tk) {
  if (world.profile.rings <= KILN_RING) return [];
  const W = world.w, c = W / 2, d0 = RINGS[KILN_RING].r0 + TEMPER_INSET, out = [];
  const { taken, vents } = tk || temperTaken(world, spires, anomalies);
  for (let k = 0; k < TEMPER_COUNT; k++) {
    const rand = seededStream(world.seed, 'temper:' + k);
    for (let t = 0; t < TEMPER_TRIES; t++) {
      const x = Math.floor(rand() * W), y = Math.floor(rand() * W);
      if (!insideBorder(x, y, 3, W, W) || Math.hypot(x + 0.5 - c, y + 0.5 - c) < d0) continue;
      { const nb = b => Math.hypot(b.x - x, b.y - y) < TEMPER_GAP; if (taken.some(nb) || out.some(nb)) continue; } // audit 324: no array copy a try (B-158)
      const cells = grow(world, x, y, rand);
      if (!cells.length || cells.some(q => vents.some(v => Math.max(Math.abs(v.x - q % W), Math.abs(v.y - Math.floor(q / W))) < TEMPER_VENT))) continue;
      out.push({ x, y, cells });
      break;
    }
  }
  return out;
}

/** Old saves skip a site with any of its cells explored or broken (D-023). */
export const seenTempers = (sites, ex, br) => sites.map((s, i) => s.cells.some(c => ex[c] || br[c]) ? i : -1).filter(i => i >= 0);
export const validTemperSkip = v => Array.isArray(v) ? v.filter(i => Number.isInteger(i) && i >= 0 && i < TEMPER_COUNT) : [];

/** Stamps every site not in `skip` as T.TEMPER (before a save's broken cells); hooks the hit rule and the break listener. */
export function makeTempers(game, skip, sites = temperSites(game.world, game.spires, game.anomaly.sites)) { // sites: Game's one pass
  const w = game.world, at = new Map();
  sites.forEach((s, id) => {
    s.on = !skip.includes(id); s.paid = false;
    if (!s.on) return;
    for (const c of s.cells) { w.cells[c] = T.TEMPER; w.damage[c] = 0; at.set(c, id); }
  });
  game.tempers = { sites, at, paid: null };
  if (!at.size) return;
  const prev = w.hitMul; // after the locks and the lairs (each wraps the last)
  w.hitMul = (x, y, type, dir) => type === T.TEMPER ? temperMul(game) : prev ? prev(x, y, type, dir) : 1;
  w.listeners.push((x, y) => temperBroken(game, x, y));
}

/** The damage factor on a temper cell: 1 while the core's heat is at the key, else 0 (any beam: the key is the core's heat). */
export const temperMul = game => (game.heat >= TEMPER_HEAT - 1e-9 ? 1 : 0);
export const cellsLeft = (game, s) => s.cells.filter(c => game.world.cells[c] === T.TEMPER).length;

/** After a save's broken cells: a site the save marks 0 (paid), or with every cell open, is paid. */
export function loadTempers(game, raw) {
  game.tempers.sites.forEach((s, id) => { if (s.on && ((Array.isArray(raw) && raw[id] === 0) || cellsLeft(game, s) === 0)) s.paid = true; });
}

export const saveTempers = game => game.tempers.sites.map(s => (s.on && !s.paid ? cellsLeft(game, s) : 0));

function temperBroken(game, x, y) {
  const w = game.world, id = game.tempers.at.get(y * w.w + x);
  if (id === undefined || w.cells[y * w.w + x] !== T.EMPTY) return;
  const s = game.tempers.sites[id];
  if (!s.on || s.paid || cellsLeft(game, s) > 0) return;
  s.paid = true;
  const cx = (s.x + 0.5) * CELL, cy = (s.y + 0.5) * CELL;
  for (const [kind, n] of Object.entries(TEMPER_PAY)) for (let i = 0; i < n; i++) game.spawnPickup(cx, cy, kind, true);
  game.burst(cx, cy, 36, w.look(s.x, s.y, T.TEMPER).edge, 240);
  if (game.audio) game.audio.depositDone(2); // S-94b2: the bank chime at the pay
  game.tempers.paid = TEMPER_PAY; game.notify('temper');
}

/** Tools only (runBot `temper: 'off'`, as clearChords): temper cells back to generated terrain, so older bot gates keep
 *  their numbers; S-94c's temperrun measures the veins themselves. */
export function clearTempers(game) {
  const w = game.world, gen = new w.constructor(w.seed, game.vaultSkip, w.w, w.frame);
  for (const s of game.tempers.sites) { if (s.on) for (const c of s.cells) if (w.cells[c] === T.TEMPER) w.cells[c] = gen.cells[c]; s.on = false; }
  game.tempers.at.clear();
}
