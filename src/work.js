// S-118a1 old works (M45, D-487 / D-489): a broken light road, four a world (2 Veil, 2 Deep). A hall: an open lane 3 wide, posts along
// its middle, and at its end a round court with a machine, two triangles facing each other across a gap (⋈), grey and still.
// One post is missing (Deep: two, and a rockfall lies there). Posts and machine are road nodes (road.js): once a chain joins the
// machine and the outermost post, by the player's Beacons however laid, the work wakes for good: it pays WORK_PAY once at the
// machine as kept pickups, and its missing posts stand by themselves, so the Beacons may be taken back. One rule in both modes.
// Sites are the last step of knot.js siteChain (a grown world's from its 160 frame), each its own stream 'work:' + k (D-025);
// opened after the seams and before the Spire stamp. Posts and machine are not cells. Saved: `works` (the awake ones' indices)
// and `workSkip` (sites an old save had seen, D-023).
import { T, CELL, KINDS, BEACON_RGB, BEACON_LIGHT, SPIRE_LANE } from './config.js';
import { WORK, WORK_PAY, WORK_COURT, WORK_CLEAR, WORK_TRIES, WORK_WAKE_S } from './config-2.js';
import { seededStream, insideBorder } from './world.js';
import { SPIRE_HALF } from './spire.js';

const KEYS = Object.keys(WORK), DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
export const WORK_MAX = KEYS.reduce((n, k) => n + WORK[k].n, 0);

/** The hall's cells as [dx, dy] from the machine, `e` cells wider all round (its margin). */
function shape(key, [dx, dy], e = 0) {
  const out = [], R = 4 + e;
  for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) if (Math.hypot(x, y) <= WORK_COURT + e) out.push([x, y]);
  for (let i = R; i <= WORK[key].len + e; i++) for (let j = -1 - e; j <= 1 + e; j++) out.push([dx * i + dy * j, dy * i + dx * j]);
  return out;
}

/** Work sites: [{ x, y, key, dir, cells }] (x, y: the machine; dir: which way its lane runs; cells: all it opens). Each try is a
 *  fixed 3 draws. Clear of every other family by WORK_CLEAR cells, of each Spire's stamp and Wake lanes. World as generated. */
export function workSites(world, { taken, cells, spires, seams }) {
  const W = world.w, c = W / 2, near = new Uint8Array(W * W), out = [], R = WORK_CLEAR;
  const mark = (x0, y0, r = R) => { for (let y = Math.max(0, y0 - r); y <= Math.min(W - 1, y0 + r); y++) for (let x = Math.max(0, x0 - r); x <= Math.min(W - 1, x0 + r); x++) if (Math.hypot(x - x0, y - y0) < r) near[y * W + x] = 1; };
  const box = (x0, y0, x1, y1) => { for (let y = Math.max(0, y0); y <= Math.min(W - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(W - 1, x1); x++) near[y * W + x] = 1; };
  for (const s of taken) mark(s.x, s.y);
  for (const q of cells) mark(q % W, Math.floor(q / W));
  for (const s of seams) for (const q of s.cells) mark(q % W, Math.floor(q / W));
  for (const s of spires) {
    const H = SPIRE_HALF + 2, L = SPIRE_HALF + SPIRE_LANE.len + 2, h = SPIRE_LANE.half + 2;
    box(s.x - H, s.y - H, s.x + H, s.y + H); box(s.x - h, s.y - L, s.x + h, s.y + L); box(s.x - L, s.y - h, s.x + L, s.y + h);
  }
  let k = 0;
  for (const key of KEYS) {
    const S = WORK[key], wide = DIRS.map(d => shape(key, d, 1));
    for (let n = 0; n < S.n; n++, k++) {
      const rand = seededStream(world.seed, 'work:' + k);
      for (let t = 0; t < WORK_TRIES; t++) {
        const a = rand() * Math.PI * 2, d = S.mid[0] + rand() * (S.mid[1] - S.mid[0]), dir = Math.floor(rand() * 4), [dx, dy] = DIRS[dir];
        const x = Math.floor(c + Math.cos(a) * d) - dx * S.len / 2, y = Math.floor(c + Math.sin(a) * d) - dy * S.len / 2;
        if (!wide[dir].every(([i, j]) => insideBorder(x + i, y + j, 1, W, W) && !near[(y + j) * W + x + i] && world.cells[(y + j) * W + x + i] !== T.BEDROCK)) continue;
        for (const [i, j] of wide[dir]) near[(y + j) * W + x + i] = 1;
        out.push({ x, y, key, dir, cells: [...new Set(shape(key, DIRS[dir]).map(([i, j]) => (y + j) * W + x + i))] });
        break;
      }
    }
  }
  return out;
}

/** Old saves skip a hall with any cell or 8-neighbour explored or broken (D-023). */
export const seenWorks = (sites, W, ex, br) => sites.map((s, id) => s.cells.some(c => { for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (ex[c + j * W + i] || br[c + j * W + i]) return true; return false; }) ? id : -1).filter(id => id >= 0);
export const validWorkSkip = v => (Array.isArray(v) ? v.filter(i => Number.isInteger(i) && i >= 0 && i < WORK_MAX) : []);

/** Opens each hall not in `skip` (ore in it too), the rockfall back as rock; before a save's broken cells. */
export function makeWorks(game, sites, skip) {
  const w = game.world, W = w.w;
  sites.forEach((s, id) => {
    const [dx, dy] = DIRS[s.dir], S = WORK[s.key], cell = (i, j = 0) => (s.y + dy * i + dx * j) * W + s.x + dx * i + dy * j;
    const node = i => { const c = cell(i); return { i: c, x: (c % W + 0.5) * CELL, y: (Math.floor(c / W) + 0.5) * CELL, r: BEACON_LIGHT, work: s }; };
    Object.assign(s, { id, on: !skip.includes(id), awake: false, wokeAt: -Infinity, machine: node(0), posts: S.posts.map(node), lay: S.lay.map(node), fall: S.fall.flatMap(i => [-1, 0, 1].map(j => cell(i, j))) });
    if (!s.on) return;
    for (const c of s.cells) { w.cells[c] = T.EMPTY; w.damage[c] = 0; }
    for (const c of s.fall) w.cells[c] = T.ROCK;
  });
  game.works = { sites, last: null, lights: [], lit: '' };
}

/** After a save's broken cells (`raw`: the save's `works`): awake ones stay awake, unpaid. */
export function loadWorks(game, raw) { for (const s of game.works.sites) s.awake = s.on && Array.isArray(raw) && raw.includes(s.id); }
export const saveWorks = game => game.works.sites.filter(s => s.awake).map(s => s.id);

/** The road nodes of the works (road.js): machine and posts, and once awake the missing posts too. */
export const workNodes = game => game.works.sites.filter(s => s.on).flatMap(s => [s.machine, ...s.posts, ...(s.awake ? s.lay : [])]);

/** Cell i is a post's or a machine's: nothing may be placed on it (two road nodes on one cell would be one). */
export const workCell = (game, i) => workNodes(game).some(n => n.i === i);

/** Its machine and outermost post are in one chain (`chain`: cell → chain id, road.js): it wakes, once. */
export const joined = (s, chain) => s.on && !s.awake && chain.get(s.machine.i) === chain.get(s.posts[s.posts.length - 1].i);
export function wake(game, s) {
  if (s.awake) return;
  const pay = WORK_PAY[s.key], { x, y } = s.machine;
  s.awake = true; s.wokeAt = game.stats.time; game.works.last = { key: s.key, pay: { ...pay } };
  for (const kind of KINDS) for (let n = 0; n < (pay[kind] || 0); n++) game.spawnPickup(x, y, kind, true);
  if (game.motionOn()) game.burst(x, y, 40, `rgb(${BEACON_RGB})`, 240);
  game.audio.workWake();
  game.notify('work');
}
export const workToast = last => `The old work wakes: ${last.pay.shard} ◆ and ${last.pay.prism} ▲`;

/** Tools and tests only (as clearSeams): halls back to generated terrain, so older bot gates keep their numbers. */
export function clearWorks(game) {
  const w = game.world, gen = new w.constructor(w.seed, game.vaultSkip, w.w, w.frame);
  for (const s of game.works.sites) { if (s.on) for (const c of s.cells) w.cells[c] = gen.cells[c]; s.on = false; }
}

const GREY = '#7d8798', LIT = `rgb(${BEACON_RGB})`;
/** Two triangles pointing at each other, their points `gap` px apart, turned by `rot`; outlined, faintly filled. */
function bow(ctx, x, y, r, gap, rot) {
  const c = Math.cos(rot), s = Math.sin(rot), at = (u, v) => [x + u * c - v * s, y + u * s + v * c];
  ctx.beginPath();
  for (const k of [-1, 1]) { ctx.moveTo(...at(k * gap / 2, 0)); ctx.lineTo(...at(k * (gap / 2 + r), -r * 0.8)); ctx.lineTo(...at(k * (gap / 2 + r), r * 0.8)); ctx.closePath(); }
}

/** World pass, on the floor: each seen work's posts and machine. Also keeps `works.lights` (render.js lightSets): a seen
 *  sleeping post a small glow, an awake work's nodes a Beacon's light. */
export function drawWorks(r, ctx, left, top, vw, vh) {
  const g = r.game, w = g.world, W = g.works, seen = workNodes(g).filter(n => n.work.awake || w.explored[n.i]), key = seen.map(n => n.i + (n.work.awake ? '*' : '')).join();
  if (key !== W.lit) { W.lit = key; W.lights.splice(0, Infinity, ...seen.filter(n => n.work.awake || n !== n.work.machine).map(n => (n.work.awake ? n : { x: n.x, y: n.y, r: CELL * 1.8 }))); }
  ctx.save(); ctx.lineJoin = 'round';
  for (const n of seen) {
    if (n.x + 80 < left || n.x - 80 > left + vw || n.y + 80 < top || n.y - 80 > top + vh) continue;
    const s = n.work;
    if (n !== s.machine) { // a post: a small upright diamond in a ring, dim until awake
      ctx.strokeStyle = LIT; ctx.lineWidth = 1.5; ctx.globalAlpha = s.awake ? 0.95 : 0.6;
      ctx.beginPath(); ctx.moveTo(n.x, n.y - 7); ctx.lineTo(n.x + 5, n.y); ctx.lineTo(n.x, n.y + 7); ctx.lineTo(n.x - 5, n.y); ctx.closePath(); ctx.stroke();
      ctx.globalAlpha *= 0.4; ctx.beginPath(); ctx.arc(n.x, n.y, 12, 0, Math.PI * 2); ctx.stroke();
      continue;
    }
    const since = s.awake ? g.stats.time - s.wokeAt : 0, k = Math.min(1, since / WORK_WAKE_S), still = !g.motionOn();
    // It turns from the moment its halves meet (B-185: not from the page's start, which spun it hundreds of times); loaded awake, `since` is endless
    const turn = still ? 0 : Math.min(r.time, Math.max(0, since - WORK_WAKE_S)) * 0.5;
    bow(ctx, n.x, n.y, CELL * 1.5, (still && s.awake ? 0 : 1 - k * k * (3 - 2 * k)) * CELL * 0.9, s.dir * Math.PI / 2 + turn);
    ctx.strokeStyle = ctx.fillStyle = s.awake ? LIT : GREY;
    ctx.globalAlpha = s.awake ? 0.22 : 0.18; ctx.fill();
    ctx.globalAlpha = s.awake ? 0.95 : 0.75; ctx.lineWidth = 2.5; ctx.stroke();
  }
  ctx.restore();
}

/** Both maps: ⋈ at the machine once any cell of the hall is seen; grey asleep, lit awake. No legend row (D-367): the Log has the glyph. */
export function drawWorkMarks(m, g, sc) {
  for (const s of g.works.sites) {
    if (!s.on || !(s.awake || s.cells.some(c => g.world.explored[c]))) continue;
    m.strokeStyle = m.fillStyle = s.awake ? LIT : '#aab3c2'; m.lineWidth = 1.25; m.lineJoin = 'round';
    bow(m, s.machine.x * sc, s.machine.y * sc, 4, 0, 0);
    if (s.awake) m.fill(); m.stroke();
  }
}
