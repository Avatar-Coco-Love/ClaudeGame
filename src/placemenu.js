// S-114b (D-476): hold B / ✦ to choose what to place. With two or more choices in hand (carried kinds, or one plus something
// to pick up here) a tap still places the next one, on release; held PLACE_HOLD_S it opens a ring of the carried kinds with
// the world held still. Keyboard: point with the mouse or a move key, let go of B to place. Touch and ✦: slide onto one and
// let go, or lift first and tap one. Letting go of B with nothing pointed at, Esc, or a tap outside closes it. One layer of
// back.js. The choice goes where the core is; if it can't, the toast says why and it stays the next to place.
import { PLACE_KINDS, PLACE_GLYPH, placeRefusal } from './craft.js';
import { eventCode } from './keys.js';
import { PLACE_NAME, placeToast, liftKind } from './placeui.js';
import { PLACE_HOLD_S, PLACE_RING_PX, PLACE_POINT_PX, PLACE_HINT_S } from './config-2.js';

const EDGE = PLACE_RING_PX + 40; // the ring's half size, kept on the screen
export const carried = g => PLACE_KINDS.filter(k => g.craft[k] > 0);
/** Item k of n sits at this angle: 2 lie left and right, else the first is on top, clockwise. */
export const itemAngle = (k, n) => (n === 2 ? Math.PI : -Math.PI / 2) + k * 2 * Math.PI / n;
/** The item nearest direction (dx, dy), or -1 inside the dead zone. */
export function pointed(dx, dy, n) {
  if (Math.hypot(dx, dy) < PLACE_POINT_PX || !n) return -1;
  let best = -1, most = -2;
  for (let k = 0; k < n; k++) { const a = itemAngle(k, n), c = (Math.cos(a) * dx + Math.sin(a) * dy) / Math.hypot(dx, dy); if (c > most + 1e-9) { most = c; best = k; } }
  return best;
}

export function setupPlaceMenu({ $, back, input, game, live, settings, saveSettings, choose }) {
  const el = $('place-menu'), ring = $('place-ring'), mid = $('place-mid'), btn = $('beacon-btn');
  let open = false, timer = 0, by = null, kinds = [], items = [], sel = -1, from = null, swallow = false, hintLeft = PLACE_HINT_S;
  const dirs = new Set(); // the move keys held while it is open
  const several = () => { const g = game(); return !!g && carried(g).length + (liftKind(g) ? 1 : 0) > 1 && carried(g).length > 0; };
  const disarm = () => { clearTimeout(timer); timer = 0; };
  function select(k) {
    sel = k; items.forEach((b, i) => b.classList.toggle('on', i === k));
    const why = k >= 0 && placeRefusal(game(), kinds[k]);
    mid.textContent = k < 0 ? (by === 'key' ? 'Point, then let go' : 'Slide or tap') : why ? placeToast(kinds[k], why) : `Place ${PLACE_NAME[kinds[k]]}`;
  }
  function hide() { disarm(); by = null; if (!open) return; open = false; el.classList.add('hidden'); back.closed('placemenu'); }
  function pick(k) { const kind = kinds[k]; hide(); if (kind) choose(kind); }
  function show(x, y) {
    disarm();
    if (!live() || !several()) { by = null; return; }
    open = true; kinds = carried(game()); from = { x, y }; dirs.clear(); // B-180: a key held as the page lost focus sends no key up
    const cx = Math.max(EDGE, Math.min(innerWidth - EDGE, x)), cy = Math.max(EDGE, Math.min(innerHeight - EDGE, y));
    ring.style.left = cx + 'px'; ring.style.top = cy + 'px';
    items = kinds.map((k, i) => {
      const b = document.createElement('button'), a = itemAngle(i, kinds.length);
      b.dataset.kind = k; b.style.left = Math.cos(a) * PLACE_RING_PX + 'px'; b.style.top = Math.sin(a) * PLACE_RING_PX + 'px';
      b.innerHTML = `<span>${PLACE_GLYPH[k]}</span><small>${PLACE_NAME[k]}</small><i>${game().craft[k]}</i>`;
      b.classList.toggle('off', !!placeRefusal(game(), k)); b.setAttribute('aria-label', `Place a ${PLACE_NAME[k]}, ${game().craft[k]} carried`);
      b.addEventListener('click', () => pick(i));
      return b;
    });
    ring.replaceChildren(mid, ...items); el.classList.remove('hidden'); back.opened('placemenu', hide); select(-1);
    if (!settings.placeTaught) { settings.placeTaught = true; saveSettings(settings); }
  }
  const under = (x, y) => items.findIndex(b => { const r = b.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; });
  const moved = e => Math.hypot(e.clientX - from.x, e.clientY - from.y) >= PLACE_POINT_PX;

  // B: input.js asks on the key's way down; true = this module answers on the way up.
  input.onPlace = () => {
    if (open || !live() || !several()) return false;
    by = 'key';
    timer = setTimeout(() => { const m = input.mouse, p = m.active ? m : { x: innerWidth / 2, y: innerHeight / 2 }; show(p.x, p.y); }, PLACE_HOLD_S * 1000);
    return true;
  };
  addEventListener('keyup', e => {
    if (by !== 'key' || eventCode(e) !== input.bindings.place) return;
    if (!open) { const tap = !!timer; hide(); if (tap) input.pressed.add('place'); } else if (sel >= 0) pick(sel); else hide();
  });
  addEventListener('keydown', e => { // open: the move keys point, and no other key reaches the game (Esc is back.js's)
    if (!open || e.key === 'Escape') return;
    e.preventDefault(); e.stopImmediatePropagation();
    const code = eventCode(e), d = ['left', 'right', 'up', 'down'].find(a => input.bindings[a] === code || 'arrow' + a === code.toLowerCase());
    if (!d || e.repeat) return;
    dirs.add(d);
    const n = pointed(((dirs.has('right') ? 1 : 0) - (dirs.has('left') ? 1 : 0)) * 99, ((dirs.has('down') ? 1 : 0) - (dirs.has('up') ? 1 : 0)) * 99, kinds.length);
    if (n >= 0) select(n);
  }, true);
  addEventListener('keyup', e => { const c = eventCode(e).toLowerCase(); for (const d of dirs) if ((input.bindings[d] || '').toLowerCase() === c || 'arrow' + d === c) dirs.delete(d); });
  addEventListener('mousemove', e => { if (open && by === 'key' && moved(e)) { const u = under(e.clientX, e.clientY); select(u >= 0 ? u : pointed(e.clientX - from.x, e.clientY - from.y, kinds.length)); } });
  addEventListener('blur', hide);
  document.addEventListener('visibilitychange', () => { if (document.hidden) hide(); });

  // ✦: held with a finger (or the mouse) the ring opens left of the button, clear of the finger.
  btn.addEventListener('pointerdown', e => {
    swallow = false;
    if (e.button || open || !live() || !several()) return;
    by = 'touch'; try { btn.setPointerCapture(e.pointerId); } catch { /* a synthetic pointer */ }
    const at = { x: e.clientX, y: e.clientY };
    timer = setTimeout(() => { const r = btn.getBoundingClientRect(); swallow = true; show(r.left - EDGE, r.top + r.height / 2); if (open) from = at; else swallow = false; }, PLACE_HOLD_S * 1000);
  });
  btn.addEventListener('pointermove', e => { if (open && by === 'touch') select(moved(e) ? under(e.clientX, e.clientY) : -1); });
  btn.addEventListener('pointerup', e => {
    if (open) { if (by === 'touch' && sel >= 0) pick(sel); return; }
    disarm(); by = null;
    if (e.pointerType !== 'touch' || swallow || document.elementFromPoint(e.clientX, e.clientY)?.closest('button') !== btn) return;
    input.pressed.add('place'); swallow = true; // B-182: a tap right after a slide sends no click (the browser takes it as stopping a fling), so the lift counts
  });
  btn.addEventListener('pointercancel', hide);
  btn.addEventListener('contextmenu', e => e.preventDefault());
  btn.addEventListener('click', () => { if (swallow) { swallow = false; return; } input.pressed.add('place'); });
  el.addEventListener('pointerdown', e => { if (e.target === el || e.target === ring) hide(); });

  return {
    get open() { return open; },
    hide,
    /** Once a played frame: "hold B to choose" shows with 2+ kinds carried until the ring was opened once, PLACE_HINT_S at most. */
    tick(dt) { if (this.hintOn()) { hintLeft -= dt; if (hintLeft <= 0) { settings.placeTaught = true; saveSettings(settings); } } },
    hintOn: () => !settings.placeTaught && carried(game()).length > 1,
  };
}
