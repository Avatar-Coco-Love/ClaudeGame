// World drawing (terrain chunk cache, entities, beam, Scanner). Screen-space HUD drawing (minimap, Nexus pointer, touch
// sticks) is in hud.js; darkness, light holes and floor glow in light.js; painting one terrain chunk in terrain.js (S-26).
// Terrain is cached per chunk and only redrawn when mined.
import { drawPulseMarks } from './beam.js';
import { CELL, CHUNK, T, RESOURCE, ORE_KIND, NEXUS_RADIUS, LIGHT_RADIUS, GLITCH_FADE_S, GLITCH_R, GLITCH_COLORS, SCAN_RADIUS, SCAN_SPEED, SCAN_RING_GLOW, PULSE_RANGE, BEACON_GLOW, WAKE_FRAME_PX, ANOMALY_KINDS, PICKUP_FRAMES } from './config.js';
import { markAlpha } from './research.js';
import { paintMiniCell, drawMinimap, drawNexusPointer, drawRiftPointer, drawSticks } from './hud.js';
import { drawBeacons, drawRelays } from './craft.js'; import { drawRoads, drawRoadPreview } from './road.js'; import { drawHomeRing } from './home.js'; import { drawWorks } from './work.js'; import { drawTies } from './power.js'; import { drawDefend, drawWaysIn } from './defendview.js'; import { drawWander } from './wanderview.js';
import { drawSinks } from './heatsink.js';
import { drawWards } from './ward.js'; import { drawHail } from './hail.js';
import { drawDecoys } from './decoy.js';
import { drawGeodes } from './geode.js';
import { drawWoven } from './weave.js';
import { drawSpireBreath, drawSpireFeed } from './spire.js';
import { drawLight, drawLightGlow } from './light.js';
import { endingView, drawOverview } from './ending.js';
import { ORE_DEEP } from './config-2.js';
import { paintChunk, waves, pentagon, hatchPart } from './terrain.js';
import { spitterSprite, drawSpitterTells } from './spitter.js';
import { drawAurora } from './weather.js';
import { drawRift } from './rift.js';
import { drawUndertow } from './undertow.js';
import { drawGel } from './gel.js';
import { drawChords } from './chord.js';
import { drawSeeps } from './seepview.js';
import { drawBolides } from './bolideview.js';
import { drawTempers } from './temperview.js';
import { drawKnots } from './knotview.js';
import { drawSeams } from './seamview.js';
import { drawRipples } from './ripple.js';
import { drawShatter } from './shatter.js';
import { drawHeat } from './heat.js';
import { drawAnomalies, sparkle } from './anomaly.js';
import { drawVents } from './vent.js';
import { drawLocks, drawTides } from './lock.js';
import { drawBosses, drawBossOutlines } from './boss.js'; import { drawTriad } from './triadview.js'; import { drawAnti } from './antiview.js';
import { drawEcho } from './echo.js';
import { drawBurrower, drawBurrowerTell } from './burrower.js';
import { drawMotes } from './mote.js';
import { drawHunters } from './hunter.js';
import { drawArcs } from './arc.js';
import { drawNexusRings } from './nexusview.js';

const CHUNK_PX = CHUNK * CELL;
const MAX_CACHED_CHUNKS = 48; // at k = 1; audit 84: scaled by 1/k² (chunk canvases are pre-scaled), never under what one view needs
const NEXUS_GLOW_BOX = 112; // px half-size: outer ring 62 × 1.05 pulse + 1 line + 32 (4σ of shadowBlur 16) + margin

export class Renderer {
  constructor(canvas, minimap) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.light = document.createElement('canvas');
    this.lctx = this.light.getContext('2d');
    this.chunks = new Map(); // key -> {canvas, used}
    this.minimap = minimap;
    this.mctx = minimap.getContext('2d');
    this.mini = document.createElement('canvas');
    this.cam = { x: 0, y: 0 };
    this.time = 0;
    this.beaconGlow = BEACON_GLOW; // S-25 floor-glow centre alpha (tests set 0 to compare)
    this.lightSets = [[]]; // S-26: lists of world-space lights {x, y, r} beyond the core, Nexus and beam (light.js)
    this.facets = true; // S-84: Settings → Faceted rock
    this.quality = 0; // S-41 (D-109): 0 DPR ≤ 2; 1 DPR 1; 2 DPR 1 + half the particles + pickups without glow
    this.resize();
    addEventListener('resize', () => this.resize());
  }

  /** The beacon light set (S-16 name, kept for tests and tools): `lightSets[0]`. */
  get extraLights() { return this.lightSets[0]; }
  set extraLights(v) { this.lightSets[0] = v; }

  /** S-41: drawing level from quality.js. Changes only how frames are drawn, never the game. */
  setQuality(level) {
    if (level === this.quality) return;
    const was = this.facetsOn();
    this.quality = level; if (this.facetsOn() !== was) this.chunks.clear(); // S-80: facets on / off repaints every chunk
    this.resize();
  }

  /** S-84 (D-256): the Settings switch; off paints flat rock (Low draws none either way). */
  setFacets(on) {
    const was = this.facetsOn(); this.facets = !!on;
    if (this.facetsOn() !== was) this.chunks.clear();
  }

  /** S-80 facets are painted: the setting is on and graphics aren't Low (quality 2). */
  facetsOn() { return this.facets && this.quality < 2; }

  resize() {
    this.dpr = this.quality > 0 ? 1 : Math.min(2, window.devicePixelRatio || 1);
    this.w = innerWidth; this.h = innerHeight; this.hudRects = null; // T1: re-read the HUD boxes
    this.canvas.width = Math.round(this.w * this.dpr);
    this.canvas.height = Math.round(this.h * this.dpr);
    this.light.width = Math.round(this.w / 2); this.light.height = Math.round(this.h / 2);
    this.zoom = Math.max(0.62, Math.min(1.25, Math.min(this.w, this.h) / 720));
    // Audit 84: chunks are painted at zoom·dpr and blitted 1:1 at whole pixels (a scaled blit cost ~25 ms at 4× CPU).
    const k = this.zoom * this.dpr, view = (Math.ceil(this.w / this.zoom / CHUNK_PX) + 1) * (Math.ceil(this.h / this.zoom / CHUNK_PX) + 1);
    if (k !== this.chunkK) { this.chunkK = k; this.chunks.clear(); }
    this.chunkPx = Math.ceil(CHUNK_PX * k) + 1; // +1: covers the ≤ 1 px rounding seam between neighbours
    this.maxChunks = Math.max(view + 4, 16, Math.floor(MAX_CACHED_CHUNKS / (k * k)));
  }

  attach(game) {
    this.game = game;
    this.lightSets = [game.beacons, game.relays, game.spireLights, game.works.lights, game.wander.lights]; // S-16, S-22, S-28: the same arrays, so a new light shows at once
    this.chunks.clear();
    const w = game.world;
    this.mini.width = w.w; this.mini.height = w.h;
    this.miniCtx = this.mini.getContext('2d');
    this.miniData = this.miniCtx.createImageData(w.w, w.h);
    for (let i = 0; i < w.w * w.h; i++) if (w.explored[i]) this.setMini(i);
    this.miniCtx.putImageData(this.miniData, 0, 0);
    // B-095: add to the world's listeners, never replace them (the Crucible's break listener lives there too, boss.js)
    if (this.onBreak) w.listeners = w.listeners.filter(f => f !== this.onBreak);
    this.onBreak = (x, y) => { // S-127: the ore round a break brightens with it, so its neighbours are coloured again too
      for (let v = y - ORE_DEEP; v <= y + ORE_DEEP; v++) for (let u = x - ORE_DEEP; u <= x + ORE_DEEP; u++) if (w.inBounds(u, v) && w.explored[w.idx(u, v)]) this.setMini(w.idx(u, v));
      this.miniDirty = true;
    };
    w.listeners.push(this.onBreak);
    const p = game.player;
    this.cam.x = p.x; this.cam.y = p.y;
  }

  setMini(i) { paintMiniCell(this, i); }
  revealed(indices) {
    if (!indices.length) return;
    for (const i of indices) this.setMini(i);
    this.miniDirty = true;
  }

  worldToScreen(x, y) {
    const s = this.zoom;
    return { x: (x - this.cam.x) * s + this.w / 2, y: (y - this.cam.y) * s + this.h / 2 };
  }

  // ---------- chunk cache ----------
  getChunk(cx, cy) {
    const w = this.game.world;
    const key = cy * w.chunksW + cx;
    let ch = this.chunks.get(key);
    if (ch && w.dirtyChunks.has(key)) { paintChunk(w, ch.canvas, cx, cy, this.chunkK, this.facetsOn()); w.dirtyChunks.delete(key); }
    if (!ch) {
      while (this.chunks.size >= this.maxChunks) {
        let oldest = null;
        for (const [k, v] of this.chunks) if (!oldest || v.used < oldest[1].used) oldest = [k, v];
        this.chunks.delete(oldest[0]);
        ch = { canvas: oldest[1].canvas };
      }
      if (!ch) ch = { canvas: document.createElement('canvas') };
      if (ch.canvas.width !== this.chunkPx) ch.canvas.width = ch.canvas.height = this.chunkPx;
      paintChunk(w, ch.canvas, cx, cy, this.chunkK, this.facetsOn());
      w.dirtyChunks.delete(key);
      this.chunks.set(key, ch);
    }
    ch.used = this.time;
    return ch.canvas;
  }

  // ---------- frame ----------
  draw(dt, input) {
    const game = this.game, ctx = this.ctx, p = game.player;
    this.time += dt;
    // Camera: follow with slight look-ahead in the aim direction.
    // S-23 (audit 59 T1/T2): during a Wake, with the core near the Spire, frame the Spire's core so all four lanes show.
    const wk = game.wake, onSpire = wk && Math.hypot(p.x - wk.core.x, p.y - wk.core.y) < WAKE_FRAME_PX;
    const lookX = onSpire ? wk.core.x - p.x : Math.cos(p.angle) * 36, lookY = onSpire ? wk.core.y - p.y : Math.sin(p.angle) * 36;
    const k = Math.min(1, dt * 6);
    this.cam.x += (p.x + lookX - this.cam.x) * k;
    this.cam.y += (p.y + lookY - this.cam.y) * k;
    const ov = endingView(this); // S-24: the ending's overview (camera on the Nexus, zoomed out to every Spire) replaces the world
    if (ov) { drawOverview(this, this.ctx, ov); return; }
    const shx = (Math.random() - 0.5) * game.shake, shy = (Math.random() - 0.5) * game.shake;

    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.fillStyle = '#03040c';
    ctx.fillRect(0, 0, this.w, this.h);

    const s = this.zoom;
    ctx.save();
    ctx.translate(this.w / 2 + shx, this.h / 2 + shy);
    ctx.scale(s, s);
    ctx.translate(-this.cam.x, -this.cam.y);

    const vw = this.w / s, vh = this.h / s;
    const left = this.cam.x - vw / 2, top = this.cam.y - vh / 2;
    const kc = this.chunkK, ox = (this.w / 2 + shx) * this.dpr - this.cam.x * kc, oy = (this.h / 2 + shy) * this.dpr - this.cam.y * kc;
    this.drawGrid(ctx, left, top, vw, vh, ox, oy);
    drawLightGlow(this, ctx, left, top, vw, vh); // S-25: under the walls, dimmed by the light layer like the floor

    const w = game.world;
    const cx0 = Math.max(0, Math.floor(left / CHUNK_PX)), cy0 = Math.max(0, Math.floor(top / CHUNK_PX));
    const cx1 = Math.min(w.chunksW - 1, Math.floor((left + vw) / CHUNK_PX));
    const cy1 = Math.min(w.chunksH - 1, Math.floor((top + vh) / CHUNK_PX));
    // Audit 84: identity transform, whole-pixel blits of the pre-scaled chunk canvases (getChunk).
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (let cy = cy0; cy <= cy1; cy++) for (let cx = cx0; cx <= cx1; cx++) {
      ctx.drawImage(this.getChunk(cx, cy), Math.round(ox + cx * CHUNK_PX * kc), Math.round(oy + cy * CHUNK_PX * kc));
    }
    ctx.restore();

    drawGel(this, ctx, left, top, vw, vh); // S-87a: the gel's slow shimmer
    drawUndertow(this, ctx, left, top, vw, vh); // S-47: dashes moving with the Shoal currents
    drawAurora(this, ctx); // S-33: ore in the core's light shimmers during an aurora
    drawRift(this, ctx); // S-57a: an open rift's pocket shimmers
    drawSeeps(this, ctx, left, top, vw, vh); // S-91b: the flood's soft fill, steeped ore's inner line, a dormant spring's dot
    drawBolides(this, ctx, left, top, vw, vh); // S-92b: a seen bolide's faceted hexagon, the tow line (brighter taut)
    drawTempers(this, ctx, left, top, vw, vh); // S-94b1: a near vein lit while the heat is at the key
    drawKnots(this, ctx, left, top, vw, vh); drawSeams(this, ctx, left, top, vw, vh); // S-99b1/b2: a seen knot's loop, its tie marks once the moat is half cut; S-102a: a seen seam's grain line
    drawAnomalies(this, ctx, left, top, vw, vh); // S-35: stars, faint in rock, full once open
    drawVents(this, ctx, left, top, vw, vh); // S-48b: Kiln flare vents
    drawLocks(this, ctx, left, top, vw, vh); // S-58: a Flare Lock's warm shell edge
    drawTides(this, ctx, left, top, vw, vh); // S-59: a Tide Lock's mint chevrons
    drawBosses(this, ctx, left, top, vw, vh); // S-60a: the boss core, its lit plate and flare
    drawSpireBreath(this, ctx, left, top, vw, vh); // S-27: the core hexagon breathes (was painted into the chunk)
    this.drawNexus(ctx, left, top, vw, vh);
    drawWorks(this, ctx, left, top, vw, vh); drawRoads(this, ctx, left, top, vw, vh); drawTies(this, ctx, left, top, vw, vh); drawBeacons(this, ctx, left, top, vw, vh); // S-118a1, S-117a / b, S-16
    drawRelays(this, ctx, left, top, vw, vh); // S-22
    drawSinks(this, ctx, left, top, vw, vh); // S-51
    drawWards(this, ctx, left, top, vw, vh); // S-56
    drawDecoys(this, ctx, left, top, vw, vh); // S-77a
    drawGeodes(this, ctx, left, top, vw, vh); // S-88a
    drawChords(this, ctx, left, top, vw, vh); // S-89b: live chords pulse, an open window blinks + drains
    drawWoven(this, ctx, left, top, vw, vh); // S-79a: the lattice is per frame (it blinks), not in the chunk
    this.drawCrack(ctx);
    drawShatter(this, ctx); // S-47b: a faint line from a broken Shoal cell into the one it cracked
    this.drawPickups(ctx, left, top, vw, vh);
    this.drawEnemies(ctx, false);
    drawBurrower(this, ctx); // S-53
    this.drawBeam(ctx); drawArcs(ctx, this.game); // S-55: Arc jumps over the ray
    drawSpireFeed(this, ctx, left, top, vw, vh); // S-20: primed facets + the fed / 80 arc
    drawEcho(this, ctx); // S-42
    this.drawPlayer(ctx);
    this.drawParticles(ctx);
    ctx.restore();

    this.drawLight(ctx);

    // Glitch "eyes" read through the dark so Surge is fair.
    ctx.save();
    ctx.translate(this.w / 2 + shx, this.h / 2 + shy); ctx.scale(s, s); ctx.translate(-this.cam.x, -this.cam.y);
    this.drawEnemies(ctx, true);
    drawSpitterTells(this, ctx); drawTriad(this, ctx, left, top, vw, vh); drawAnti(this, ctx, left, top, vw, vh); drawBossOutlines(this, ctx, left, top, vw, vh); // S-32: the shot tell and bolts read through the dark; S-103a: so does the Triad (a body, never terrain); S-103c1: and each boss's outline
    drawBurrowerTell(this, ctx); // S-53: the surfacing tell reads through the dark
    drawRipples(this, ctx, left, top, vw, vh); // S-87c: its rings read through the dark too
    drawMotes(this, ctx); // S-54: motes glow, so they read through the dark
    drawHunters(this, ctx); // S-72: Tracers + their trail, likewise
    drawDefend(this, ctx, left, top, vw, vh); // S-129: the pot, the raiders, the ranks held
    drawHomeRing(this, ctx, left, top, vw, vh); // S-116a: how far ore banks itself
    drawRoadPreview(this, ctx); // S-117d: only cells already explored
    drawWander(this, ctx, left, top, vw, vh); drawHail(this, ctx); // S-118b: seen coming; S-115b: the ring pulse at a kind just met
    this.drawScan(ctx);
    ctx.restore();

    drawNexusPointer(this, ctx);
    drawWaysIn(this, ctx); drawRiftPointer(this, ctx); // S-57b: toward an open rift off screen
    drawSticks(ctx, input);
    drawMinimap(this);
  }

  // S-114a (D-473): each line is a whole number of device px on a whole device px. Stroked at the camera's sub-pixel spot, a
  // line was smeared over two pixels or landed on one, so some read twice as bright as their neighbours and shimmered.
  // One path, one fill: crossings are no brighter than the lines.
  drawGrid(ctx, left, top, vw, vh, ox, oy) {
    const step = CELL * 2, k = this.chunkK, lw = Math.max(1, Math.round(k)), W = this.canvas.width, H = this.canvas.height;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = 'rgba(70, 90, 200, 0.07)';
    ctx.beginPath();
    for (let x = Math.floor(left / step) * step; x < left + vw + step; x += step) ctx.rect(Math.round(ox + x * k), 0, lw, H);
    for (let y = Math.floor(top / step) * step; y < top + vh + step; y += step) ctx.rect(0, Math.round(oy + y * k), W, lw);
    ctx.fill(); ctx.restore();
  }

  drawNexus(ctx, left, top, vw, vh) {
    const n = this.game.nexus, t = this.time;
    // S-15: a shadowBlur stroke blurs a layer as big as the clip, on or off screen: unclipped, the three rings cost ~10 ms a
    // frame on a software canvas (headless Chromium, no throttle) even with the Nexus off screen. So: skip it off screen, and
    // clip each glow to the box it can reach (same pixels). m = widest ring (deposit, or the Radiance sweep) + shadow + shake.
    const m = Math.max(NEXUS_RADIUS, this.game.nexusPulse > 0 ? this.game.nexusLight() : 0) + 48;
    if (n.x + m < left || n.x - m > left + vw || n.y + m < top || n.y - m > top + vh) return;
    ctx.save();
    ctx.translate(n.x, n.y);
    ctx.beginPath(); ctx.rect(-m, -m, m * 2, m * 2); ctx.clip();
    // Deposit ring
    ctx.setLineDash([6, 10]); ctx.lineDashOffset = -t * 20;
    ctx.strokeStyle = 'rgba(120, 200, 255, 0.22)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, NEXUS_RADIUS, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalCompositeOperation = 'lighter';
    const pulse = 1 + Math.sin(t * 2) * 0.05, hue = this.game.nexusHue();
    const rings = [
      { r: 46, rot: t * 0.3, col: `rgb(${hue})`, a: 0.9, wdt: 2.5 }, // S-29: the cycle's hue
      { r: 32, rot: -t * 0.5, col: '#8a5cff', a: 0.9, wdt: 2 },
      { r: 62, rot: t * 0.12, col: '#ff4fd8', a: 0.35, wdt: 1.5 },
    ];
    ctx.shadowBlur = 16;
    ctx.save(); ctx.beginPath(); ctx.rect(-NEXUS_GLOW_BOX, -NEXUS_GLOW_BOX, NEXUS_GLOW_BOX * 2, NEXUS_GLOW_BOX * 2); ctx.clip();
    for (const rg of rings) {
      ctx.save(); ctx.rotate(rg.rot); ctx.globalAlpha = rg.a;
      ctx.strokeStyle = rg.col; ctx.shadowColor = rg.col; ctx.lineWidth = rg.wdt;
      ctx.beginPath();
      for (let i = 0; i <= 6; i++) {
        const a = i / 6 * Math.PI * 2, r = rg.r * pulse;
        i ? ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.stroke(); ctx.restore();
    }
    ctx.restore();
    drawNexusRings(ctx, this.game, t, pulse); // S-65: one thin unblurred hexagon per Nexus structure built
    const grd = ctx.createRadialGradient(0, 0, 0, 0, 0, 26);
    grd.addColorStop(0, 'rgba(255,255,255,0.95)'); grd.addColorStop(0.4, `rgba(${hue},0.6)`); grd.addColorStop(1, `rgba(${hue},0)`);
    ctx.fillStyle = grd; ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.fill();
    if (this.game.nexusPulse > 0) { // Radiance bought: a white ring sweeps out to the new light edge
      const k = 1 - this.game.nexusPulse;
      ctx.globalAlpha = this.game.nexusPulse; ctx.strokeStyle = '#ffffff'; ctx.shadowColor = '#ffffff'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, 30 + k * (this.game.nexusLight() - 30), 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }

  drawCrack(ctx) {
    const b = this.game.beam, seen = new Set();
    for (const r of b.rays.length ? b.rays : [b]) { // S-13: one crack per cell the beam is cutting
      if (!r.target || r.target.frac <= 0 || seen.has(r.target)) continue;
      seen.add(r.target); this.drawCrackAt(ctx, r.target);
    }
    if (b.on && b.arcs) for (const a of b.arcs) if (a.cell && a.cell.frac > 0) this.drawCrackAt(ctx, a.cell); // S-126: a jumped cell cracks too
  }
  drawCrackAt(ctx, { x, y, frac }) {
    ctx.save();
    ctx.strokeStyle = `rgba(255,255,255,${0.25 + frac * 0.6})`;
    ctx.lineWidth = 1.5;
    const px = x * CELL, py = y * CELL, m = CELL / 2;
    ctx.beginPath();
    const dense = this.game.world.get(x, y) === T.DENSE; // D-483: dense gives line by line along its hatch, rock splits from the middle
    if (dense) { ctx.lineWidth = 2.5; hatchPart(ctx, px, py, frac); }
    for (let i = 0; !dense && i < 1 + Math.floor(frac * 4); i++) {
      const a = i * 2.4 + x * 0.7;
      ctx.moveTo(px + m, py + m);
      ctx.lineTo(px + m + Math.cos(a) * m * frac, py + m + Math.sin(a) * m * frac);
    }
    ctx.stroke();
    ctx.fillStyle = `rgba(255,255,255,${frac * 0.18})`;
    ctx.fillRect(px, py, CELL, CELL);
    ctx.restore();
  }

  // B-027 (D-051): a shape drawn with shadowBlur costs ~3 ms per draw on a software canvas, so every repeated glowing shape
  // (pickups, Scanner glyphs) is baked once into a sprite at the current device scale and drawn with one drawImage.
  // `half` is the sprite's half-size in world px; `paint(g)` draws the shape around (0, 0). Rebuilt only when zoom or DPR changes.
  /** B-091 (audit 114, D-149): world px a shadowBlur of `blur` reaches (shadowBlur is in canvas px, so the reach grows as zoom × DPR
   *  drops below 1). A blur drawn in 'lighter' is clipped to its shape's box padded by this; tests/drawcost.cjs checks the clip. */
  glowPad(blur) { return 2 * blur / Math.min(1, this.zoom * this.dpr) + 2; }

  glowSprite(key, half, paint) {
    const res = this.zoom * this.dpr;
    if (this.spriteRes !== res) { this.sprites = {}; this.spriteRes = res; }
    let sp = this.sprites[key];
    if (sp) return sp;
    const px = Math.ceil(half * 2 * res), c = document.createElement('canvas');
    c.width = c.height = px;
    const g = c.getContext('2d');
    g.translate(px / 2, px / 2); g.scale(res, res);
    paint(g); // shadowBlur is in canvas pixels here, as on the main canvas
    return (this.sprites[key] = { canvas: c, half });
  }
  // Audit 74: the spin is baked into PICKUP_FRAMES sprites (one turn), so drawing one is an axis-aligned drawImage with
  // no save / rotate / restore (300 on screen: 137 → 94 ms at a 4× CPU throttle). Lumen ● looks the same at any angle.
  pickupSprite(kind, frame = 0) {
    if (kind === 'lumen' || kind === 'tide' || kind === 'calx') frame = 0; // S-49: ≈ / ⬟ stay upright (their shape is the tell)
    const glow = this.quality < 2; // S-41: L2 draws the bare shape in a small sprite (far fewer pixels per pickup)
    return this.glowSprite((glow ? 'p-' : 'pn-') + kind + '-' + frame, glow ? 5 + 16 / (this.zoom * this.dpr) : 6, g => {
      const col = RESOURCE[kind].color;
      g.rotate(frame * Math.PI * 2 / PICKUP_FRAMES);
      g.fillStyle = col; if (glow) { g.shadowColor = col; g.shadowBlur = 10; }
      if (kind === 'tide') { g.strokeStyle = col; g.lineWidth = 1.6; g.lineCap = 'round'; waves(g, 0, 0, 4.5, 2, 2); g.stroke(); return; }
      if (kind === 'calx') { pentagon(g, 0, 0, 4.5); g.fill(); return; }
      g.beginPath();
      if (kind === 'shard') { g.moveTo(0, -5); g.lineTo(3, 0); g.lineTo(0, 5); g.lineTo(-3, 0); }
      else if (kind === 'lumen') g.arc(0, 0, 3.5, 0, Math.PI * 2);
      else { g.moveTo(0, -5); g.lineTo(4.5, 3); g.lineTo(-4.5, 3); }
      g.fill();
    });
  }
  scanSprite(type) {
    return this.glowSprite('s-' + type, 14 + 16 / (this.zoom * this.dpr), g => {
      g.shadowBlur = 10;
      if (typeof type === 'string') { // S-37: 'a-<kind>', an Anomaly site: its star, upright, in its kind's colour
        g.strokeStyle = g.shadowColor = `rgb(${ANOMALY_KINDS[type.slice(2)].rgb})`; g.lineWidth = 2.5; g.lineJoin = 'round';
        sparkle(g, 0, 0, 14); g.stroke(); g.beginPath(); g.arc(0, 0, 2.2, 0, Math.PI * 2); g.fillStyle = g.strokeStyle; g.fill();
        return;
      }
      if (type === T.CACHE) { // S-12: the cache glyph (square in square, upright), white, 1.3x the ore glyph
        g.strokeStyle = g.fillStyle = g.shadowColor = '#ffffff'; g.lineWidth = 2.5;
        g.strokeRect(-12, -12, 24, 24); g.fillRect(-5, -5, 10, 10);
        return;
      }
      const k = RESOURCE[ORE_KIND[type]];
      g.font = '600 18px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillStyle = g.shadowColor = k.color;
      g.fillText(k.glyph, 0, 0);
    });
  }

  // Only pickups in view (plus their glow) are drawn: the floor keeps loot across the whole map (saved since B-011), so an
  // uncull'd floor of 400 made every frame pay for loot far off screen (B-014, audit 19).
  drawPickups(ctx, left, top, vw, vh) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const m = 16, x0 = left - m, y0 = top - m, x1 = left + vw + m, y1 = top + vh + m, turn = Math.PI * 2;
    for (const it of this.game.pickups) {
      if (it.x < x0 || it.x > x1 || it.y < y0 || it.y > y1) continue;
      const a = ((this.time * 2 + it.y) % turn + turn) % turn, f = Math.floor(a / turn * PICKUP_FRAMES) % PICKUP_FRAMES;
      const sp = this.pickupSprite(it.kind, f), h = sp.half * (Math.sin(this.time * 5 + it.x) * 0.3 + 1);
      ctx.drawImage(sp.canvas, it.x - h, it.y - h, h * 2, h * 2);
    }
    ctx.restore();
  }

  // T3 (audit 39, D-051): a Glitch body or eye is a glow sprite (one drawImage, no per-frame shadowBlur), and Glitches off
  // screen are skipped. Called twice a frame (bodies under the light, eyes over it), so the cull pays double.
  glitchSprite(tier, white) {
    const col = white ? '#ffffff' : GLITCH_COLORS[tier];
    return this.glowSprite(`g-${tier}-${white ? 1 : 0}`, GLITCH_R * 1.15 + 2 + 18 / (this.zoom * this.dpr), g => {
      const spikes = 3 + tier;
      g.strokeStyle = g.fillStyle = g.shadowColor = col; g.shadowBlur = 14; g.lineWidth = 2;
      g.beginPath();
      for (let i = 0; i <= spikes * 2; i++) {
        const a = i / (spikes * 2) * Math.PI * 2, r = i % 2 ? GLITCH_R * 0.45 : GLITCH_R * 1.15;
        i ? g.lineTo(Math.cos(a) * r, Math.sin(a) * r) : g.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      g.stroke();
      g.globalAlpha = 0.25; g.fill();
    });
  }
  eyeSprite(tier) {
    return this.glowSprite('e-' + tier, 2.5 + tier * 0.6 + 12 / (this.zoom * this.dpr), g => {
      g.fillStyle = g.shadowColor = '#ff5a2e'; g.shadowBlur = 12;
      g.beginPath(); g.arc(0, 0, 2.5 + tier * 0.6, 0, Math.PI * 2); g.fill();
    });
  }

  drawEnemies(ctx, eyesOnly) {
    const p = this.game.player, vw = this.w / this.zoom, vh = this.h / this.zoom, m = GLITCH_R * 2 + 24;
    const x0 = this.cam.x - vw / 2 - m, x1 = this.cam.x + vw / 2 + m, y0 = this.cam.y - vh / 2 - m, y1 = this.cam.y + vh / 2 + m;
    for (const e of this.game.enemies) {
      if (e.x < x0 || e.x > x1 || e.y < y0 || e.y > y1) continue;
      const fade = e.fade !== undefined ? Math.max(0, e.fade / GLITCH_FADE_S) : 1; // S-6 give-up: fade and shrink
      if (eyesOnly) {
        const d = Math.hypot(e.x - p.x, e.y - p.y);
        const a = Math.max(0, Math.min(0.9, (d - LIGHT_RADIUS * 0.6) / 200));
        if (a <= 0) continue;
        const sp = this.eyeSprite(e.tier);
        ctx.globalAlpha = fade * a * (0.6 + Math.sin(this.time * 6 + e.wander) * 0.3);
        ctx.drawImage(sp.canvas, e.x - sp.half, e.y - sp.half, sp.half * 2, sp.half * 2);
        ctx.globalAlpha = 1; continue;
      }
      const sp = e.spitter ? spitterSprite(this, e.flash > 0) : this.glitchSprite(e.tier, e.flash > 0), k = (fade < 1 ? 0.4 + 0.6 * fade : 1) * e.r / GLITCH_R;
      ctx.save();
      ctx.translate(e.x, e.y); ctx.rotate(e.spin); ctx.scale(k, k); ctx.globalAlpha = fade;
      ctx.drawImage(sp.canvas, -sp.half, -sp.half, sp.half * 2, sp.half * 2);
      ctx.restore();
      if (e.hp < e.maxHp && fade === 1) {
        ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(e.x - 12, e.y - 20, 24, 3);
        ctx.fillStyle = '#ff7a3d'; ctx.fillRect(e.x - 12, e.y - 20, 24 * Math.max(0, e.hp / e.maxHp), 3);
      }
    }
  }

  drawBeam(ctx) {
    const b = this.game.beam, p = this.game.player;
    this.pulseMarks = 0; if (b.charge > 0 || b.flash > 0) this.drawPulse(ctx, b, p);
    if (!b.on) return;
    // S-13: Wide draws each of its parallel rays at 0.6× width, joined by a thin emitter bar across the nose.
    const rays = b.rays.length ? b.rays : [{ ox: p.x + Math.cos(p.angle) * 12, oy: p.y + Math.sin(p.angle) * 12, ex: b.ex, ey: b.ey, enemy: b.enemy }];
    const w = rays.length > 1 ? 0.6 : 1, flick = 0.75 + Math.random() * 0.25;
    const hot = this.game.buffs.includes('overclock') ? '255,226,190' : '255,255,255'; // S-35: Overclock warms the core line
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    if (rays.length > 1) {
      ctx.strokeStyle = `rgba(46,242,255,${0.5 * flick})`; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(rays[0].ox, rays[0].oy); ctx.lineTo(rays[rays.length - 1].ox, rays[rays.length - 1].oy); ctx.stroke();
    }
    for (const r of rays) {
      const col = r.enemy ? '255,122,61' : '46,242,255';
      for (const [a, lw] of [[0.25, 9], [0.7, 3.5], [0, 1.2]]) {
        ctx.strokeStyle = a ? `rgba(${col},${a * flick})` : `rgba(${hot},${0.9 * flick})`; ctx.lineWidth = lw * w;
        ctx.beginPath(); ctx.moveTo(r.ox, r.oy); ctx.lineTo(r.ex, r.ey); ctx.stroke();
      }
      const R = 14 * w, g = ctx.createRadialGradient(r.ex, r.ey, 0, r.ex, r.ey, R);
      g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(1, `rgba(${col},0)`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(r.ex, r.ey, R, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  // S-14 Pulse: while charging, a dotted aim line to the full reach (brighter with charge); on release, a bright line for b.flash s.
  drawPulse(ctx, b, p) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    if (b.charge > 0) {
      const dx = Math.cos(p.angle), dy = Math.sin(p.angle), reach = this.game.beamRange() * PULSE_RANGE;
      const full = b.charge >= 1 - 1e-9; // S-21: a full charge waiting for a target draws its reach solid at 60 % (static line)
      ctx.setLineDash(full ? [] : [3, 7]); ctx.lineWidth = 1.5 + b.charge; ctx.strokeStyle = `rgba(46,242,255,${full ? 0.6 : 0.2 + 0.5 * b.charge})`;
      ctx.beginPath(); ctx.moveTo(p.x + dx * 14, p.y + dy * 14); ctx.lineTo(p.x + dx * (12 + reach), p.y + dy * (12 + reach)); ctx.stroke();
      ctx.setLineDash([]);
      this.pulseMarks = drawPulseMarks(ctx, this.game); // S-90 (D-292): the cells a release now would break
    }
    if (b.flash > 0 && b.flashLine) {
      const r = b.flashLine, a = b.flash / b.flashMax, col = r.enemy ? '255,122,61' : '46,242,255';
      for (const [c, lw] of [[`rgba(${col},${0.35 * a})`, 12], [`rgba(${col},${0.9 * a})`, 4], [`rgba(255,255,255,${a})`, 1.6]]) {
        ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(r.ox, r.oy); ctx.lineTo(r.ex, r.ey); ctx.stroke();
      }
    }
    ctx.restore();
  }

  drawPlayer(ctx) {
    const p = this.game.player, g = this.game;
    if (p.invuln > 0 && Math.floor(this.time * 20) % 2 && p.hurtFlash <= 0 && g.mode === 'surge') return;
    ctx.save();
    ctx.translate(p.x, p.y);
    // Cargo ring: fills as you carry more.
    const frac = g.cargoTotal() / g.stat('cargo');
    if (frac > 0) {
      ctx.strokeStyle = frac >= 1 ? '#ffd23d' : 'rgba(46,242,255,0.6)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, 17, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac); ctx.stroke();
    }
    if (g.coreRing > 0) { // S-4: Core Matrix purchase, a white ring expands off the core
      const k = 1 - g.coreRing;
      ctx.globalAlpha = g.coreRing; ctx.strokeStyle = '#ffffff'; ctx.shadowColor = '#2ef2ff'; ctx.shadowBlur = 14; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(0, 0, 20 + k * 70, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 1; ctx.shadowBlur = 0;
    }
    drawHeat(ctx, g); // S-48a: the Kiln heat arc
    ctx.rotate(p.angle);
    const col = p.hurtFlash > 0 ? '#ff5a2e' : '#d8fbff';
    ctx.shadowColor = p.hurtFlash > 0 ? '#ff5a2e' : '#2ef2ff';
    ctx.shadowBlur = 18 + (g.motionOn() ? 22 * g.beam.charge : 0); // S-14: the glow brightens with a Pulse charge (not under reduced motion)
    ctx.strokeStyle = col; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(13, 0); ctx.lineTo(-7, -8); ctx.lineTo(-3, 0); ctx.lineTo(-7, 8); ctx.closePath();
    ctx.stroke();
    ctx.fillStyle = col; ctx.globalAlpha = 0.3; ctx.fill(); ctx.globalAlpha = 1;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(1, 0, 2.6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  drawParticles(ctx) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const half = this.quality >= 2; // S-41: L2 draws every other particle; the sim keeps all of them
    for (const q of this.game.particles) {
      if (half) { if (q.rq === undefined) q.rq = (this.rqn = (this.rqn | 0) + 1) & 1; if (q.rq) continue; } // fixed per particle: no flicker
      const a = q.life / q.max;
      ctx.globalAlpha = a;
      ctx.fillStyle = q.color;
      if (q.type === 'streak') {
        const t = 1 - a, e = t * t;
        const from = q.fixed ? q : this.game.player; // S-116a: home ore flies from its cell, a deposit from the core
        const x = from.x + (q.tx - from.x) * e, y = from.y + (q.ty - from.y) * e;
        ctx.beginPath(); ctx.arc(x, y, q.size, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillRect(q.x - q.size / 2, q.y - q.size / 2, q.size, q.size);
      }
    }
    ctx.restore();
  }

  drawLight(ctx) { drawLight(this, ctx); } // S-26: light.js; a method so tools/perf.cjs can time it

  // S-11: the Scanner ring and the ore glyphs it reveals, drawn above the darkness (world transform).
  drawScan(ctx) {
    const sc = this.game.scan;
    if (sc.age >= sc.end) return; // B-026: an empty ping still draws its ring
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const r = sc.age * SCAN_SPEED, R = SCAN_RADIUS * CELL;
    if (sc.ring && r < R + 40) {
      // Audit 124 (D-160): the glow is two wide faint strokes under the 3 px line, not a shadowBlur. A full-size ring's blur
      // box covered a phone's whole screen: ×1.7 frame time while it swept (tools/perf.cjs VP=phone ONLY=scan).
      const a = Math.max(0, 1 - r / (R + 40)) * 0.8, rr = Math.min(r, R + 40);
      ctx.strokeStyle = '#ffc94f';
      ctx.beginPath(); ctx.arc(sc.x, sc.y, rr, 0, Math.PI * 2);
      for (const [lw, k] of SCAN_RING_GLOW) { ctx.lineWidth = lw; ctx.globalAlpha = a * k; ctx.stroke(); }
    }
    for (const m of sc.marks) { // B-027: glyphs are glow sprites (scanSprite), not shadowBlur text
      const a = markAlpha(this.game, m);
      if (a <= 0) continue;
      const sp = this.scanSprite(m.kind ? 'a-' + m.kind : m.type), cx = (m.x + 0.5) * CELL, cy = (m.y + 0.5) * CELL;
      ctx.globalAlpha = a;
      ctx.drawImage(sp.canvas, cx - sp.half, cy - sp.half, sp.half * 2, sp.half * 2);
    }
    ctx.restore();
  }
}
