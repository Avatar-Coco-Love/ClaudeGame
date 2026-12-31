// S-103c1 (D-396, D-400): every boss reads as a boss. `bossRead` is the one rule for "engaged" (the banner and the boss
// music both follow it, the same in Drift and Surge): a live Crucible / Gyre within BOSS_WAKE_R cells of the core, or the
// risen Triad within TRIAD_ENGAGE_R cells of its Heart, or the risen Antipode within BOSS_WAKE_R of its body (S-107c1). Health is one bar: the Crucible / Gyre's standing plates + core
// (by hp), the Triad's standing Nodes + Heart (by hp; a re-knit Node fills it back). The banner (#boss-bar) sits at the
// top centre where it is clear of every HUD box (`place`: the first band from the top with room), so the phone layouts
// (portrait: under the bank card, left of the action column) need no CSS of their own; tests/hudzone.cjs checks it.
import { CELL, T, BOSS_WAKE_R, GYRE_RING, BOSS_RGB, BOSS_CORE_HP, BOSS_PLATE_HP, RIFT_RGB } from './config.js';
import { TRIAD_ENGAGE_R, TRIAD_NODE_HP, TRIAD_HEART_HP, TRIAD_RGB, ANTI_HP, ANTI_RGB } from './config-2.js';
import { DEFEND_WAVES, DEFEND_PIECES } from './config-2.js';
import { PLATES } from './boss.js';

/** The engaged boss: { name, frac (0…1 health left), rgb, ring } or null. `game.bossPin` (tests: hudzone) stands in for one. */
export function bossRead(game) {
  if (game.bossPin) return game.bossPin;
  if (game.endSeq) return null;
  const D = game.defend && game.defend.run; // S-129: a defence reads there too, its bar the pot; `ring` null: no boss music
  if (D) return { name: `Wave ${D.wave} of ${DEFEND_WAVES}`, frac: D.pot / DEFEND_PIECES, rgb: RIFT_RGB, ring: null };
  const p = game.player, t = game.triad, d = (x, y) => Math.hypot(p.x - x, p.y - y);
  if (t && !t.down && (t.state === 'rise' || t.state === 'live') && d(t.heart.x, t.heart.y) <= TRIAD_ENGAGE_R * CELL) {
    const hp = t.nodes.reduce((s, n) => s + (n.alive ? n.held : 0), 0) + t.heart.held;
    return { name: 'The Triad', frac: hp / (3 * TRIAD_NODE_HP + TRIAD_HEART_HP), rgb: TRIAD_RGB, ring: t.ring };
  }
  const a = game.anti; // S-107c1: the risen Antipode within BOSS_WAKE_R of its body, one bar by hp (`held`: a shut hit never shows)
  if (a && !a.down && (a.state === 'rise' || a.state === 'live') && d(a.x, a.y) <= BOSS_WAKE_R * CELL) return { name: 'The Antipode', frac: a.held / ANTI_HP, rgb: ANTI_RGB, ring: GYRE_RING };
  let best = null, bd = BOSS_WAKE_R * CELL;
  for (const B of game.bosses ? game.bosses.list : []) {
    const dist = d((B.x + 0.5) * CELL, (B.y + 0.5) * CELL);
    if (!B.down && dist <= bd) { best = B; bd = dist; }
  }
  if (!best) return null;
  const w = game.world, left = (x, y, hp) => w.get(x, y) === T.EMPTY ? 0 : hp * (1 - w.damageFrac(x, y));
  const hp = PLATES.reduce((s, [i, j]) => s + left(best.x + i, best.y + j, BOSS_PLATE_HP), 0) + left(best.x, best.y, BOSS_CORE_HP);
  return { name: 'The ' + best.name, frac: hp / (8 * BOSS_PLATE_HP + BOSS_CORE_HP), rgb: BOSS_RGB[best.ring], ring: best.ring };
}

const BOXES = ['#hud-card', '#minimap', '#mute-btn', '#menu-btn', '#log-btn', '#mode-btn', '#mode-name', '#scan-btn', '#beacon-btn', '#echo-btn', '#call-btn', '#matrix-btn', '#hint'];
const GAP = 8, MIN_W = 150, MAX_W = 300;
let el = null, shownKey = '', placedAt = -1e9, placedFor = ''; // Audit 334: the last place() (ms) and its W × H
export const PLACE_EVERY_MS = 250;

/** Left / top / width for a banner `h` tall on a W × H screen, clear of `boxes` and the aim zone (hudzone.cjs: the
 *  lower-right quarter right of a ±90 px strip, and a disc round the core): the first band from the top (y = 12, then
 *  under each box, ending above 60 % of the height) whose widest free span is ≥ MIN_W; else (the 320 × 568 phone) the first
 *  from the bottom. Centred on the screen when it fits there, else in that span. Null if there is no room at all. */
export function place(boxes, W, H, h) {
  const R = Math.min(W, H) * 0.15, all = [...boxes, { l: W / 2 + 90, t: H / 2, r: W, b: H }, { l: W / 2 - R, t: H / 2 - R, r: W / 2 + R, b: H / 2 + R }];
  const fit = top => {
    const cut = all.filter(b => b.t < top + h + GAP && b.b > top - GAP).map(b => [b.l - GAP, b.r + GAP]).sort((a, b) => a[0] - b[0]);
    let x = GAP, span = null;
    for (const [l, r] of [...cut, [W - GAP, W]]) { if (l - x >= MIN_W && (!span || l - x > span[1] - span[0])) span = [x, l]; x = Math.max(x, r); }
    if (!span) return null;
    const width = Math.min(MAX_W, span[1] - span[0]), mid = W / 2 - width / 2;
    return { left: Math.round(mid >= span[0] && mid + width <= span[1] ? mid : span[0] + (span[1] - span[0] - width) / 2), top: Math.round(top), width: Math.floor(width) };
  };
  for (const top of [12, ...boxes.map(b => b.b + GAP)].sort((a, b) => a - b)) { if (top + h > H * 0.6) break; const at = fit(top); if (at) return at; }
  for (const bot of [H - 12, ...boxes.map(b => b.t - GAP)].sort((a, b) => b - a)) { if (bot - h < H / 2) break; const at = fit(bot - h); if (at) return at; }
  return null;
}

/** Once a frame: shows / hides and fills #boss-bar; `hide` while paused, under the Matrix, the map or the ending. Returns
 *  the engaged boss either way (the music follows it). */
export function updateBossBar(game, hide) {
  const read = game ? bossRead(game) : null;
  el = el || document.getElementById('boss-bar');
  if (!el) return read;
  const on = !!read && !hide;
  if (!on) { if (shownKey) { el.classList.add('hidden'); document.body.classList.remove('boss-low', 'boss-left'); shownKey = ''; } return read; }
  const fresh = shownKey !== read.name;
  if (fresh) {
    el.querySelector('b').textContent = read.name; el.style.setProperty('--c', read.rgb);
    el.classList.remove('hidden'); shownKey = read.name;
  }
  el.querySelector('span').style.width = (Math.max(0, Math.min(1, read.frac)) * 100).toFixed(1) + '%';
  // Audit 334 (D-410): the 12 HUD boxes are measured on show, on a resize and every PLACE_EVERY_MS, not every frame
  const now = performance.now(), size = innerWidth + 'x' + innerHeight;
  if (!fresh && size === placedFor && now - placedAt < PLACE_EVERY_MS) return read;
  placedAt = now; placedFor = size;
  const boxes = BOXES.map(s => document.querySelector(s)).filter(e => e && e.getClientRects().length).map(e => { const b = e.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom }; })
    .filter(b => b.r > b.l && b.b > b.t);
  const at = place(boxes, innerWidth, innerHeight, el.offsetHeight || 34);
  el.classList.toggle('hidden', !at);
  // D-484: where the bar takes the toast's own place the toast steps aside (style.css): low on the smallest portrait phone, under the
  // bank card on a small landscape one (B-184)
  document.body.classList.toggle('boss-low', !!at && at.top > innerHeight / 2);
  document.body.classList.toggle('boss-left', !!at && at.left + at.width <= innerWidth / 2);
  if (at) document.body.style.setProperty('--boss-b', at.top + el.offsetHeight + 'px');
  if (at) document.body.style.setProperty('--boss-up', innerHeight - at.top + 'px'); // audit 414: from the bar's top to the screen's bottom
  if (at) { el.style.left = at.left + 'px'; el.style.top = at.top + 'px'; el.style.width = at.width + 'px'; }
  return read;
}
