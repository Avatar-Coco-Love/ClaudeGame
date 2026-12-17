// S-24 Ending (D-045, D-090): all Spires relit -> an ENDING_S sequence (the view pulls out over the whole world, each Spire
// draws a line to the Nexus in turn, the darkness eases DARK_ALPHA[0] -> [1]), skippable by any key or tap; reduced motion:
// an ENDING_FADE_S fade with no lines or pull-out. Then the summary card (main.js). `game.ended` is saved, so a reload
// skips the sequence and keeps the lifted dark; `game.endSeq` ({ t }) is not.
import { WORLD_SIZE_NEW, CELL, ENDING_S, ENDING_FADE_S, ENDING_LINE_SHARE, ENDING_MARGIN_CELLS, DARK_ALPHA, SPIRE_MARK_COLOR } from './config.js';
import { feats } from './feats.js';
import { validLean } from './lean.js';
import { hallMade } from './hallmark.js';
import { codeSeed } from './worldcode.js';


/** Called when a Spire relights: the last one ends the world (once). */
export function checkEnding(game) {
  if (game.ended || !game.spires.length || !game.spires.every(s => s.lit)) return;
  game.ended = true; game.endedAt = game.stats.time; game.endSeq = { t: 0 };
  recordCycle(game);
  game.notify('ending');
}

/** S-108a (D-448): the seed a World code can name: a New Cycle's (cycle ≥ 1) fresh, ungrown world at the new size; else null
 *  (cycle 0 / New World never lean; an old 160 or grown world is not what the code would make). */
const codeOf = g => (g.cycle >= 1 && !g.tutorial && g.world.w === WORLD_SIZE_NEW && !g.world.frame ? g.world.seed : null);

/** S-29 (D-062): this cycle's record, and the best time to light them all (records are clean: game.js cleanRecords). */
export function recordCycle(game) {
  const by = m => game.spires.filter(s => s.mode === m).length, r = game.records, t = Math.round(game.endedAt);
  r.cycles = { ...(r.cycles || {}), [game.cycle]: { time: t, drift: by('drift'), surge: by('surge'), lean: validLean(game.lean),
    ...(hallMade(game) ? { hall: true } : {}), ...(codeSeed(codeOf(game)) ? { seed: codeOf(game) } : {}) } }; // S-101a: the Ledger's leaning (null = Plain); S-105c: `hall` only when hallmarked; S-108a: `seed`
  r.best = Number.isFinite(r.best) && r.best >= 0 ? Math.min(r.best, t) : t;
}

const reduced = game => !!(game.settings && game.settings.reducedMotion);
export const endingDur = game => (reduced(game) ? ENDING_FADE_S : ENDING_S);

/** Advance the sequence; true on the frame it finishes (or is skipped). */
export function tickEnding(game, dt, skip = false) {
  const q = game.endSeq;
  if (!q) return false;
  q.t = skip ? endingDur(game) : q.t + dt;
  if (q.t < endingDur(game)) return false;
  game.endSeq = null;
  return true;
}

/** The darkness's alpha: eased down during the sequence, held lifted after (D-045: the world stays lit). */
export function darkAlpha(game) {
  if (!game.ended) return DARK_ALPHA[0];
  if (!game.endSeq) return DARK_ALPHA[1];
  const f = Math.min(1, game.endSeq.t / endingDur(game)), e = f * f * (3 - 2 * f);
  return DARK_ALPHA[0] + (DARK_ALPHA[1] - DARK_ALPHA[0]) * e;
}

/** While the full sequence runs: a fixed overview framing the explored area (S-46b: its bounding box, with every Spire
 *  and the Nexus inside it, plus ENDING_MARGIN_CELLS), worked out once per sequence. Else null. */
export function endingView(r) {
  const g = r.game, q = g.endSeq;
  if (!q || reduced(g)) return null;
  if (!r.endBox || r.endBox.seq !== q) r.endBox = { seq: q, ...exploredBox(g) };
  const b = r.endBox, m = ENDING_MARGIN_CELLS * CELL;
  const zoom = Math.min(r.w / (b.x1 - b.x0 + 2 * m), r.h / (b.y1 - b.y0 + 2 * m));
  return { x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2, zoom };
}

/** World-px box round every explored cell, every Spire and the Nexus. */
export function exploredBox(g) {
  const w = g.world;
  let x0 = g.nexus.x, x1 = g.nexus.x, y0 = g.nexus.y, y1 = g.nexus.y;
  const add = (cx, cy) => { x0 = Math.min(x0, cx * CELL); x1 = Math.max(x1, (cx + 1) * CELL); y0 = Math.min(y0, cy * CELL); y1 = Math.max(y1, (cy + 1) * CELL); };
  for (let y = 0, i = 0; y < w.h; y++) for (let x = 0; x < w.w; x++, i++) if (w.explored[i]) add(x, y);
  for (const s of g.spires) add(s.x, s.y);
  return { x0, x1, y0, y1 };
}

/** The overview frame (replaces the world draw while the full sequence runs): the explored map (the minimap's pixels,
 *  scaled up: blitting 100 terrain chunks cost ~130 ms a frame in software), the darkness lifting over it, each relit
 *  Spire's light, the Nexus, and the lines. Screen space in, world transform inside. */
export function drawOverview(r, ctx, ov) {
  const g = r.game, w = g.world;
  ctx.setTransform(r.dpr, 0, 0, r.dpr, 0, 0);
  ctx.fillStyle = '#03040c'; ctx.fillRect(0, 0, r.w, r.h);
  ctx.save();
  ctx.translate(r.w / 2, r.h / 2); ctx.scale(ov.zoom, ov.zoom); ctx.translate(-ov.x, -ov.y);
  if (r.miniDirty) { r.miniCtx.putImageData(r.miniData, 0, 0); r.miniDirty = false; }
  ctx.imageSmoothingEnabled = false; ctx.globalAlpha = 0.9;
  ctx.drawImage(r.mini, 0, 0, w.w * CELL, w.h * CELL);
  ctx.imageSmoothingEnabled = true; ctx.globalAlpha = 1;
  ctx.fillStyle = `rgba(2, 3, 10, ${darkAlpha(g)})`; ctx.fillRect(0, 0, w.w * CELL, w.h * CELL);
  ctx.globalCompositeOperation = 'lighter';
  for (const s of [...g.spireLights, { x: g.nexus.x, y: g.nexus.y, r: g.nexusLight() }]) {
    const grd = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r);
    grd.addColorStop(0, 'rgba(214, 200, 255, 0.35)'); grd.addColorStop(1, 'rgba(214, 200, 255, 0)');
    ctx.fillStyle = grd; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(g.nexus.x, g.nexus.y, 8 / ov.zoom, 0, Math.PI * 2); ctx.fill();
  drawEnding(ctx, r, ov.zoom);
  ctx.restore();
}

/** The lines, Spire -> Nexus, one after another (world transform, above the darkness). */
function drawEnding(ctx, r, zoom) {
  const g = r.game, q = g.endSeq;
  if (!q || reduced(g)) return;
  const n = g.spires.length, per = endingDur(g) * ENDING_LINE_SHARE / n, col = SPIRE_MARK_COLOR;
  ctx.save();
  ctx.strokeStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 18; ctx.lineCap = 'round';
  ctx.lineWidth = 3 / zoom; // ~3 screen px at any zoom
  g.spires.forEach((s, i) => {
    const f = Math.max(0, Math.min(1, (q.t - i * per) / per));
    if (f <= 0) return;
    const sx = (s.x + 0.5) * CELL, sy = (s.y + 0.5) * CELL;
    ctx.globalAlpha = 0.9;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + (g.nexus.x - sx) * f, sy + (g.nexus.y - sy) * f); ctx.stroke();
    ctx.beginPath(); ctx.arc(sx, sy, 10 / zoom, 0, Math.PI * 2); ctx.stroke();
  });
  ctx.restore();
}

/** '12m 05s'. */
export const fmtTime = t => `${Math.floor(t / 60)}m ${String(Math.floor(t % 60)).padStart(2, '0')}s`;

/** The summary card's numbers (all from saved state, so the card reads the same after a reload). */
export function endingSummary(game) {
  const by = m => game.spires.filter(s => s.lit && s.mode === m).length, fs = feats(game), t = game.endedAt ?? game.stats.time;
  return { time: fmtTime(t), cycle: game.cycle, best: game.records.best, mined: game.stats.mined,
    drift: by('drift'), surge: by('surge'), restored: by('broken'), glitches: game.stats.glitches, n: game.spires.length,
    bosses: game.bosses && game.bosses.list.length ? game.bosses.list.filter(B => B.down).length + (game.triad && game.triadDown ? 1 : 0) + (game.anti && game.antiDown ? 1 : 0) : null, // S-103c2: the Triad counts; S-107c2: the Antipode
    bossN: game.bosses ? game.bosses.list.length + (game.triad ? 1 : 0) + (game.anti ? 1 : 0) : 0,
    feats: fs.filter(f => f.done).length, featN: fs.length }; // S-66b: after Bosses // S-62: 256 worlds only (D-158: not required)
}
