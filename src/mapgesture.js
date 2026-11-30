// S-82 (owner, session 207; D-254): zoom and pan on the map view. The window is {x, y, cells}: its centre in world px and
// its side in cells, from the minimap's own (MINIMAP_WINDOW_CELLS, clamped to the world) down to MAP_MIN_CELLS, and it
// never leaves the world. Touch: one finger pans, two pinch about their midpoint (continuous). Desktop: a drag pans, each
// wheel notch zooms × 2 / ÷ 2 about the cursor (smaller deltas in proportion, B-131). A tap (one finger, ≤ MAP_TAP_MS, ≤ MAP_TAP_PX, no pinch) or a still
// click still closes the map; a drag or a pinch never does. ⌖ (top-right of the map, ≥ 44 px) shows only when zoomed or
// panned and puts the view back; its tap never closes the map. Every open starts from today's view; nothing is saved.
import { CELL, MINIMAP_WINDOW_CELLS, MAP_MIN_CELLS, MAP_TAP_MS, MAP_TAP_PX } from './config.js';

export class MapGesture {
  constructor(mv) {
    this.mv = mv; this.v = null; this.ptrs = new Map(); this.g = null; this.anchor = null; this.noClose = false;
    const b = this.btn = document.createElement('button');
    b.type = 'button'; b.className = 'mapreset hidden'; b.textContent = '⌖'; b.title = 'Re-centre the map'; b.setAttribute('aria-label', b.title);
    // B-130: Chromium sends no click for a tap on ⌖ after a drag that began on it, so ⌖ answers its own still pointerup
    // (click stays for the keyboard). The map never hears ⌖'s pointers or click.
    b.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); this.press = { id: e.pointerId, x: e.clientX, y: e.clientY }; });
    b.addEventListener('pointerup', e => {
      e.stopPropagation();
      const p = this.press; this.press = null;
      if (p && p.id === e.pointerId && Math.hypot(e.clientX - p.x, e.clientY - p.y) <= MAP_TAP_PX) this.reset();
    });
    b.addEventListener('click', e => { e.stopPropagation(); this.reset(); });
    mv.root.append(b);
    const root = mv.root;
    root.addEventListener('pointerdown', e => this.down(e));
    root.addEventListener('pointermove', e => this.move(e));
    root.addEventListener('pointerup', e => this.up(e));
    root.addEventListener('pointercancel', e => this.up(e, true));
    root.addEventListener('wheel', e => this.wheel(e), { passive: false });
  }
  get world() { return this.mv.renderer.game.world; }
  /** The largest window: the minimap's, clamped to the world. */
  maxCells() { const w = this.world; return Math.min(MINIMAP_WINDOW_CELLS, w.w, w.h); }
  /** Today's view: centred on the core, the minimap's window. */
  home() { const p = this.mv.renderer.game.player; return this.clamp({ x: p.x, y: p.y, cells: this.maxCells() }); }
  clamp(v) {
    const w = this.world, cells = Math.max(Math.min(MAP_MIN_CELLS, this.maxCells()), Math.min(this.maxCells(), v.cells)), half = cells * CELL / 2;
    const c = (u, hi) => Math.max(half, Math.min(hi * CELL - half, u));
    return { x: c(v.x, w.w), y: c(v.y, w.h), cells };
  }
  view() { return this.v || this.home(); }
  /** Zoomed in or panned off today's view (by more than half a cell). */
  zoomed(v = this.view()) { const h = this.home(); return v.cells < h.cells - 0.01 || Math.hypot(v.x - h.x, v.y - h.y) > CELL / 2; }
  reset() { this.v = null; this.ptrs.clear(); this.g = null; this.anchor = null; }
  /** S-82: the window in cells, for tests: centre and side. */
  window() { const v = this.view(); return { cx: v.x / CELL, cy: v.y / CELL, cells: v.cells }; }
  showReset(on) {
    this.btn.classList.toggle('hidden', !on);
    if (!on) return;
    const m = this.mv.canvas.getBoundingClientRect();
    this.btn.style.cssText = `position:absolute;left:${m.right - 52}px;top:${m.top + 8}px`;
  }
  /** World px under the screen point (sx, sy) in view v (the map is drawn 1:1 in CSS px). */
  at(sx, sy, v) {
    const m = this.mv.canvas.getBoundingClientRect(), win = v.cells * CELL, k = win / (m.width || 1);
    return { x: v.x - win / 2 + (sx - m.left) * k, y: v.y - win / 2 + (sy - m.top) * k };
  }
  /** The view of `cells` that puts world point p under screen point (sx, sy). */
  place(p, sx, sy, cells) {
    const m = this.mv.canvas.getBoundingClientRect(), c = this.clamp({ x: 0, y: 0, cells }).cells, win = c * CELL, k = win / (m.width || 1);
    this.v = this.clamp({ x: p.x - (sx - m.left) * k + win / 2, y: p.y - (sy - m.top) * k + win / 2, cells: c });
  }
  mid() { const ps = [...this.ptrs.values()], n = ps.length; return { x: ps.reduce((a, p) => a + p.x, 0) / n, y: ps.reduce((a, p) => a + p.y, 0) / n }; }
  spread() { const [a, b] = this.ptrs.values(); return b ? Math.hypot(a.x - b.x, a.y - b.y) : 0; }
  /** A finger came or went: the world point under the fingers' midpoint stays under it from here. */
  rebase() {
    if (!this.ptrs.size) { this.anchor = null; return; }
    const v = this.view(), m = this.mid();
    this.anchor = { p: this.at(m.x, m.y, v), cells: v.cells, d: this.spread() };
  }
  down(e) {
    if (!this.mv.open || e.button > 0) return;
    e.preventDefault();
    try { this.mv.root.setPointerCapture(e.pointerId); } catch {}
    if (!this.ptrs.size) { this.g = { t: performance.now(), x: e.clientX, y: e.clientY, moved: false, pinch: false, touch: e.pointerType !== 'mouse' }; this.noClose = false; }
    this.ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (this.ptrs.size > 1) this.g.pinch = true;
    this.rebase();
  }
  move(e) {
    const p = this.ptrs.get(e.pointerId);
    if (!p || !this.g) return;
    p.x = e.clientX; p.y = e.clientY;
    if (Math.hypot(e.clientX - this.g.x, e.clientY - this.g.y) > MAP_TAP_PX) this.g.moved = true;
    if (!this.g.moved && !this.g.pinch) return; // still a tap: the window holds
    const a = this.anchor, m = this.mid(), d = this.spread();
    if (!a) return;
    this.place(a.p, m.x, m.y, a.d > 0 && d > 0 ? a.cells * a.d / d : a.cells);
  }
  up(e, cancel = false) {
    if (!this.ptrs.delete(e.pointerId) || !this.g) return;
    if (this.ptrs.size) { this.rebase(); return; }
    const g = this.g; this.g = null; this.anchor = null;
    this.noClose = cancel || g.moved || g.pinch || (g.touch && performance.now() - g.t > MAP_TAP_MS);
  }
  /** The click a drag or pinch leaves behind does not close the map (one click eaten per gesture). */
  eatClick() { const n = this.noClose; this.noClose = false; return n; }
  wheel(e) {
    if (!this.mv.open || !e.deltaY) return;
    e.preventDefault();
    // B-131: zoom by how far the wheel turned, not per event: a notch (100 px, or 3 lines) is × 2 / ÷ 2, and a trackpad's
    // stream of small deltas zooms smoothly instead of a whole step per event. One event moves at most one step.
    const v = this.view(), px = e.deltaY * (e.deltaMode === 1 ? 100 / 3 : e.deltaMode === 2 ? 800 : 1);
    const k = 2 ** Math.max(-1, Math.min(1, px / 100));
    this.place(this.at(e.clientX, e.clientY, v), e.clientX, e.clientY, v.cells * k);
  }
}
