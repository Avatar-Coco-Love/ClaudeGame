// D-483 (supersedes D-476's label): nothing is written where the player mines. Dense rock shows itself: its hatch lights up line
// by line as it gives (render.js drawCrackAt). What a kind of cell is for is said once ever, for BEAM_NOTE_S, in the hint slot
// at the bottom edge. It reads `beam.target` (Pulse: the first cell on the aim) and changes nothing in the game.
import { T, RESOURCE, PULSE_RANGE } from './config.js';
import { BEAM_NOTE_IN_S, BEAM_NOTE_S, BEAM_NOTE_READ_S } from './config-2.js';

const R = k => `${RESOURCE[k].glyph} `;
/** Cell type → its one note; null = no words: rock is the plain case, a Knot, Temper and a facet have their own hints (main.js hint).
 *  Every type but EMPTY has an entry (tests/beamnote.cjs). */
export const BEAM_NOTE = {
  [T.ROCK]: null, [T.KNOT]: null, [T.TEMPER]: null, [T.FACET]: null,
  [T.DENSE]: 'Hatched rock is dense: slower to dig, nothing inside',
  [T.CRYSTAL]: `Shard crystal: ${R('shard')}for most upgrades`,
  [T.PRISM]: `Prism crystal: ${R('prism')}for higher upgrades, crafting`,
  [T.LUMEN]: `Lumen: ${R('lumen')}for Research`,
  [T.TIDE]: `Tide: ${R('tide')}for the outer upgrades`,
  [T.CALX]: `Calx: ${R('calx')}for the outer upgrades`,
  [T.BEDROCK]: "Bedrock: the world's edge, never breaks",
  [T.VAULT]: 'Vault wall: tough, a cache sits inside',
  [T.CACHE]: `Vault cache: break it for ${R('shard')}and ${R('prism').trim()}`,
  [T.SPIRE_SHELL]: `Spire shell: dig in, then bring it ${RESOURCE.prism.glyph}`,
  [T.SPIRE]: 'Spire core: never breaks, stand by it',
  [T.BOSS_CORE]: 'Boss core: breaks once its plates are gone',
  [T.BOSS_PLATE]: 'Boss plate: break it to open the core',
  [T.WOVEN]: 'Woven rock: yours, one touch breaks it',
  [T.CHORD]: 'Chord: break every cell of it quickly',
  [T.SEAM]: 'Seam: cut it from a bright end, in order',
};

/** The cell the beam is on: { x, y, type } or null. */
export function beamCell(g) {
  const w = g.world, t = g.beam.target;
  if (g.beam.on && t && !g.beam.midEnemy) return { x: t.x, y: t.y, type: w.get(t.x, t.y) };
  if (g.beam.charge > 0) { const p = g.player, h = w.raycast(p.x, p.y, Math.cos(p.angle), Math.sin(p.angle), g.beamRange() * PULSE_RANGE + 12); return h && { x: h.x, y: h.y, type: w.get(h.x, h.y) }; }
  return null;
}

/** Which note is up. `told` = the cell types already said (kept in the settings), `tell(type)` records one, once it has shown long enough to read. No DOM:
 *  step(dt, cell, showing): `showing` = the hint slot really shows it (a more urgent hint goes first, and costs it no time). */
export function noteState(told, tell) {
  let want = 0, held = 0, now = 0, left = 0, seen = false, said = false;
  return {
    line: () => (now ? BEAM_NOTE[now] : ''),
    step(dt, c, showing) {
      const type = c && BEAM_NOTE[c.type] ? c.type : 0;
      if (now) {
        if (showing) { left -= dt; seen = true; if (!said && BEAM_NOTE_S - left >= BEAM_NOTE_READ_S) { said = true; tell(now); } }
        if (left <= 0 || (!seen && type !== now)) now = 0; // never got its turn: said at a later meeting
        return;
      }
      held = type && type === want ? held + dt : 0; want = type;
      if (type && held >= BEAM_NOTE_IN_S && !told.includes(type)) { now = type; left = BEAM_NOTE_S; seen = said = false; }
    },
    clear() { now = want = held = 0; },
  };
}

export function setupBeamNote(hintEl, settings, save) {
  const st = noteState(settings.told, t => { settings.told.push(t); save(settings); });
  let of = null;
  return {
    line: st.line,
    /** After the frame is drawn: `on` false (a sheet, the title, the tutorial, the ending) drops it. */
    update(g, dt, on) {
      if (of !== g || !on) { of = g; st.clear(); }
      if (on) st.step(dt, beamCell(g), !!st.line() && hintEl.textContent === st.line() && !hintEl.classList.contains('hidden'));
    },
  };
}
