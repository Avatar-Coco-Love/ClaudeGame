// S-116b the Nexus asks, what the player sees (rule and pay: ask.js): the pick, the Nexus tab's line with "Another", the hint slot's
// line for ASK_SAY_S of showing after a new ask, and a ring about the site's mark on both maps. "Seen" is each mark's own test, so an
// asked site always has a mark. Text via textContent only.
import { CELL, T, RESOURCE } from './config.js';
import { ASKS, askable, askAt, askPay, makeAsk } from './ask.js';
import { LOG } from './log.js';
import { bolideSeen } from './bolideview.js';
import { knotSeen } from './knotview.js';
import { temperSeen } from './temperview.js';
import { seepSeen } from './seepview.js';

const ROW = new Map(LOG.map(r => [r.id, r]));
const DO = { chord: 'resolve a Chord', seep: 'open a Seep', bolide: 'tow a Bolide home', knot: 'free a Knot', seam: 'cut a Seam clean', vault: 'open a Vault', temper: 'break a Temper vein', work: 'wake an old work' };
const cells = (g, s) => s.cells.some(c => g.world.explored[c]);
/** A vault's mark is its own white cells on the map: one of them seen and still standing. */
const vaultSeen = ({ world: w }, s) => { for (let y = s.y - 3; y <= s.y + 3; y++) for (let x = s.x - 3; x <= s.x + 3; x++) if (w.explored[y * w.w + x] && [T.VAULT, T.CACHE].includes(w.get(x, y))) return true; return false; };
const SEEN = { chord: cells, seam: cells, work: cells, seep: (g, s) => seepSeen(g.world, s), knot: (g, s) => knotSeen(g.world, s), temper: (g, s) => temperSeen(g.world, s),
  bolide: (g, s) => bolideSeen(g.world, s, g.bolides.sites[g.bolides.latched] === s), vault: vaultSeen };
const far = (g, s) => { const p = askAt(s); return Math.hypot(p.x - g.nexus.x, p.y - g.nexus.y) / CELL; };

/** Everything that can be asked for, in the order "Another" steps through: kinds the Log has not done, then the nearest to the Nexus. */
export function askList(g, log = null) {
  if (g.tutorial || g.demo) return [];
  const out = [];
  for (const fam of Object.keys(ASKS)) ASKS[fam].list(g).forEach((_, i) => { const s = askable(g, fam, i); if (s && SEEN[fam](g, s)) out.push({ fam, i, d: far(g, s), old: log && log.done[fam] ? 1 : 0 }); });
  return out.sort((a, b) => a.old - b.old || a.d - b.d);
}

/** The Nexus tab opened: keeps a standing ask, else picks the first of the list. `another`: the one after it, round again at the end. */
export function askNext(g, log = null, another = false) {
  if (g.ask && !another) return g.ask;
  const L = askList(g, log), at = g.ask ? L.findIndex(e => e.fam === g.ask.fam && e.i === g.ask.i) : -1, e = L[(at + 1) % (L.length || 1)];
  if (e && !(g.ask && e.fam === g.ask.fam && e.i === g.ask.i)) g.ask = makeAsk(e.fam, e.i);
  return g.ask;
}

const WINDS = ['E', 'SE', 'S', 'SW', 'W', 'NW', 'N', 'NE'];
/** "41 cells NE", from the Nexus. */
function where(g, s) {
  const p = askAt(s), k = Math.round(Math.atan2(p.y - g.nexus.y, p.x - g.nexus.x) / (Math.PI / 4));
  return `${Math.round(far(g, s))} cells ${WINDS[(k + 8) % 8]}`;
}

/** The Nexus tab's top line, or null when nothing seen is left to ask for. `changed`: the sheet is to be drawn again. */
export function askRow(g, log, changed) {
  const a = askNext(g, log), s = a && askable(g, a.fam, a.i); if (!s) return null;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; e.textContent = text; return e; };
  const box = el('div', 'ask', ''), line = el('div', 'ask-line', ''), glyph = el('span', '', ROW.get(a.fam).glyph); box.id = 'ask'; glyph.style.color = ROW.get(a.fam).hue;
  line.append(el('b', '', 'The Nexus asks:'), ' ', glyph, ` ${DO[a.fam]}, ${where(g, s)}. Pays ${askPay(g, s)} ${RESOURCE.prism.glyph} more.`);
  box.append(line);
  if (askList(g, log).length > 1) {
    const b = el('button', '', 'Another'); b.type = 'button'; b.setAttribute('aria-label', 'Ask for another site'); box.append(b);
    b.addEventListener('click', () => { askNext(g, log, true); changed(); document.querySelector('#ask button')?.focus(); });
  }
  return box;
}

/** The hint slot's line, while a new ask still has seconds to say. */
export function askHint(g) {
  const a = g.ask, s = a && a.say > 0 ? askable(g, a.fam, a.i) : null;
  return s ? `The Nexus asks: ${ROW.get(a.fam).glyph} ${ROW.get(a.fam).name}, ${where(g, s)}` : '';
}
/** Its clock runs only while the slot shows it: a more urgent hint goes first and costs it no time. */
export function askTick(g, dt, slot) { if (g.ask && g.ask.say > 0 && !slot.classList.contains('hidden') && slot.textContent === askHint(g)) g.ask.say -= dt; }

/** Both maps, over the marks: a white ring (the Nexus's own colour there) on a dark one. */
export function drawAskMark(m, g, sc) {
  const s = g.ask && askable(g, g.ask.fam, g.ask.i); if (!s) return;
  const p = askAt(s); m.save();
  for (const [w, c] of [[3.5, '#03040c'], [1.5, '#ffffff']]) { m.lineWidth = w; m.strokeStyle = c; m.beginPath(); m.arc(p.x * sc, p.y * sc, 8, 0, Math.PI * 2); m.stroke(); }
  m.restore();
}
