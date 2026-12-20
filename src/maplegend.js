// S-76 map legend: beside the big map (D-191), the kinds of mark drawn on it this open, each as its own glyph in its
// colour + one word, in a fixed order. Only kinds present show (a full legend would list things not met yet). The kinds
// come from drawMinimap's `kinds` Map (kind → colours drawn), so there is no second scan of the world.
import { BEACON_RGB, RELAY_RGB, HEATSINK_RGB, WARD_RGB, DECOY_RGB, RIFT_RGB, UNDERTOW_RGB, VENT_RGB, SPIRE_MARK_COLOR, ANOMALY_KINDS, BOSS_RGB, FEINT_RGB, GEL_RGB, T, MATERIAL, CHORD_EDGE, SEEP_HUE } from './config.js';
import { seepDot } from './seepview.js';
import { bolideMark } from './bolideview.js';
import { temperMark } from './temperview.js';
import { knotMapMark } from './knotview.js';
import { seamMapMark } from './seamview.js';
import { triad } from './chord.js';
import { triadMark } from './triadview.js';
import { antiMark } from './antiview.js';
import { orePing, PING_KIND } from './oreping.js';
import { bandWord, BAND } from './spirehint.js';

const rgb = s => `rgb(${s})`;
const poly = (m, x, y, r, n, a0) => { m.beginPath(); for (let k = 0; k < n; k++) { const t = a0 + k * Math.PI * 2 / n; m[k ? 'lineTo' : 'moveTo'](x + Math.cos(t) * r, y + Math.sin(t) * r); } m.closePath(); };
const disc = (m, x, y, r) => { m.beginPath(); m.arc(x, y, r, 0, Math.PI * 2); };
// Each draws one mark centred on (x, y) at the map's size (the glyph canvas scales it up); `c` = the colour to draw in.
const GLYPH = {
  nexus: (m, x, y) => { m.fillStyle = '#ffffff'; disc(m, x, y, 3); m.fill(); },
  ping: (m, x, y, c) => { if (PING_KIND[c]) orePing(m, x, y, PING_KIND[c], c, 0.5); else { m.fillStyle = c; m.fillRect(x - 2, y - 2, 4, 4); } }, // S-106b2: an ore's glyph
  current: (m, x, y) => { m.strokeStyle = rgb(UNDERTOW_RGB); m.lineWidth = 1.5; m.lineCap = m.lineJoin = 'round';
    m.beginPath(); m.moveTo(x - 4, y); m.lineTo(x + 4, y); m.moveTo(x + 1.5, y - 2.5); m.lineTo(x + 4, y); m.lineTo(x + 1.5, y + 2.5); m.stroke(); },
  vent: (m, x, y) => { m.fillStyle = rgb(VENT_RGB); m.fillRect(x - 1.75, y - 1.75, 3.5, 3.5); },
  beacon: (m, x, y) => { m.fillStyle = rgb(BEACON_RGB); disc(m, x, y, 2); m.fill(); },
  relay: (m, x, y) => { m.strokeStyle = rgb(RELAY_RGB); m.lineWidth = 1.5; disc(m, x, y, 3.5); m.stroke(); },
  sink: (m, x, y) => { m.fillStyle = rgb(HEATSINK_RGB); poly(m, x, y, 3, 5, -Math.PI / 2); m.fill(); },
  ward: (m, x, y) => { m.strokeStyle = m.fillStyle = rgb(WARD_RGB); m.lineWidth = 1; disc(m, x, y, 3); m.stroke(); m.fillRect(x - 0.75, y - 0.75, 1.5, 1.5); },
  decoy: (m, x, y) => { m.strokeStyle = rgb(DECOY_RGB); m.lineWidth = 1.25; m.beginPath(); m.moveTo(x, y - 3); m.lineTo(x + 3, y); m.lineTo(x, y + 3); m.lineTo(x - 3, y); m.closePath(); m.stroke(); },
  geode: (m, x, y, c) => { m.fillStyle = c || '#2ef2ff'; poly(m, x, y, 3, 6, Math.PI / 6); m.fill(); }, // S-88b: filled (the Spire's is outlined)
  anomaly: (m, x, y, c) => { m.fillStyle = c; disc(m, x, y, 2.25); m.fill(); },
  rift: (m, x, y) => { m.fillStyle = rgb(RIFT_RGB); disc(m, x, y, 3); m.fill(); },
  lair: (m, x, y, c) => { m.strokeStyle = c; m.lineWidth = 1.25; poly(m, x, y, 4, 8, Math.PI / 8); m.stroke(); },
  feint: (m, x, y) => { m.fillStyle = rgb(FEINT_RGB); m.beginPath(); m.moveTo(x, y - 3); m.lineTo(x + 3, y); m.lineTo(x, y + 3); m.lineTo(x - 3, y); m.closePath(); m.fill(); },
  gel: (m, x, y) => { m.fillStyle = `rgba(${GEL_RGB}, 0.5)`; m.strokeStyle = rgb(GEL_RGB); m.lineWidth = 1; disc(m, x, y, 3.5); m.fill(); m.stroke(); },
  chord: (m, x, y) => { m.fillStyle = CHORD_EDGE; triad(m, x, y); }, // S-89b
  seep: (m, x, y) => { m.fillStyle = SEEP_HUE; m.globalAlpha = 0.5; m.fillRect(x - 4, y - 4, 8, 8); m.globalAlpha = 1; seepDot(m, x, y); }, // S-91b: pale flood + spring dot
  bolide: (m, x, y) => bolideMark(m, x, y), // S-92b: outlined hexagon + centre dot
  temper: (m, x, y) => temperMark(m, x, y), // S-94d: ember cross-hatched square
  knot: (m, x, y) => knotMapMark(m, x, y), // S-99b3b: the ivory interlaced loop, as on the map
  seam: (m, x, y) => seamMapMark(m, x, y), // S-102b: a bent copper line with a bright end cap
  triad: (m, x, y) => triadMark(m, x, y), // S-103c2: the Heart's hexagon and its three Nodes
  anti: (m, x, y) => antiMark(m, x, y), // S-107c2: the Antipode's gold rhombus
  edge: (m, x, y) => { m.strokeStyle = 'rgba(255,255,255,0.6)'; m.lineWidth = 1; m.setLineDash([2.5, 2]); m.beginPath(); m.moveTo(x - 4.5, y); m.lineTo(x + 4.5, y); m.stroke(); m.setLineDash([]); }, // S-93b: the old edge, a short dash
  spire: (m, x, y, c) => { m.strokeStyle = SPIRE_MARK_COLOR; m.lineWidth = 1.25; poly(m, x, y, c === BAND ? 2.2 : 3.5, 6, Math.PI / 6); m.stroke();
    if (c !== BAND) return; // S-112b (D-467): the band, a dashed ring about a small hexagon, in one glyph
    m.globalAlpha = 0.7; m.lineWidth = 0.8; m.setLineDash([1.4, 1.1]); disc(m, x, y, 4.2); m.stroke(); m.setLineDash([]); m.globalAlpha = 1; },
};
/** The legend's kinds, in order, with their one word. */
export const LEGEND = [['nexus', 'Nexus'], ['ping', 'Ping'], ['current', 'Current'], ['vent', 'Vent'], ['beacon', 'Beacon'],
  ['relay', 'Relay'], ['sink', 'Heat Sink'], ['ward', 'Ward'], ['decoy', 'Decoy'], ['geode', 'Geode'], ['anomaly', 'Anomaly'], ['rift', 'Rift'], ['lair', 'Lair'], ['spire', 'Spire'], ['feint', 'Feint'], ['gel', 'Gel'], ['chord', 'Chord'], ['seep', 'Seep'], ['bolide', 'Bolide'], ['temper', 'Temper'], ['knot', 'Knot'], ['seam', 'Seam'], ['triad', 'Triad'], ['anti', 'Antipode'], ['edge', 'Old edge']];
const GLYPH_PX = 14, GLYPH_SCALE = 1.6, MAX_DOTS = 4, STEP = { lair: 15 }; // px between side-by-side colours (an octagon is wide)

/** Every kind with sample colours: what the legend shows in a world that has them all (tests). */
export function allKinds() {
  const k = new Map(LEGEND.map(([id]) => [id, new Set()]));
  ['#2ef2ff', '#ff4fd8', '#ffffff'].forEach(c => k.get('ping').add(c));
  Object.values(ANOMALY_KINDS).forEach(a => k.get('anomaly').add(rgb(a.rgb)));
  Object.values(BOSS_RGB).forEach(c => k.get('lair').add(rgb(c)));
  [T.CRYSTAL, T.PRISM].forEach(t => k.get('geode').add(MATERIAL[t].edge));
  [SPIRE_MARK_COLOR, BAND].forEach(c => k.get('spire').add(c)); // S-112b: a seen Spire and the band, one row
  return k;
}

/** One legend mark as a 14 px canvas (S-100b: the chooser's leaning glyphs too). */
export function glyph(id, cols) {
  const list = cols && cols.size ? [...cols].slice(0, MAX_DOTS) : [null], n = list.length, dpr = Math.min(2, devicePixelRatio || 1);
  const c = document.createElement('canvas'), step = STEP[id] || 10, w = GLYPH_PX + (n - 1) * step;
  c.width = Math.round(w * dpr); c.height = Math.round(GLYPH_PX * dpr);
  c.style.width = w + 'px'; c.style.height = GLYPH_PX + 'px';
  const m = c.getContext('2d');
  list.forEach((col, i) => { m.setTransform(dpr * GLYPH_SCALE, 0, 0, dpr * GLYPH_SCALE, (GLYPH_PX / 2 + i * step) * dpr, GLYPH_PX / 2 * dpr); GLYPH[id](m, 0, 0, col); });
  return c;
}

/** Fills `el` with one entry per kind present in `kinds`, in LEGEND order; S-100b: `head` (a leaning's line) first. */
export function fillLegend(el, kinds, head = null) {
  el.textContent = '';
  if (head) el.append(head);
  for (const [id, word] of LEGEND) {
    if (!kinds.has(id)) continue;
    const e = document.createElement('span');
    e.className = 'lg'; e.dataset.kind = id;
    const band = id === 'spire' && kinds.get(id).has(BAND); // D-467: the band shares the Spire row, one glyph
    e.append(glyph(id, band ? new Set([BAND]) : kinds.get(id)), band ? bandWord() : word);
    el.append(e);
  }
}
