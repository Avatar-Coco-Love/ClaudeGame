// Screen-space HUD drawing (S-18 split out of render.js; behaviour unchanged): the explored-only minimap, the Nexus pointer,
// and the touch sticks. Each takes the Renderer `r` (its canvases, camera, time and game).
import { CELL, T, RINGS, RESOURCE, ORE_KIND, ANOMALY_KINDS, MINIMAP_WINDOW_CELLS, MAP_BASE_PX, RIFT_RGB, GEL_RGB } from './config.js';
import { ORE_DEEP, ORE_DIM } from './config-2.js'; import { oreDepth } from './oredim.js';
import { noteGel } from './gel.js';
import { orePing } from './oreping.js';
import { markAlpha } from './research.js';
import { BEACON_COLOR, RELAY_COLOR } from './craft.js'; import { drawRoadMarks } from './road.js'; import { drawWorkMarks } from './work.js'; import { drawAskMark } from './askui.js'; import { drawWanderMark } from './wanderview.js';
import { drawSpireMarks } from './spire.js';
import { drawSpireBand } from './spirehint.js';
import { drawAnomalyMarks } from './anomaly.js';
import { drawBossMarks } from './boss.js';
import { drawSinkMarks } from './heatsink.js';
import { drawWardMarks } from './ward.js';
import { drawDecoyMarks } from './decoy.js';
import { drawGeodeMarks } from './geode.js';
import { drawChordMarks } from './chord.js';
import { drawSeepMarks } from './seepview.js';
import { drawBolideMarks } from './bolideview.js';
import { drawTemperMarks } from './temperview.js';
import { drawKnotMarks } from './knotview.js';
import { drawSeamMarks } from './seamview.js';
import { drawTriadMark } from './triadview.js';
import { drawAntiMark } from './antiview.js';
import { drawChartMarks } from './chart.js';
import { drawRiftMark } from './rift.js';
import { drawFeintMarks } from './feint.js';
import { frameOffset } from './world.js';

const MINI_COLORS = {
  [T.EMPTY]: [10, 16, 44],
  [T.CRYSTAL]: [46, 242, 255], [T.PRISM]: [255, 79, 216], [T.BEDROCK]: [16, 18, 30],
  [T.VAULT]: [235, 252, 255], [T.CACHE]: [255, 255, 255], // S-9: vault shells read white on the minimap
  [T.LUMEN]: [255, 201, 79], [T.TIDE]: [216, 255, 240], [T.CALX]: [200, 160, 255], // S-49
  [T.BOSS_CORE]: [255, 160, 64], [T.BOSS_PLATE]: [255, 138, 168], [T.WOVEN]: [150, 220, 230], [T.SET]: [150, 220, 230], [T.CHORD]: [198, 255, 90], [T.TEMPER]: [255, 74, 28], [T.KNOT]: [248, 248, 200], [T.SEAM]: [240, 176, 128], // S-102a: SEAM_EDGE copper; S-60a; S-79a; S-89a; S-94a; S-99a (S-99b3: KNOT_EDGE ivory, as its mark)
  [T.SPIRE_SHELL]: [150, 140, 220], [T.SPIRE]: [120, 104, 200], [T.FACET]: [150, 140, 220], // S-19: dim violet; S-27's mark is spire.js drawSpireMarks
};
// S-8: the minimap tints ROCK/DENSE by ring, a dimmed mix of the ring's fill and edge so rings read at a glance.
const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const MINI_RING = RINGS.map(r => ({
  [T.ROCK]: mix(rgb(r.rockFill), rgb(r.rockEdge), 0.22), [T.DENSE]: mix(rgb(r.denseFill), rgb(r.denseEdge), 0.3),
}));

const MINI_GEL = mix([10, 16, 44], GEL_RGB.split(',').map(Number), 0.55); // S-87a: gel cells, a dim jade

/** Write one explored cell's colour into the minimap's pixel buffer (pushed to the canvas when `miniDirty`). */
export function paintMiniCell(r, i) {
  const w = r.game.world, t = w.cells[i];
  const deep = t in ORE_KIND && oreDepth(w, i % w.w, Math.floor(i / w.w)) === ORE_DEEP; // S-127: the map gives no deep ore away
  const c = deep ? mix(MINI_RING[w.rings[i]][T.ROCK], MINI_COLORS[t], ORE_DIM[ORE_DEEP]) : (t === T.ROCK || t === T.DENSE) ? MINI_RING[w.rings[i]][t] : t === T.EMPTY && w.gel && w.gel[i] ? MINI_GEL : MINI_COLORS[t]; // S-87a
  const d = r.miniData.data, o = i * 4;
  d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
}

/** S-46b: the minimap's window, a MINIMAP_WINDOW_CELLS square centred on the core and clamped to the world (a 160 world:
 *  the whole map, as before). sc = minimap px per world px; (ox, oy) = the window's top-left in world px.
 *  S-82: the map view passes its own centre (world px) and a smaller window (`cells`) when zoomed. */
export function miniWindow(w, px, py, size, cells = MINIMAP_WINDOW_CELLS) {
  const win = Math.min(cells, w.w, w.h) * CELL, clamp = (v, hi) => Math.max(0, Math.min(hi, v));
  return { sc: size / win, ox: clamp(px - win / 2, w.w * CELL - win), oy: clamp(py - win / 2, w.h * CELL - win), win };
}

/** Draws into the HUD minimap, or (D-191) into another canvas: the map view. Only the minimap sets `r.miniWin`.
 *  S-76: `kinds` (a Map, the map view's legend) records each kind of mark drawn inside the window → the colours it used. */
export function drawMinimap(r, canvas = r.minimap, m = r.mctx, kinds = null, view = null) { // S-82: view = {x, y, cells}
  const g = r.game, w = g.world;
  if (r.miniDirty) { r.miniCtx.putImageData(r.miniData, 0, 0); r.miniDirty = false; }
  const q = view ? Math.max(1, canvas.width / MAP_BASE_PX) : 1, size = canvas.width / q; // S-114a: a big map draws its marks bigger too
  m.setTransform(q, 0, 0, q, 0, 0);
  m.clearRect(0, 0, size, size);
  m.fillStyle = 'rgba(3,4,12,0.85)'; m.fillRect(0, 0, size, size);
  const mw = view ? miniWindow(w, view.x, view.y, size, view.cells) : miniWindow(w, g.player.x, g.player.y, size), { sc, ox, oy, win } = mw;
  if (canvas === r.minimap) r.miniWin = mw;
  const note = kinds && ((k, x, y, col) => { // x, y in world px; a mark outside the window is not on the map
    if (x < ox || x > ox + win || y < oy || y > oy + win) return;
    if (!kinds.has(k)) kinds.set(k, new Set());
    if (col) kinds.get(k).add(col);
  });
  if (note) { note('nexus', g.nexus.x, g.nexus.y);
    for (const [k, list] of [['beacon', g.beacons], ['relay', g.relays], ['sink', g.sinks], ['ward', g.wards], ['decoy', g.decoys]]) for (const q of list) note(k, q.x, q.y); }
  m.imageSmoothingEnabled = false;
  m.drawImage(r.mini, ox / CELL, oy / CELL, win / CELL, win / CELL, 0, 0, size, size);
  m.translate(-ox * sc, -oy * sc); // every mark below draws at x * sc as before; those outside the window fall off the canvas
  if (view && w.frame) drawOldEdge(m, w, sc, ox, oy, win, kinds); // S-93b: the big map only (1 px dashes are noise on the minimap)
  if (view) drawSpireBand(m, g, sc, kinds); // S-112b: the map view only, under the marks, while a Spire is unseen
  m.fillStyle = '#ffffff'; // the Nexus (D-123: a 160 window in a 256 world always holds it, so no edge arrow)
  m.beginPath(); m.arc(g.nexus.x * sc, g.nexus.y * sc, 3, 0, Math.PI * 2); m.fill();
  for (const q of g.scan.marks) { // S-11 ping blips, same lifetime as the glyphs
    const a = markAlpha(g, q);
    if (a <= 0) continue;
    const rr = 2.25; // S-12: a cache blip is a white square, 1.5x the old ore blip (S-37: an Anomaly's, its colour)
    m.globalAlpha = a; m.fillStyle = q.kind ? `rgb(${ANOMALY_KINDS[q.kind].rgb})` : q.type === T.CACHE ? '#ffffff' : RESOURCE[ORE_KIND[q.type]].color;
    if (q.kind || q.type === T.CACHE) m.fillRect((q.x + 0.5) * CELL * sc - rr, (q.y + 0.5) * CELL * sc - rr, rr * 2, rr * 2);
    else orePing(m, (q.x + 0.5) * CELL * sc, (q.y + 0.5) * CELL * sc, ORE_KIND[q.type], m.fillStyle); // S-106b2: the ore's glyph
    if (note) note('ping', (q.x + 0.5) * CELL, (q.y + 0.5) * CELL, m.fillStyle);
  }
  m.globalAlpha = 1;
  if (note && g.gel) noteGel(g, note); // S-87a: the legend's Gel row once a pocket is seen
  drawChartMarks(m, g, sc, mw); // S-52: charted currents / seen vents (Nexus Chart), under the placed marks
  if (note && g.chartArrows && g.nexusLevels.chart) note('current', g.nexus.x, g.nexus.y); // chart lists hold in-window chunks only
  if (note && g.chartVents && (g.nexusLevels.chart || 0) >= 2) note('vent', g.nexus.x, g.nexus.y);
  drawRoadMarks(m, g, sc); // S-117a: the light roads, under the Beacons' dots
  m.fillStyle = BEACON_COLOR; // S-16: placed beacons, always shown
  for (const b of g.beacons) { m.beginPath(); m.arc(b.x * sc, b.y * sc, 2, 0, Math.PI * 2); m.fill(); }
  m.strokeStyle = RELAY_COLOR; m.lineWidth = 1.5; // S-22: placed Relays, a cyan ring, always shown
  for (const q of g.relays) { m.beginPath(); m.arc(q.x * sc, q.y * sc, 3.5, 0, Math.PI * 2); m.stroke(); }
  drawSinkMarks(m, g, sc); // S-51: placed Heat Sinks, a lilac pentagon, always shown
  drawWardMarks(m, g, sc); // S-56: placed Wards, a lime ring, always shown
  drawDecoyMarks(m, g, sc); // S-77a: placed Decoys, a peach diamond, always shown
  drawChordMarks(m, g, sc, note); // S-89b: a seen live chord, a lime triad
  drawSeepMarks(m, g, sc, note); // S-91b: a seen spring a pale dot, its explored flood pale cells
  drawBolideMarks(m, g, sc, note); // S-92b: a seen live bolide, an outlined hexagon with a centre dot
  drawTemperMarks(m, g, sc, note); // S-94b2: a seen live temper vein, an ember cross-hatched square
  drawKnotMarks(m, g, sc, note); // S-99b3: a seen live knot, the ivory loop
  drawSeamMarks(m, g, sc, note); // S-102b: a seen live seam, its path in copper
  drawWorkMarks(m, g, sc); // S-118a1: a seen old work, a bow tie: grey asleep, lit awake
  drawTriadMark(m, g, sc, note); // S-103c2: a seen live Triad, a violet hexagon with three dots at its Heart
  drawAntiMark(m, g, sc, note); // S-107c2: a risen Antipode, a gold rhombus in a ring at its body
  drawGeodeMarks(m, g, sc, note); // S-88b: placed Geodes, a filled hexagon in their ore's colour, full once grown
  drawAnomalyMarks(m, g, sc, note); // S-37: seen sites, filled when charged, hollow while recharging
  drawRiftMark(m, g, sc); // S-57a: an open rift's pocket
  if (note && g.rift && g.rift.open) note('rift', (g.rift.open.x + 0.5) * CELL, (g.rift.open.y + 0.5) * CELL);
  drawBossMarks(m, g, sc, note); // S-60a: a seen lair, hollow; filled once down
  drawSpireMarks(m, g, sc, note); // S-27: a hollow hexagon at each found Spire, always shown after
  drawFeintMarks(m, g, sc, note); // S-78c: a Feint in the core's sight, a filled violet diamond
  drawWanderMark(m, g, sc); // S-118b: the Wanderer while it is here
  drawAskMark(m, g, sc); // S-116b: a white ring about the site the Nexus asks for
  drawYou(r, m, g.player.x * sc, g.player.y * sc, !!view);
  m.setTransform(1, 0, 0, 1, 0, 0);
}

/** S-114a (D-473): you, over every mark: a gold arrow pointing where the core points, dark-rimmed, in a ring that breathes
 *  (still under reduced motion). The map view names it "You". */
function drawYou(r, m, x, y, big) {
  const k = big ? 1.5 : 1.25, g = r.game, b = g.motionOn() ? 0.5 + 0.5 * Math.sin(r.time * 4) : 0.5;
  m.save(); m.translate(x, y);
  m.strokeStyle = '#ffd23d'; m.lineWidth = 1.25; m.globalAlpha = 0.9 - 0.5 * b;
  m.beginPath(); m.arc(0, 0, (7 + 2.5 * b) * k, 0, Math.PI * 2); m.stroke(); m.globalAlpha = 1;
  if (big) {
    m.font = '700 12px system-ui, sans-serif'; m.textAlign = 'center'; m.lineWidth = 3; m.lineJoin = 'round'; m.strokeStyle = '#03040c'; m.fillStyle = '#ffd23d';
    m.strokeText('You', 0, -18); m.fillText('You', 0, -18);
  }
  m.rotate(g.player.angle); m.scale(k, k);
  m.beginPath(); m.moveTo(6, 0); m.lineTo(-4.5, -4.5); m.lineTo(-2, 0); m.lineTo(-4.5, 4.5); m.closePath();
  m.strokeStyle = '#03040c'; m.lineWidth = 2.5; m.lineJoin = 'round'; m.stroke(); m.fillStyle = '#ffd23d'; m.fill();
  m.restore();
}

/** S-93b (D-305): a grown world's old 160 square, a dashed 1 px line over the cells and under the marks, explored or not.
 *  Noted as 'edge' (the legend's "Old edge") when the line crosses the window (not when the window sits wholly inside). */
export const EDGE_STROKE = 'rgba(255,255,255,0.35)';
function drawOldEdge(m, w, sc, ox, oy, win, kinds) {
  const a = frameOffset(w.w, w.frame) * CELL, b = a + w.frame * CELL;
  if (b < ox || a > ox + win || b < oy || a > oy + win || (a < ox && b > ox + win && a < oy && b > oy + win)) return;
  if (kinds && !kinds.has('edge')) kinds.set('edge', new Set());
  m.save(); m.strokeStyle = EDGE_STROKE; m.lineWidth = 1; m.setLineDash([4, 4]);
  m.strokeRect(Math.round(a * sc) + 0.5, Math.round(a * sc) + 0.5, Math.round((b - a) * sc) - 1, Math.round((b - a) * sc) - 1);
  m.restore();
}

// T1 (audit 49): the HUD boxes the pointer must stay clear of, read from the DOM at most twice a second (a layout read
// every frame would force a reflow after each HUD text update).
const HUD_BOXES = '#hud .panel, #hud .top-right > *:not(.pair), #hud .top-right .pair > *, #hud > button, #hint'; // S-43: ◎ ◇ in .pair
export function hudRects() {
  return [...document.querySelectorAll(HUD_BOXES)].map(e => e.getBoundingClientRect()).filter(b => b.width > 0 && b.height > 0);
}
const ARROW_R = 12, LABEL = { back: 22, hw: 22, hh: 8 }; // arrow radius; "NEXUS" sits 22 px inward, ~44×16 px

/** Where the pointer goes for a Nexus at screen point (nx, ny) on a w×h screen: on the 40 px inset edge along the heading,
 *  slid inward along the same ray until neither the arrow nor its "NEXUS" label touches a HUD box. Null when on screen. */
export function nexusPointerSpot(w, h, nx, ny, rects) {
  const m = 40;
  if (nx > m && nx < w - m && ny > m && ny < h - m) return null;
  const cx = w / 2, cy = h / 2, a = Math.atan2(ny - cy, nx - cx), c = Math.cos(a), s = Math.sin(a);
  const t0 = Math.min((w / 2 - m) / Math.abs(c || 1e-6), (h / 2 - m) / Math.abs(s || 1e-6));
  const hits = (x, y, hw, hh) => rects.some(b => x + hw > b.left && x - hw < b.right && y + hh > b.top && y - hh < b.bottom);
  for (let t = t0; t > 40; t -= 4) {
    const x = cx + c * t, y = cy + s * t, lx = x - c * LABEL.back, ly = y - s * LABEL.back;
    if (!hits(x, y, ARROW_R, ARROW_R) && !hits(lx, ly, LABEL.hw, LABEL.hh)) return { x, y, a, lx, ly };
  }
  const x = cx + c * t0, y = cy + s * t0;
  return { x, y, a, lx: x - c * LABEL.back, ly: y - s * LABEL.back };
}

/** An arrow on the screen edge toward an off-screen Nexus; "NEXUS" beside it when cargo is full. */
export function drawNexusPointer(r, ctx) {
  const g = r.game, n = r.worldToScreen(g.nexus.x, g.nexus.y);
  if (!r.hudRects || r.time - r.hudRectsAt > 0.5 || r.time < r.hudRectsAt) { r.hudRects = hudRects(); r.hudRectsAt = r.time; }
  const p = r.pointer = nexusPointerSpot(r.w, r.h, n.x, n.y, r.hudRects);
  if (!p) return;
  ctx.save();
  ctx.translate(p.x, p.y); ctx.rotate(p.a);
  ctx.strokeStyle = '#2ef2ff'; ctx.shadowColor = '#2ef2ff'; ctx.shadowBlur = 10; ctx.lineWidth = 2;
  ctx.globalAlpha = 0.6 + Math.sin(r.time * 4) * 0.25;
  ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(-6, -8); ctx.lineTo(-2, 0); ctx.lineTo(-6, 8); ctx.closePath(); ctx.stroke();
  ctx.restore();
  const full = g.cargoRoom() <= 0;
  if (full) {
    ctx.save();
    ctx.fillStyle = '#ffd23d'; ctx.font = `600 ${document.documentElement.classList.contains('text-large') ? 14 : 12}px system-ui, sans-serif`; ctx.textAlign = 'center'; // S-40: 12 px floor
    ctx.fillText('NEXUS', p.lx, p.ly + 4);
    ctx.restore();
  }
}

/** S-57b: a small violet-white chevron on the screen edge toward an open rift whose 3 × 3 pocket is wholly off screen
 *  (the Nexus pointer's placement, kept clear of the HUD boxes and of the Nexus arrow). `r.riftPointer` is for tests. */
export function drawRiftPointer(r, ctx) {
  const g = r.game, o = g.rift && g.rift.open;
  r.riftPointer = null;
  if (!o) return;
  const a = r.worldToScreen((o.x - 1) * CELL, (o.y - 1) * CELL), b = r.worldToScreen((o.x + 2) * CELL, (o.y + 2) * CELL);
  if (b.x > 0 && a.x < r.w && b.y > 0 && a.y < r.h) return; // some of the pocket is on screen
  const n = r.pointer, rects = n ? [...r.hudRects, { left: n.x - 16, right: n.x + 16, top: n.y - 16, bottom: n.y + 16 }] : r.hudRects;
  const p = r.riftPointer = nexusPointerSpot(r.w, r.h, (a.x + b.x) / 2, (a.y + b.y) / 2, rects);
  if (!p) return;
  ctx.save();
  ctx.translate(p.x, p.y); ctx.rotate(p.a);
  ctx.strokeStyle = ctx.shadowColor = `rgb(${RIFT_RGB})`; ctx.shadowBlur = 8; ctx.lineWidth = 3; ctx.lineJoin = ctx.lineCap = 'round';
  ctx.globalAlpha = g.settings && g.settings.reducedMotion ? 0.9 : 0.75 + Math.sin(r.time * 5) * 0.2;
  ctx.beginPath(); ctx.moveTo(-6, -9); ctx.lineTo(6, 0); ctx.lineTo(-6, 9); ctx.stroke();
  ctx.restore();
}

export function drawSticks(ctx, input) {
  if (!input.usingTouch) return;
  const R = 56;
  ctx.save();
  for (const [name, s] of Object.entries(input.sticks)) {
    if (!s) continue;
    const col = name === 'move' ? '46,242,255' : '255,79,216';
    ctx.strokeStyle = `rgba(${col},0.35)`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(s.ox, s.oy, R, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = `rgba(${col},0.35)`;
    ctx.beginPath(); ctx.arc(s.x, s.y, 22, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
