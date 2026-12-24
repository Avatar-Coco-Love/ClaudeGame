// S-114b (D-476): the name of what the beam hits, over the cell, and what it is for. Players asked what they were hitting. The
// first LABEL_FULL times a kind is hit in a session its use is said too; after that the name alone. Plain rock is named only
// those first times, or every dug tunnel would flicker with it. A kind must hold the beam LABEL_IN_S first, and the label
// stays LABEL_OUT_S after. It reads `beam.target` (Pulse: the first cell on the aim) and changes nothing in the game.
import { T, CELL, RESOURCE, PULSE_RANGE } from './config.js';
import { LABEL_IN_S, LABEL_OUT_S, LABEL_FULL } from './config-2.js';

const R = k => `${RESOURCE[k].glyph} `;
/** Cell type → [name, what it is for]. Every type but EMPTY has one (tests/placemenu.cjs). */
export const BEAM_LABEL = {
  [T.ROCK]: ['Rock', 'nothing inside: dig through'],
  [T.DENSE]: ['Dense rock', 'just harder: nothing inside'],
  [T.CRYSTAL]: ['Shard crystal', R('shard') + 'for most upgrades'],
  [T.PRISM]: ['Prism crystal', R('prism') + 'for higher upgrades and crafting'],
  [T.LUMEN]: ['Lumen', R('lumen') + 'for Research'],
  [T.TIDE]: ['Tide', R('tide') + 'for the outer upgrades'],
  [T.CALX]: ['Calx', R('calx') + 'for the outer upgrades'],
  [T.BEDROCK]: ['Bedrock', "the world's edge: never breaks"],
  [T.VAULT]: ['Vault wall', 'tough: a cache sits inside'],
  [T.CACHE]: ['Vault cache', `break it for ${R('shard')}and ${R('prism').trim()}`],
  [T.SPIRE_SHELL]: ['Spire shell', 'dig in, then bring it ' + RESOURCE.prism.glyph],
  [T.SPIRE]: ['Spire core', 'never breaks: stand by it'],
  [T.FACET]: ['Spire facet', 'lights as the Spire is relit'],
  [T.BOSS_CORE]: ['Boss core', 'breaks once its plates are gone'],
  [T.BOSS_PLATE]: ['Boss plate', 'break it to open the core'],
  [T.WOVEN]: ['Woven rock', 'yours: one touch breaks it'],
  [T.CHORD]: ['Chord', 'break every cell of it quickly'],
  [T.TEMPER]: ['Temper', 'cuts only while your beam is hot'],
  [T.KNOT]: ['Knot', "don't cut it: dig a ring round it"],
  [T.SEAM]: ['Seam', 'cut it from a bright end, in order'],
};

/** The cell the beam is on: { x, y, type } or null. */
export function beamCell(g) {
  const w = g.world, t = g.beam.target;
  if (g.beam.on && t && !g.beam.midEnemy) return { x: t.x, y: t.y, type: w.get(t.x, t.y) };
  if (g.beam.charge > 0) { const p = g.player, h = w.raycast(p.x, p.y, Math.cos(p.angle), Math.sin(p.angle), g.beamRange() * PULSE_RANGE + 12); return h && { x: h.x, y: h.y, type: w.get(h.x, h.y) }; }
  return null;
}

/** The label's memory, no DOM: step(dt, cell) → { name, use, x, y } to show, or null. */
export function labelState() {
  const times = {}; let want = 0, held = 0, now = null, off = 0;
  return {
    times,
    step(dt, c) {
      const type = c && c.type !== T.EMPTY && BEAM_LABEL[c.type] ? c.type : 0;
      if (type) { held = type === want ? held + dt : 0; want = type; }
      if (type && now && now.type === type) { now.x = c.x; now.y = c.y; off = 0; return now; }
      if (type && held >= LABEL_IN_S) {
        const n = times[type] = (times[type] || 0) + 1, full = n <= LABEL_FULL;
        if (type === T.ROCK && !full) { now = null; return null; }
        now = { type, name: BEAM_LABEL[type][0], use: full ? BEAM_LABEL[type][1] : '', x: c.x, y: c.y }; off = 0;
        return now;
      }
      if (now && (off += dt) > LABEL_OUT_S) now = null;
      if (!type && off > LABEL_OUT_S) { want = 0; held = 0; }
      return now;
    },
    clear() { now = null; want = 0; held = 0; off = 0; },
  };
}

export function setupBeamLabel(el, renderer) {
  const st = labelState(), name = el.querySelector('b'), use = el.querySelector('small');
  let shown = '', w = 0, h = 0, of = null;
  return {
    state: st,
    /** After the frame is drawn: `on` false (a sheet, the title, the ending) hides it. */
    update(g, dt, on) {
      if (of !== g) { of = g; st.clear(); }
      if (!on) st.clear();
      const n = on ? st.step(dt, beamCell(g)) : null, key = n ? n.name + '|' + n.use : '';
      if (key !== shown) {
        shown = key; el.classList.toggle('hidden', !n);
        if (n) { name.textContent = n.name; use.textContent = n.use; w = el.offsetWidth; h = el.offsetHeight; }
      }
      if (!n) return;
      // Over the cell; under it when the core is above the cell, so the label never covers the core or the beam.
      const p = renderer.worldToScreen((n.x + 0.5) * CELL, (n.y + 0.5) * CELL), s = CELL * renderer.zoom, below = g.player.y < (n.y - 0.5) * CELL;
      const x = Math.max(8, Math.min(innerWidth - w - 8, p.x - w / 2)), y = Math.max(8, Math.min(innerHeight - h - 8, below ? p.y + s : p.y - s - h));
      el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
    },
  };
}
