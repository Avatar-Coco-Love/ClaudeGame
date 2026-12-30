// S-35 Anomalies (D-098, D-099): seed-only sites that grant a temporary buff (M7). A site is an entity, not a cell: the
// world layout never changes (D-024); it sits embedded in its rock until that cell is mined open. Taking one scales a Core
// Matrix stat (`game.stat()` asks `buffMul`) until the next deposit that banks ≥ 1 item (Nexus or Relay); not a death, not
// a mode switch, not a timer. A taken site recharges ANOMALY_RECHARGE_S of `stats.time` later.
// Saved: `anomalies` (site index -> recharge time, taken ones only) and `buffs` (active kind ids).
import { CELL, T, VAULT_HALF, ANOMALY_D, ANOMALY_GAP, ANOMALY_CLEAR, ANOMALY_TRIES, ANOMALY_TAKE, ANOMALY_RECHARGE_S,
  ANOMALY_KINDS, LIGHT_RADIUS } from './config.js';
import { ANOMALY_AWAY } from './config-2.js';
import { seededStream, insideBorder } from './world.js';
import { SPIRE_HALF } from './spire.js';
import { framed, freeSpires } from './grow.js';
import { kindBit } from './feats.js';

const KIND_IDS = Object.keys(ANOMALY_KINDS); // overclock, lodestone, ballast

/** Sites for a freshly generated World (call before Spires are stamped or a save is applied): [{ x, y, ring, kind }] in
 *  draw order (Hearth, Veil, Deep, then Shoal, Kiln in a 256 world). Depends on the seed alone: the generated terrain, vaultSites and the save-less Spire choice. */
export function anomalySites(world) {
  const { w, h, seed } = world, rand0 = seededStream(seed, 'anomaly'), kindRand0 = seededStream(seed, 'anomaly-kind'), cx = w / 2, cy = h / 2;
  const blocks = [...world.allVaults.map(v => ({ x: v.x, y: v.y, r: VAULT_HALF + ANOMALY_CLEAR })),
    ...freeSpires(world).map(s => ({ x: s.x, y: s.y, r: SPIRE_HALF + ANOMALY_CLEAR }))];
  const inner = world.inner ? framed(world, null, anomalySites) : []; // S-93a: a grown world's old rings are its frame's, shifted
  const out = [...inner], outer = [seededStream(seed, 'anomaly-outer'), seededStream(seed, 'anomaly-outer-kind')];
  world.profile.anomalies.forEach((count, ring) => {
    if (ring < world.inner?.profile.rings) return;
    const [d0, d1] = ANOMALY_D[ring];
    // S-46a (D-122): Shoal / Kiln sites (a 256 world) draw from their own salts, after the old rings' lists
    const [rand, kindRand] = ring >= 3 ? outer : [rand0, kindRand0];
    for (let t = 0, n = 0; t < ANOMALY_TRIES && n < count; t++) {
      const a = rand() * Math.PI * 2, d = d0 + rand() * (d1 - d0);
      const x = Math.floor(cx + Math.cos(a) * d), y = Math.floor(cy + Math.sin(a) * d);
      if (!insideBorder(x, y, 1, w, h)) continue; // one cell clear of the bedrock
      const dc = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
      if (dc < d0 || dc > d1 || world.ring(x, y) !== ring) continue;
      const c = world.cells[y * w + x];
      if (c !== T.ROCK && c !== T.DENSE && c !== T.TIDE && c !== T.CALX) continue; // S-49: ore re-typed rock still counts, so no site moves
      if (blocks.some(b => Math.max(Math.abs(b.x - x), Math.abs(b.y - y)) <= b.r)) continue;
      if (out.some(s => Math.hypot(s.x - x, s.y - y) < ANOMALY_GAP)) continue;
      out.push({ x, y, ring, kind: KIND_IDS[Math.floor(kindRand() * KIND_IDS.length)] }); n++; // S-36: own salt, 1/3 each
    }
  });
  return out;
}

/** The live state: sites (a site inside this save's own Spire footprint is `void`, never shown or taken: only an old save
 *  whose Spires moved, D-024), taken (index -> recharge time) and the active buffs. */
export function makeAnomalies(world, spires) {
  const sites = anomalySites(world);
  for (const s of sites) s.void = spires.some(q => Math.max(Math.abs(q.x - s.x), Math.abs(q.y - s.y)) <= SPIRE_HALF);
  return { sites, taken: {}, flash: 0, near: false, taught: false };
}

/** A save's `anomalies` / `buffs`, cleaned (B-037: never trust a save). */
export function loadAnomalies(game, taken, buffs) {
  const a = game.anomaly;
  if (taken && typeof taken === 'object' && !Array.isArray(taken))
    for (const [k, t] of Object.entries(taken)) if (a.sites[k] && Number.isFinite(t)) a.taken[k] = t;
  game.buffs = Array.isArray(buffs) ? [...new Set(buffs.filter(id => ANOMALY_KINDS[id]))] : [];
}

/** Multiplier on Matrix stat `id` (or 'pull', the Attractor's pull) from the active buffs; different kinds stack. */
export function buffMul(game, id) {
  let m = 1;
  for (const b of game.buffs || []) m *= ANOMALY_KINDS[b].fx[id] || 1;
  return m;
}

export const siteCharged = (game, i) => !(i in game.anomaly.taken) && !game.anomaly.sites[i].void;
const siteOpen = (game, s) => game.world.cells[s.y * game.world.w + s.x] === T.EMPTY;

/** F-6: why the star at site i can't be taken now. */
export function refusal(game, i) {
  const left = game.anomaly.taken[i] - game.stats.time;
  return siteCharged(game, i) ? `${ANOMALY_KINDS[game.anomaly.sites[i].kind].name} is already on. Bank some cargo, then take this star`
    : `This star is asleep. It wakes in ${left > 60 ? `${Math.ceil(left / 60)} min` : `${Math.max(1, Math.ceil(left))} s`}`;
}

/** Recharge, then take: the core's centre within ANOMALY_TAKE cells of an open, charged site whose kind isn't active. */
export function updateAnomalies(game, dt) {
  const a = game.anomaly, p = game.player, now = game.stats.time;
  a.flash = Math.max(0, a.flash - dt);
  for (const k of Object.keys(a.taken)) if (now >= a.taken[k]) delete a.taken[k];
  // Audit 74: not while a deposit is under way (a Relay can sit by a site): the deposit would end the buff ticks later.
  const depositing = game.atDeposit() && game.cargoTotal() > 0;
  a.sites.forEach((s, i) => {
    const d = Math.hypot(p.x - (s.x + 0.5) * CELL, p.y - (s.y + 0.5) * CELL);
    if (a.told === i && d > ANOMALY_AWAY * CELL) a.told = -1;
    if (d > ANOMALY_TAKE * CELL || s.void || !siteOpen(game, s) || depositing) return; // depositing: it is taken as soon as that ends
    if (!siteCharged(game, i) || game.buffs.includes(s.kind)) { // F-6 (B-200): refused, so say why, once an approach
      if (a.told !== i) { a.told = i; a.why = refusal(game, i); game.notify('anomaly-no'); }
      return;
    }
    a.told = i; // the one just taken sleeps under the core: nothing to say
    a.taken[i] = now + ANOMALY_RECHARGE_S;
    game.buffs.push(s.kind);
    game.lastBuff = s.kind;
    game.stats.kinds = (game.stats.kinds | 0) | kindBit(s.kind); // S-66a: the Three lights feat
    a.taught = true; // S-37: no more hint this session
    game.audio.anomaly();
    game.burst((s.x + 0.5) * CELL, (s.y + 0.5) * CELL, 36, `rgb(${ANOMALY_KINDS[s.kind].rgb})`, 240);
    game.anomalyRing = { x: (s.x + 0.5) * CELL, y: (s.y + 0.5) * CELL, t: 1, rgb: ANOMALY_KINDS[s.kind].rgb };
    game.notify('anomaly');
  });
  // S-37: the hint line teaches it while a charged site shows (inside the core's light), until the first take this session.
  a.near = !a.taught && a.sites.some((s, i) => siteCharged(game, i) && Math.hypot(p.x - (s.x + 0.5) * CELL, p.y - (s.y + 0.5) * CELL) <= LIGHT_RADIUS);
  if (game.anomalyRing) { game.anomalyRing.t -= dt * 1.6; if (game.anomalyRing.t <= 0) game.anomalyRing = null; }
}

/** Called once a deposit has banked everything (≥ 1 item): every buff ends. */
export function endBuffs(game) {
  if (!game.buffs.length) return;
  game.endedBuffs = game.buffs;
  game.buffs = [];
  game.audio.anomalyEnd(); // S-37
  game.notify('buffs-end');
}

/** S-37 minimap state of site i: null until its cell was ever lit (explored) or for a void site; 'charged' or 'recharging'. */
export function siteMapState(game, i) {
  const s = game.anomaly.sites[i], w = game.world;
  if (s.void || !w.explored[s.y * w.w + s.x]) return null;
  return siteCharged(game, i) ? 'charged' : 'recharging';
}

/** S-37: a seen site is a small dot in its kind's colour on the minimap; a recharging one is hollow. */
export function drawAnomalyMarks(m, g, sc, note) {
  m.save(); m.lineWidth = 1.25;
  g.anomaly.sites.forEach((s, i) => {
    const st = siteMapState(g, i);
    if (!st) return;
    const col = `rgb(${ANOMALY_KINDS[s.kind].rgb})`;
    if (note) note('anomaly', (s.x + 0.5) * CELL, (s.y + 0.5) * CELL, col); // S-76 legend
    m.beginPath(); m.arc((s.x + 0.5) * CELL * sc, (s.y + 0.5) * CELL * sc, 2.25, 0, Math.PI * 2);
    if (st === 'charged') { m.fillStyle = col; m.fill(); } else { m.strokeStyle = col; m.stroke(); }
  });
  m.restore();
}

/** S-37: Scanner marks for the charged sites within `radius` cells of (px, py), like vault caches (it reveals, unlocks nothing). */
export function anomalyScanMarks(game, px, py, radius) {
  const R = radius * CELL, out = [];
  game.anomaly.sites.forEach((s, i) => {
    if (!siteCharged(game, i)) return;
    const d = Math.hypot((s.x + 0.5) * CELL - px, (s.y + 0.5) * CELL - py);
    if (d <= R) out.push({ x: s.x, y: s.y, type: 'anomaly', kind: s.kind, site: i, d });
  });
  return out;
}

/** The star's outline, its path only: four long points with hollow sides (F-6, D-540: two crossed triangles read as a religious star). */
export function sparkle(ctx, x, y, R, rot = 0) {
  ctx.beginPath();
  for (let j = 0; j <= 4; j++) {
    const a = rot - Math.PI / 2 + j * Math.PI / 2, m = a - Math.PI / 4, px = x + Math.cos(a) * R, py = y + Math.sin(a) * R;
    if (j) ctx.quadraticCurveTo(x + Math.cos(m) * R * 0.16, y + Math.sin(m) * R * 0.16, px, py); else ctx.moveTo(px, py);
  }
  ctx.closePath();
}

/** Hollow sparkles with a dot in the middle (world transform): faint through rock inside the core's light, full once its cell is open. A taken
 *  (recharging) site is a small dim dashed one, once open. Reduced motion: no turning. Plus the take ring burst. */
export function drawAnomalies(r, ctx, left, top, vw, vh) {
  const g = r.game, p = g.player, still = g.settings && g.settings.reducedMotion;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineJoin = 'round';
  g.anomaly.sites.forEach((s, i) => {
    const asleep = !siteCharged(g, i); if (asleep && (s.void || !siteOpen(g, s))) return;
    const x = (s.x + 0.5) * CELL, y = (s.y + 0.5) * CELL;
    if (x < left - CELL || y < top - CELL || x > left + vw + CELL || y > top + vh + CELL) return;
    const open = siteOpen(g, s);
    if (!open && Math.hypot(x - p.x, y - p.y) > LIGHT_RADIUS) return;
    const k = ANOMALY_KINDS[s.kind], R = CELL * (asleep ? 0.36 : 0.56), rot = still || asleep ? 0 : r.time * 0.6;
    ctx.globalAlpha = asleep ? 0.4 : open ? 0.95 : 0.28;
    ctx.strokeStyle = `rgb(${k.rgb})`; ctx.shadowColor = `rgb(${k.rgb})`; ctx.shadowBlur = asleep ? 0 : open ? 14 : 4; ctx.lineWidth = 2;
    const m = R + r.glowPad(14); // B-091 (audit 114): a blur in 'lighter' is clipped to its reach (~4 ms a draw unclipped)
    ctx.save(); ctx.beginPath(); ctx.rect(x - m, y - m, m * 2, m * 2); ctx.clip();
    sparkle(ctx, x, y, R, rot); if (asleep) ctx.setLineDash([3, 3]); ctx.stroke();
    if (!asleep) { ctx.fillStyle = ctx.strokeStyle; ctx.beginPath(); ctx.arc(x, y, CELL * 0.07, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  });
  const ring = g.anomalyRing;
  if (ring) {
    ctx.globalAlpha = ring.t; ctx.strokeStyle = `rgb(${ring.rgb})`; ctx.shadowColor = ctx.strokeStyle; ctx.shadowBlur = 16; ctx.lineWidth = 3;
    const rr = CELL * (0.5 + 2.5 * (1 - ring.t)), m = rr + r.glowPad(16);
    ctx.beginPath(); ctx.rect(ring.x - m, ring.y - m, m * 2, m * 2); ctx.clip();
    ctx.beginPath(); ctx.arc(ring.x, ring.y, rr, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
}
